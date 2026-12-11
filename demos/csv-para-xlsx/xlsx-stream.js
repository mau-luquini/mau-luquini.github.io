/*
 * xlsx-stream.js — v1.0
 * Escritor de XLSX em streaming, sem biblioteca, 100% no navegador.
 *
 * Por que existe: converter CSV de centenas de MB para Excel sem mandar o
 * arquivo para servidor nenhum e com memória constante. O XLSX é um ZIP de
 * XMLs; aqui o ZIP é montado à mão e cada aba é comprimida em fluxo com o
 * CompressionStream('deflate-raw') nativo do navegador.
 *
 * Decisões que não são óbvias:
 *  - O tipo de célula é decidido POR COLUNA, não por célula. Coluna com tipo
 *    misto quebra SOMA, ordenação e tabela dinâmica no Excel.
 *  - Inteiro puro com mais de 10 dígitos NUNCA vira número: documento de 11 ou
 *    14 dígitos viraria 1,23E+13 e perderia os zeros à esquerda.
 *  - Datas ficam como texto, para o Excel não reinterpretar 01/02/2026.
 *
 * Changelog
 *  v1.0 — versão pública: ZIP com data descriptor, CRC32 em fluxo, quebra
 *         automática de aba em 1.048.575 linhas.
 */

const LIMITE_LINHAS_EXCEL = 1048576; // inclui o cabeçalho

// ---------- CRC32 (tabela pré-calculada) ----------
const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crcAtualiza(crc, bytes) {
  let c = crc ^ 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = TABELA_CRC[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ---------- Tipagem por coluna ----------
const RE_NUMERO = /^-?\d+([.,]\d+)?$/;

/** Decide se um valor de texto pode virar número sem perder informação. */
export function pareceNumero(v) {
  if (v === '' || !RE_NUMERO.test(v)) return false;
  const inteiro = v.replace(/^-/, '').split(/[.,]/)[0];
  if (inteiro.length > 10) return false; // documento/código: fica texto
  if (inteiro.length > 1 && inteiro.startsWith('0')) return false; // zero à esquerda é código
  return true;
}

/** Recebe uma amostra de linhas e devolve, por coluna, 'n' (número) ou 's' (texto). */
export function tiparColunas(amostra, nColunas) {
  const tipos = [];
  for (let c = 0; c < nColunas; c++) {
    let viuValor = false;
    let todosNumero = true;
    for (const linha of amostra) {
      const v = (linha[c] ?? '').trim();
      if (v === '') continue;
      viuValor = true;
      if (!pareceNumero(v)) { todosNumero = false; break; }
    }
    tipos.push(viuValor && todosNumero ? 'n' : 's');
  }
  return tipos;
}

// ---------- XML ----------
const escXml = (s) =>
  s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch])
   // remove caracteres de controle inválidos em XML 1.0
   .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

function refColuna(i) {
  let s = '';
  i += 1;
  while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); }
  return s;
}

function linhaXml(valores, nLinha, tipos, ehCabecalho) {
  let xml = `<row r="${nLinha}">`;
  for (let c = 0; c < valores.length; c++) {
    const v = (valores[c] ?? '').trim();
    if (v === '') continue;
    const ref = refColuna(c) + nLinha;
    if (!ehCabecalho && tipos[c] === 'n' && pareceNumero(v)) {
      xml += `<c r="${ref}"><v>${v.replace(',', '.')}</v></c>`;
    } else {
      xml += `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escXml(v)}</t></is></c>`;
    }
  }
  return xml + '</row>';
}

const CABECALHO_ABA =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>';
const RODAPE_ABA = '</sheetData></worksheet>';

// ---------- ZIP montado à mão ----------
const enc = new TextEncoder();

function u16(n) { return [n & 0xff, (n >>> 8) & 0xff]; }
function u32(n) { return [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff]; }

