# Diário de Construção — `crab_blog`

Registro cronológico das principais decisões técnicas, trade-offs e revisões de rumo para embasar o primeiro artigo sobre a construção do blog.

---

## 2026-12-22 — Fundação Editorial e Arquitetura Git-First

- Definida a arquitetura **Git-First com MDX/GFM canônico** ([ADR-0001](./adr/0001-arquitetura-conteudo-estatico-git-first-e-fase2-prisma.md), [ADR-0002](./adr/0002-portabilidade-markdown-gfm-canonico.md)): todo artigo, nota TIL e definição de série vive em `content/` e pode ser migrado no futuro sem lock-in.
- Estruturada a taxonomia editorial em pilares (`dev`, `devops`, `cybersec`, `arquitetura`) e templates reais de engenharia (`deep-dive`, `post-mortem`, `writeup`, `rfc-adr`, `til`).
- Adotada estética editorial quente (papel sépia + acento terracota/ferrugem no light e grafite quente + laranja queimado no dark) centralizada em tokens semânticos no `src/app/globals.css`, com `Literata` para leitura longa.
- Adicionada validação estrita com **Zod v4** (`yarn content:check`) e testes unitários de fronteira com **Vitest**.

## 2026-12-23 — Simplificação para Exportação Estática Pura e Busca DuckDuckGo

- **Next.js (`output: "export"`) vs. Hugo:** surgiu a dúvida se valeria reescrever o blog em Hugo para economizar RAM em um servidor pequeno compartilhado com outros serviços. A conclusão foi que `output: "export"` no Next.js produz o mesmo artefato final (arquivos estáticos em `out/` servidos por Nginx/Caddy, **zero processo Node.js**), preservando todo o pipeline pronto (MDX, Shiki, Mermaid, Tailwind v4, Zod e Vitest).
- **Remoção das APIs da Fase 1:** sem servidor Node em runtime, `/api/healthz`, `/api/feed` e `/api/search-index` (junto com seus controllers e `cmdk`) foram removidos; `feed.xml`, `robots.txt`, `sitemap.xml` e imagens OpenGraph passaram a ser gerados estaticamente (`dynamic = "force-static"`).
- **Busca delegada ao DuckDuckGo:** trocada a busca interna em memória por um campo `<form>` inline no `SiteHeader` (preservando o atalho `⌘K`/`Ctrl+K`) que monta `site:<domínio> <termo>` via `buildDuckDuckGoSearchUrl` (omitindo `site:` em `localhost`). Trade-off aceito: depende da indexação pública do domínio.
- **Alinhamento da fonte monoespaçada:** `JetBrains Mono` substituída por `Fira Code` para alinhar com a fonte de código já utilizada no dia a dia.
- Documentado em [ADR-0008](./adr/0008-exportacao-estatica-pura-e-busca-duckduckgo.md).

## 2026-12-25 — Consolidação da Identidade Visual Editorial

- Após experimentar uma paleta fria alternativa (ardósia/grafite + teal) para tentar afastar o visual da referência do AkitaOnRails, ficou claro que a semelhança vem do próprio **arquétipo editorial de jornal/publicação técnica** (foco em leitura longa, ritmo limpo, poucos adereços) — e não de cópia.
- Decisão final: **manter o formato editorial e a paleta quente atual** (sépia/terracota no light e carvão quente/laranja queimado no dark), que combina naturalmente com a identidade do `crab_blog` e agrada muito mais na leitura.
- **Simplificação da navegação e taxonomia:** removidos `Séries` e `TIL` para deixar tudo unificado como **artigos** em `content/posts/`. O item principal no topo passou a se chamar **Blog** apontando diretamente para a página inicial (`/`), que agora já exibe o catálogo completo com filtros por pilar, modelo e tag.
