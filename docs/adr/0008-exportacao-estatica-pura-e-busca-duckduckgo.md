# ADR-0008: Exportação Estática Pura (`output: "export"`) e Busca Delegada ao DuckDuckGo

Status: accepted
Date: 2026-12-23
Supersedes: parcialmente ADR-0004 (modo `standalone` e `/api/healthz`)

## Contexto

O `crab_blog` precisa consumir o mínimo possível de memória e CPU para dividir um servidor modesto com outros serviços. Na Fase 1, todo o conteúdo já é gerado em tempo de build a partir de arquivos Markdown/MDX versionados no Git, mas o modo `output: "standalone"` ainda exigia manter um processo Node.js em execução contínua e expunha rotas `/api/*` (`/api/healthz`, `/api/feed`, `/api/search-index`) que não precisam de runtime dinâmico.

Também foi avaliada uma reescrita em Hugo, mas a conclusão técnica foi que o artefato de produção de ambos é idêntico quando o Next.js opera com `output: "export"`: um diretório estático (`out/`) servido diretamente por Nginx ou Caddy, com **zero processo Node.js** em runtime.

## Decisão

1. **Adotar `output: "export"` em `next.config.ts`** com `images: { unoptimized: true }` e delegar headers HTTP de segurança ao servidor web estático (Nginx/Caddy).
2. **Marcar rotas estáticas de metadados e RSS como `force-static`**: `src/app/feed.xml/route.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/opengraph-image.tsx` e `src/app/(app)/posts/[slug]/opengraph-image.tsx`.
3. **Remover runtime de API da Fase 1**: removidos `/api/healthz`, `/api/feed`, `/api/search-index`, seus controllers/services correspondentes e a dependência `cmdk`.
4. **Delegar a busca ao DuckDuckGo (`site:<domínio> <termo>`)**: substituído o modal `CommandSearch` por um `<form>` inline no `SiteHeader` (mantendo o atalho `⌘K`/`Ctrl+K` para focar) construído via `buildDuckDuckGoSearchUrl`. Em ambientes locais (`localhost`, `127.0.0.1`), o filtro `site:` é omitido automaticamente.
5. **Manter Zod e Vitest**: continuam validando frontmatter, séries, utilitários e serviços em tempo de build, `yarn content:check` e CI.

## Alternativas Descartadas

- **Reescrever o blog em Hugo**: adicionaria retrabalho completo para obter o mesmo artefato estático que `output: "export"` já entrega mantendo MDX, Shiki, Mermaid, Tailwind v4, Zod e Vitest.
- **Manter busca client-side indexada (`cmdk` + JSON estático)**: adiciona bundle no cliente e índice que cresce com cada post sem oferecer ganho proporcional nesta fase.

## Consequências

- **Positivas**: Deploy trivial em qualquer servidor estático (Nginx, Caddy, Cloudflare Pages, etc.), consumo de poucos MB de RAM, menor superfície de ataque e menos código/dependências para manter.
- **Trade-offs**:
  - A busca via DuckDuckGo depende de o domínio público estar indexado.
  - Headers de segurança precisam ser configurados no Nginx/Caddy (ou proxy reverso) em produção.
  - Quando a Fase 2 introduzir comentários/reações próprios com Prisma + PostgreSQL, bastará reativar um runtime/API dedicado apenas para essa fronteira ou retornar ao modo `standalone`.