class EscritorZip {
  constructor(saida) {
    this.saida = saida; // WritableStreamDefaultWriter de bytes
    this.offset = 0;
    this.entradas = [];
  }

  async _grava(bytes) {
    await this.saida.write(bytes);
    this.offset += bytes.length;
  }

  /** Abre uma entrada comprimida; devolve { escreve(texto), fecha() }. */
  async abreEntrada(nome) {
    const nomeBytes = enc.encode(nome);
    const inicio = this.offset;
    // cabeçalho local com bit 3 (data descriptor): CRC e tamanhos vêm depois
    await this._grava(new Uint8Array([
      ...u32(0x04034b50), ...u16(20), ...u16(0x0808), ...u16(8),
      ...u16(0), ...u16(0x21), ...u32(0), ...u32(0), ...u32(0),
      ...u16(nomeBytes.length), ...u16(0), ...nomeBytes,
    ]));

    const compressor = new CompressionStream('deflate-raw');
    const escritor = compressor.writable.getWriter();
    const leitor = compressor.readable.getReader();
    let crc = 0, tamanho = 0, comprimido = 0;

    const drenagem = (async () => {
      for (;;) {
        const { value, done } = await leitor.read();
        if (done) break;
        comprimido += value.length;
        await this._grava(value);
      }
    })();

    return {
      escreve: async (texto) => {
        const b = enc.encode(texto);
        crc = crcAtualiza(crc, b);
        tamanho += b.length;
        await escritor.write(b);
      },
      fecha: async () => {
        await escritor.close();
        await drenagem;
        await this._grava(new Uint8Array([...u32(0x08074b50), ...u32(crc), ...u32(comprimido), ...u32(tamanho)]));
        if (comprimido > 0xffffffff || this.offset > 0xffffffff) {
          throw new Error('Arquivo passou de 4 GB: este escritor não implementa ZIP64.');
        }
        this.entradas.push({ nomeBytes, crc, comprimido, tamanho, inicio });
      },
    };
  }

  async entradaInteira(nome, texto) {
    const e = await this.abreEntrada(nome);
    await e.escreve(texto);
    await e.fecha();
  }

  async fecha() {
    const inicioCentral = this.offset;
    for (const e of this.entradas) {
      await this._grava(new Uint8Array([
        ...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0808), ...u16(8),
        ...u16(0), ...u16(0x21), ...u32(e.crc), ...u32(e.comprimido), ...u32(e.tamanho),
        ...u16(e.nomeBytes.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0),
        ...u32(0), ...u32(e.inicio), ...e.nomeBytes,
      ]));
    }
    const tamCentral = this.offset - inicioCentral;
    await this._grava(new Uint8Array([
      ...u32(0x06054b50), ...u16(0), ...u16(0),
      ...u16(this.entradas.length), ...u16(this.entradas.length),
      ...u32(tamCentral), ...u32(inicioCentral), ...u16(0),
    ]));
    await this.saida.close();
  }
}

