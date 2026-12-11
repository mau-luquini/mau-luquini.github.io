---
title: O painel que aposentou a apresentação mensal
categoria: BI · Produto interno
resumo: Os resultados mensais da área eram montados à mão num deck de slides. Virou um painel que se atualiza sozinho, mostra o que ainda não fechou e exporta a apresentação em .pptx com um clique.
papel: Produto, dados e código
periodo: 2026
ganho: "8 h → 30 min por mês"
stack: React · BigQuery · Google Sheets · OOXML (pptx)
demo:
outro_idioma: /en/cases/executive-dashboard.html
---

## O problema

Todo mês alguém juntava números de várias planilhas, colava num deck de slides e conferia na mão. Levava **cerca de 8 horas**, e o resultado era uma foto estática, que envelhecia no dia seguinte.

## O que eu construí

- **Histórico conferido + carga automática.** Os meses fechados ficam num *seed* conferido linha a linha contra a fonte oficial, e nunca são sobrescritos. Os meses novos são lidos ao vivo e gravados **nas mesmas estruturas** do histórico. Assim, toda tela enxerga o mês novo sem mudar código.
- **Status do fechamento.** Uma matriz dos últimos 6 meses por bloco: ✓ ok, **!** queda acima do normal, **✕** faltando, **…** pendente. Ela também alerta quando a fonte chega duplicada: um mês veio com o dobro de linhas, e o painel acusou o salto antes de alguém apresentar o número.
- **Ordem de confiança das fontes:** histórico conferido > planilha oficial > prévia do banco. A decisão veio da prática: o banco era instável na ingestão, e a planilha oficial é o que a liderança reconhece.
- **Exportar apresentação.** O botão gera um **.pptx de verdade**, com XML do Office montado à mão, porque a biblioteca de PowerPoint não estava liberada no ambiente. Os gráficos vão capturados e os textos são gerados **por regra, sem IA**, editáveis antes de exportar.

## Uma lição de produto

Eu fiz uma releitura visual ambiciosa, inspirada em boas práticas de *business reporting* (barras de realizado, orçamento vazado, réguas de variação). **A liderança preferiu o formato que já conhecia**, e eu reverti no mesmo dia, mantendo só duas melhorias pontuais que foram bem recebidas. Painel bom é o painel que as pessoas usam.

## Resultado

- De **~8 horas para ~30 minutos** por mês.
- A apresentação passou a sair do mesmo lugar onde se confere o número. Acabou o "qual versão do slide é a certa?".
