# ADR-0003: Taxonomia Editorial, 5 Modelos de Escrita, Cronologia e Backlinks

Status: accepted
Date: 2026-12-22

## Contexto

Para que o blog cumpra simultaneamente o papel de portfólio técnico, treino estruturado de escrita em formatos de mercado, registro cronológico de evolução e ferramenta ativa de revisão, uma lista simples de posts genéricos é insuficiente.

## Decisão

Modelar o domínio editorial com invariantes rígidos validados em build-time por **Zod**:

1. **4 Pilares Técnicos**: `dev`, `devops`, `cybersec` e `arquitetura` (combinados com tags livres sanitizadas).
2. **5 Templates Guiados (`yarn content:new`)**:
   - `deep-dive`: Estudo aprofundado / tutorial com fundamentos e trade-offs.
   - `post-mortem`: Investigação real de incidente/bug até causa raiz e prevenção.
   - `writeup`: Lab, CTF ou análise de segurança com foco em mitigação e hardening.
   - `rfc-adr`: Documentação de decisão de arquitetura e alternativas descartadas.
   - `til`: Notas rápidas / devlog para manter constância cronológica sem fricção.
3. **Cronologia e Revisão Ativa**:
   - Página `/timeline` unificando artigos e TILs por `Ano -> Mês`.
   - Agrupamento em **Séries** ordenadas (`series` + `seriesOrder`).
   - **Grafo de Backlinks** calculado no build a partir de links internos Markdown (`/posts/<slug>`, `/til/<slug>`) e do campo `related`, exibido ao fim de cada leitura.
   - Índice estático (`/api/search-index`) alimentando busca instantânea `Cmd+K`.

## Alternativas Descartadas

- **Blog linear tradicional (apenas posts e tags)**: Não incentiva disciplina de formato, dificulta separar estudos longos de aprendizados diários e não oferece visão cronológica nem conexões de revisão.

## Consequências

- **Positivas**: Reduz atrito ao começar um texto novo, treina estruturas reais de escrita sênior e transforma o blog em base viva de consulta técnica.
- **Trade-offs**: Frontmatter exige disciplina mínima; mitigado pela CLI geradora `yarn content:new` e pelo validador `yarn content:check`.
