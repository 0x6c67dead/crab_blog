# ADR-0006: Identidade Visual Engineering Minimalist, Tipografia Editorial e Tokens CSS

Status: accepted
Date: 2026-12-22

## Contexto

O blog precisa transmitir maturidade técnica imediata para pares de engenharia e recrutadores, garantir conforto visual em leituras longas (*deep-dives* e *post-mortems*) e permitir experimentação rápida da paleta de cores após a primeira visualização em tela.

## Decisão

1. **Estética base**: *Engineering Minimalist* **Dark-first** com alternância completa para modo Light via `next-themes` (`attribute="class"` + `@custom-variant dark` no Tailwind CSS v4).
2. **Sistema tipográfico em 3 papéis**:
   - **Leitura longa (`--font-reading`)**: `Literata` (serifa variável projetada para leitura digital prolongada) como padrão, com seletor ao vivo na interface permitindo testar `Literata`, `Georgia` e `Sans`.
   - **Interface (`--font-sans`)**: `Geist` para navegação, cards e títulos.
   - **Metadados e código (`--font-mono`)**: `JetBrains Mono` para blocos Shiki, datas da timeline, badges e caminhos técnicos.
3. **Paleta 100% em variáveis CSS semânticas**: Todas as cores de fundo, superfície, texto, borda e destaque (`--bg-*`, `--text-*`, `--border-*`, `--accent-*`) ficam centralizadas em `src/app/globals.css`, permitindo ajustar e testar temas visuais sem tocar nos componentes.

## Alternativas Descartadas

- **Estética Terminal/Hacker 100% monoespaçada**: Causa fadiga visual em textos técnicos acima de 1.000 palavras.
- **Cores hardcoded com classes utilitárias dispersas**: Dificulta testar novas paletas em tempo real após a primeira versão visual.

## Consequências

- **Positivas**: Leitura confortável, destaque limpo para código/diagramas e facilidade extrema para iterar cores e fontes ao vivo.
- **Trade-offs**: Exige disciplina para que novos componentes referenciem os tokens semânticos em vez de cores fixas.
