# crab_blog

Caderno público de engenharia focado em **Desenvolvimento, DevOps, Cybersegurança e Arquitetura**, construído com **Next.js 16 (App Router, `output: "export"`)**, **Tailwind CSS v4**, **MDX/GFM canônico**, **Zod v4**, **Vitest** e **Yarn**.

## Arquitetura e Convenções

Todas as decisões estruturantes estão documentadas em [`docs/adr/`](./docs/adr/) e o passo a passo de escrita/publicação está em [`docs/fluxo-criacao-posts.md`](./docs/fluxo-criacao-posts.md):

- **Gerenciador exclusivo**: `yarn` (`yarn.lock`; `package-lock.json` bloqueado).
- **Páginas**: Route Group `src/app/(app)/`.
- **Serviços de build/conteúdo**: `src/server/services/` consumidos em tempo de build para SSG (`out/`), RSS (`/feed.xml`), `sitemap.xml`, `robots.txt` e imagens OpenGraph.
- **Busca**: delegada ao DuckDuckGo (`site:<domínio> <termo>`) direto no cabeçalho (`⌘K`/`Ctrl+K`).
- **Atomic Design**: `src/shared/components/{atoms,molecules,organisms}/<componente>/`.
- **Imports**: 100% absolutos via `@/*` (imports relativos `./` e `../` bloqueados via ESLint).
- **Fase 2 preparada**: Fronteira `<PostEngagement />` pronta para comentários/reações nativos com **Prisma ORM + PostgreSQL** (`prisma migrate deploy`) e **ECharts** reservado para futuros dashboards.

## Comandos Principais

```bash
# Instalar dependências (Yarn)
yarn install

# Rodar servidor de desenvolvimento
yarn dev

# Criar novo artigo guiado por template
yarn content:new --template deep-dive --pillar dev --title "Meu Novo Estudo" --tags "typescript,arquitetura"
yarn content:new --template writeup --pillar cybersec --title "Hardening SSH com Ansible" --tags "cybersec,ansible"
yarn content:new --template post-mortem --pillar devops --title "Incidente no Ingress k3s" --tags "k3s,devops"

# Validar frontmatters Zod, slugs e links internos
yarn content:check

# Lint (inclui trava de zero imports relativos), Typecheck e Testes Unitários
yarn lint && yarn typecheck && yarn test

# Build de produção estático (gera pasta out/)
yarn build
```

## Personalizando Cores e Tipografia

- **Cores**: Edite apenas o bloco de variáveis CSS semânticas (`:root` e `.dark`) no topo de `src/app/globals.css`.
- **Tipografia de leitura**: Use o seletor `Literata | Georgia | Sans` diretamente no cabeçalho do blog para comparar conforto de leitura ao vivo.
