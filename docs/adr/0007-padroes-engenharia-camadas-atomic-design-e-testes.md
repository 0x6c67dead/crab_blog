# ADR-0007: Padrões de Engenharia, Camadas, Atomic Design, Imports Absolutos e Testes

Status: accepted
Date: 2026-12-22

## Contexto

O repositório precisa espelhar as convenções de engenharia adotadas pelo autor em seus demais projetos Next.js, garantindo previsibilidade estrutural, facilidade de manutenção, compatibilidade com pipelines existentes e alta confiabilidade contra entradas malformadas.

## Decisão

1. **Gerenciador de Pacotes**: Uso exclusivo de **Yarn** (`yarn@1.22.22`, gerando exclusivamente `yarn.lock`; `package-lock.json` bloqueado).
2. **Estrutura de Rotas e Camadas**:
   - Páginas de interface dentro do Route Group **`src/app/(app)/`**.
   - Rotas de API em `src/app/api/` seguindo estritamente **`route -> controller (@/server/controllers) -> service (@/server/services)`**.
   - Contratos de validação e sanitização via **Zod** em `src/shared/schemas/`.
3. **Atomic Design em `src/shared/components/`**:
   - Componentes organizados em `atoms/`, `molecules/` e `organisms/`, com **cada componente em seu próprio diretório dedicado**.
   - Estilização via **Tailwind CSS**.
4. **Imports Absolutos Obrigatórios (`@/*`)**:
   - Nenhum arquivo em `src/`, `tests/` ou `scripts/` utiliza imports relativos (`./` ou `../`). Todo import interno usa `@/*` apontando para `src/*`, reforçado mecanicamente via ESLint (`no-restricted-imports`).
5. **Política Rigorosa de Testes Unitários (Vitest)**:
   - Toda função nova deve acompanhar testes unitários validando casos nominais, ausência de dados (`undefined`, `null`, vazio), tipos incorretos, limites mínimos e máximos, e para parâmetros inteiros: `0`, negativos, decimais, booleanos, `NaN` e `Infinity`.
6. **Bibliotecas Reservadas para Evolução**:
   - **Prisma ORM** para banco relacional e migrations na Fase 2.
   - **ECharts** para futuros dashboards e visualizações analíticas.
7. **Desenvolvimento Contínuo e Padrão de Commits**:
   - Commits atômicos e contínuos acompanhando cada mudança validada.
   - Mensagem contendo **apenas a linha de título** no formato `<tipo>(<escopo>): <título>`, sem corpo ou descrição adicional.

## Alternativas Descartadas

- **Estrutura plana de componentes sem Atomic Design ou handlers com regra de negócio inline**: Degrada a testabilidade e diverge da arquitetura padrão já dominada pelo autor.
- **Imports relativos misturados com aliases**: Fragiliza refatorações e quebra consistência do código.

## Consequências

- **Positivas**: Base consistente com o ecossistema do autor, alta cobertura defensiva em fronteiras de dados e migração trivial para novas features (Fase 2).
- **Trade-offs**: Maior rigor inicial na criação de novos módulos e testes, compensado por previsibilidade e redução drástica de bugs silenciosos.
