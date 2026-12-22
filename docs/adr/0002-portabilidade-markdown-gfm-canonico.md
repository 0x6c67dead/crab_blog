# ADR-0002: Portabilidade com Markdown/GFM Canônico sobre JSX Acoplado

Status: accepted
Date: 2026-12-22

## Contexto

Um dos pilares do `crab_blog` é a capacidade de **exportar conhecimento** com facilidade para outras plataformas e ferramentas (Obsidian, GitHub, Dev.to, LinkedIn, arquivos locais ou migrações futuras de engine) sem precisar reescrever artigos antigos.

## Decisão

Adotar **GitHub-Flavored Markdown (GFM) canônico** como formato padrão de autoria nos arquivos `.mdx`:

- Alertas semânticos usando sintaxe padrão GitHub (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) processados por `rehype-github-alerts`.
- Diagramas técnicos usando cercas padrão ```` ```mermaid ```` transformadas em build-time por um plugin Rehype dedicado (`rehype-mermaid.service.ts`), renderizando no cliente com sincronia de tema.
- Blocos de código com metadados padrão (`title="..."`, highlight de linhas) processados por `rehype-pretty-code` + `shiki`.
- Componentes `<JSX />` dentro de `.mdx` são estritamente opcionais e reservados apenas a demos interativas pontuais.

## Alternativas Descartadas

- **MDX fortemente acoplado a tags JSX customizadas (`<Callout>`, `<Terminal>`, `<Mermaid chart="..." />`)**: Quebra a leitura em visualizadores padrão (GitHub/Obsidian) e exige parsers de limpeza para republicação em outras plataformas.

## Consequências

- **Positivas**: Todo artigo permanece legível em qualquer editor Markdown e exportável com 1 clique (botão *"Copiar Markdown"* na interface), preservando o valor do conteúdo por décadas.
- **Trade-offs**: Recursos visuais muito específicos precisam ser expressos via plugins Remark/Rehype sobre sintaxe padrão em vez de tags JSX arbitrárias.