// ---------- Arquivos fixos do pacote XLSX ----------
function arquivosFixos(nAbas) {
  const abas = Array.from({ length: nAbas }, (_, i) => i + 1);
  return {
    '[Content_Types].xml':
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      abas.map((i) => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
      '</Types>',
    '_rels/.rels':
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>',
    'xl/workbook.xml':
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      abas.map((i) => `<sheet name="Dados${nAbas > 1 ? ' ' + i : ''}" sheetId="${i}" r:id="rId${i}"/>`).join('') +
      '</sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      abas.map((i) => `<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('') +
      '</Relationships>',
  };
}

// ---------- Leitura de CSV em fluxo ----------
/**
 * Gera linhas (arrays de campos) a partir de um ReadableStream de texto.
 * Respeita aspas, aspas duplicadas e quebra de linha dentro de campo.
 */
export async function* linhasCsv(fluxoTexto, separador) {
  const leitor = fluxoTexto.getReader();
  let campo = '', linha = [], emAspas = false, anteriorEraAspa = false;
  for (;;) {
    const { value, done } = await leitor.read();
    if (done) break;
    for (let i = 0; i < value.length; i++) {
      const ch = value[i];
      if (emAspas) {
        if (ch === '"') { emAspas = false; anteriorEraAspa = true; }
        else campo += ch;
        continue;
      }
      if (ch === '"') {
        if (anteriorEraAspa) campo += '"'; // "" vira "
        emAspas = true; anteriorEraAspa = false;
        continue;
      }
      anteriorEraAspa = false;
      if (ch === separador) { linha.push(campo); campo = ''; }
      else if (ch === '\n') { linha.push(campo.replace(/\r$/, '')); yield linha; linha = []; campo = ''; }
      else campo += ch;
    }
  }
  if (campo !== '' || linha.length) { linha.push(campo.replace(/\r$/, '')); yield linha; }
}

/** Adivinha o separador pela primeira linha: ; , ou tab. */
export function detectaSeparador(primeiraLinha) {
  const cont = { ';': 0, ',': 0, '\t': 0 };
  for (const ch of primeiraLinha) if (ch in cont) cont[ch]++;
  return Object.entries(cont).sort((a, b) => b[1] - a[1])[0][0];
}

// ---------- Conversão completa ----------
/**
 * Converte um File CSV em XLSX escrevendo em `saida` (WritableStream de bytes).
 * `aoProgredir(bytesLidos)` é chamado a cada 10 mil linhas.
 * Devolve { linhas, abas, tipos }.
 */
export async function converterCsvParaXlsx(arquivo, saida, aoProgredir = () => {}) {
  const inicio = await arquivo.slice(0, 64 * 1024).text();
  const separador = detectaSeparador(inicio.split('\n')[0]);

  // 1ª passada curta: amostra para tipar as colunas
  const amostra = [];
  for await (const l of linhasCsv(arquivo.slice(0, 2 * 1024 * 1024).stream().pipeThrough(new TextDecoderStream()), separador)) {
    amostra.push(l);
    if (amostra.length > 5000) break;
  }
  const cabecalho = amostra[0] ?? [];
  const tipos = tiparColunas(amostra.slice(1, -1), cabecalho.length);

  const zip = new EscritorZip(saida.getWriter());
  let aba = null, nAba = 0, nLinhaAba = 0, totalLinhas = 0, bytesLidos = 0;

  const abreAba = async () => {
    nAba++;
    aba = await zip.abreEntrada(`xl/worksheets/sheet${nAba}.xml`);
    await aba.escreve(CABECALHO_ABA + linhaXml(cabecalho, 1, tipos, true));
    nLinhaAba = 1;
  };

  await abreAba();
  let primeira = true;
  let buffer = '';
  for await (const l of linhasCsv(arquivo.stream().pipeThrough(new TextDecoderStream()), separador)) {
    if (primeira) { primeira = false; continue; } // cabeçalho já foi
    if (nLinhaAba >= LIMITE_LINHAS_EXCEL) {
      await aba.escreve(buffer + RODAPE_ABA); buffer = '';
      await aba.fecha();
      await abreAba();
    }
    nLinhaAba++; totalLinhas++;
    buffer += linhaXml(l, nLinhaAba, tipos, false);
    bytesLidos += l.reduce((s, c) => s + c.length + 1, 0);
    if (buffer.length > 256 * 1024) { await aba.escreve(buffer); buffer = ''; }
    if (totalLinhas % 10000 === 0) aoProgredir(bytesLidos, totalLinhas);
  }
  await aba.escreve(buffer + RODAPE_ABA);
  await aba.fecha();

  for (const [nome, conteudo] of Object.entries(arquivosFixos(nAba))) {
    await zip.entradaInteira(nome, conteudo);
  }
  await zip.fecha();
  aoProgredir(arquivo.size, totalLinhas);
  return { linhas: totalLinhas, abas: nAba, tipos };
}
