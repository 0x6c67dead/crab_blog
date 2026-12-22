# ADR-0005: Roteamento Limpo em PT-BR com Modelo Preparado para Internacionalização (EN)

Status: accepted
Date: 2026-12-22

## Contexto

O objetivo imediato de escrita é consolidar clareza, vocabulário técnico e constância em Português do Brasil (`pt-br`). Entretanto, para expandir reconhecimento internacional em DevOps e Cybersegurança no futuro, o blog pode receber versões em Inglês (`en`) de artigos selecionados.

## Decisão

1. Manter URLs limpas e sem prefixo de idioma para o conteúdo padrão em `pt-br`: `/posts/[slug]`, `/til/[slug]`, `/series/[slug]` e `/timeline`.
2. Incluir desde o primeiro commit os campos `locale` (padrão `"pt-br"`, enum `pt-br | en`) e `translationKey` (slug opcional conectando traduções equivalentes) no schema Zod de conteúdo.
3. Reservar o prefixo `/en/...` para futuras publicações em inglês, permitindo adicionar `hreflang` e alternador de idioma sem alterar nenhuma URL existente em português.

## Alternativas Descartadas

- **Prefixo explícito `/pt/...` desde o dia 1**: Polui URLs compartilhadas hoje sem necessidade imediata.
- **Ignorar i18n no schema**: Exigiria migração de frontmatter e refatoração de rotas para vincular traduções no futuro.

## Consequências

- **Positivas**: Links curtos e estáveis desde o lançamento, com caminho sem breaking changes para conteúdo bilíngue.
- **Trade-offs**: Rotas sob `/en/` ficam pendentes até a publicação do primeiro artigo em inglês.
