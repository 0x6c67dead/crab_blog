# ADR-0001: Arquitetura de Conteúdo Estático Git-First (SSG) e Banco de Dados Prisma na Fase 2

Status: accepted
Date: 2026-12-22

## Contexto

O `crab_blog` tem como objetivos organizar aprendizados técnicos com cronologia, servir como base de revisão contínua, aprimorar escrita técnica e dar visibilidade nas comunidades de Desenvolvimento, DevOps e Cybersegurança. Na Fase 1 (MVP), o foco é publicação confiável, velocidade máxima e escalabilidade de leitura sem custos de manutenção de banco de dados ocioso. Na Fase 2, o blog receberá funcionalidades de escrita em tempo de execução (comentários e reações próprios dos leitores).

## Decisão

1. **Fonte da verdade em Git + MDX com SSG na Fase 1**: Todo conteúdo editorial (`content/posts/*.mdx`, `content/til/*.mdx` e `content/series/*.json`) é versionado no Git e pré-compilado em tempo de build pelo Next.js (Static Site Generation).
2. **Zero banco de dados em produção no MVP**: Nenhuma conexão SQL é aberta para servir artigos, cronologia, busca (`Cmd+K`) ou feed RSS. Comentários iniciais ficam delegados ao **Giscus** atrás da fronteira isolada `<PostEngagement />`.
3. **Prisma ORM + PostgreSQL como padrão da Fase 2**: Quando comentários e reações nativos forem introduzidos, o schema relacional e o versionamento de migrations serão gerenciados obrigatoriamente via **Prisma** (`prisma migrate deploy`), mantendo os artigos 100% estáticos e independentes da disponibilidade do banco.

## Alternativas Descartadas

- **CMS completo no banco desde o MVP (Supabase + painel `/admin`)**: Aumenta drasticamente o escopo inicial, introduz risco de pausa por inatividade em free tiers, adiciona superfície de ataque (autenticação/upload/SQL) e cria acoplamento desnecessário para leitura de conteúdo majoritariamente estático.
- **Drizzle ORM na Fase 2**: Embora leve, diverge do fluxo consolidado de migrations e operação em servidores já adotado pelo autor com Prisma.

## Consequências

- **Positivas**: Escalabilidade de leitura via CDN/cache praticamente ilimitada (modelo `akitaonrails.com`), histórico completo de revisão da escrita via `git diff`, zero risco de SQL Injection nos artigos e resiliência total (mesmo se o banco da Fase 2 reiniciar no `k3s`, os artigos permanecem no ar).
- **Trade-offs**: Publicar um novo artigo exige commit/push e rebuild/deploy; funcionalidades interativas nativas dependem da entrega da Fase 2.
