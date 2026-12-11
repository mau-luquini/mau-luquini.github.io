---
title: Academias gamificadas para ensinar IA a quem nunca usou
categoria: Educação · Adoção de IA
resumo: Três jornadas de aprendizagem (Gemini, Claude e Python), com trilhas, desafios práticos, XP, níveis, medalhas e ranking. Feitas para levar colegas de áreas não técnicas do "nunca usei" ao "construí meu primeiro agente".
papel: Conteúdo, design instrucional e código
periodo: 2026
ganho: 3 academias, até 16 trilhas cada
stack: React · Node · IA generativa (avaliação de desafios)
demo:
outro_idioma: /en/cases/ai-academies.html
---

## O problema

A empresa queria que todo mundo usasse IA, mas o material disponível começava em "engenharia de prompt" e supunha licença avançada. Para a maioria das pessoas, faltava o começo de verdade.

## O que eu construí

Uma plataforma de curso gamificado, reaproveitada em três academias:

- **Trilhas em módulos**, do básico ("o que é essa IA, onde clicar, quais são as ferramentas") ao avançado (delegar tarefas e construir agentes sem código).
- **Desafios práticos avaliados por IA**, com uma saída de emergência: todo desafio também fecha por **autoavaliação de critérios**, com o mesmo XP. Assim quem não tem acesso à IA de avaliação não fica de fora.
- **XP, 7 níveis, ~20 medalhas e ranking.** O ranking nunca expõe e-mail nem o texto das respostas.
- **Diagramas em SVG no lugar de print de tela.** Print de interface fica velho em semanas, e print fabricado passaria por real.

## A lição: os usuários reescreveram o curso

A primeira versão começava por prompts. No mesmo dia, o feedback das pessoas foi claro: faltava o começo. Reestruturei a jornada inteira em 9 trilhas, e uma décima nasceu de outro feedback: *"mesmo com a IA escrevendo o código, eu travo para colar o script"*. Essa trilha ensina **onde clicar**, o que fazer na tela de autorização que assusta e como devolver o erro para a IA, com a regra de ouro de testar sempre numa cópia.

## Decisões de produto

- **Nível só cresce no topo.** Quando o curso ganhou módulos novos, ninguém perdeu nível nem pontos já conquistados.
- **Conteúdo que envelhece bem:** ensina critério, não nome de botão.
- **Neutro por área.** Os exemplos atendem RH, comercial, jurídico, suporte e produto, e um teste automatizado barra dado interno no texto.
