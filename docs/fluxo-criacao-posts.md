# Fluxo de Criação e Publicação de Artigos — `crab_blog`

Guia rápido de consulta para criar, revisar, ilustrar e publicar novos **Artigos** no `crab_blog`.

---

## 1. Gerar o esqueleto guiado via CLI (`yarn content:new`)

Execute o gerador escolhendo o **modelo (`--template`)**, o **pilar (`--pillar`)** e o **título (`--title`)**:

- **Templates disponíveis**: `deep-dive`, `post-mortem`, `writeup`, `rfc-adr`
- **Pilares disponíveis**: `dev`, `devops`, `cybersec`, `arquitetura`

```bash
# Artigo salvo automaticamente em content/posts/<slug>.mdx
yarn content:new \
  --template deep-dive \
  --pillar devops \
  --title "Provisionando meu cluster k3s com Ansible" \
  --tags "ansible,k3s,devops"
```

O que o gerador faz automaticamente:
- Converte o título em slug ASCII sem acentos (`kebab-case`).
- Carrega o esqueleto estruturado em `templates/<template>.mdx` com a data atual (`publishedAt`).
- Marca o arquivo inicialmente como **`draft: true`**.
- Bloqueia a criação se já existir outro artigo com o mesmo slug.

---

## 2. Escrever e revisar ao vivo no `yarn dev`

```bash
yarn dev
```

- Enquanto **`draft: true`**, o rascunho aparece normalmente no ambiente local (com o selo `Draft`) para você revisar a formatação, quebras de linha, código e leitura.
- No build de produção (`yarn build`), todo artigo com `draft: true` é **automaticamente omitido** do Blog (`/`), `/timeline`, `/feed.xml` e `/sitemap.xml`.

### Recursos suportados em Markdown/GFM canônico

- **Alertas GitHub**:
  ```markdown
  > [!NOTE]
  > Observação contextual.

  > [!TIP]
  > Dica prática ou atalho.

  > [!IMPORTANT]
  > Decisão ou restrição crítica.

  > [!WARNING]
  > Atenção operacional.

  > [!CAUTION]
  > Aviso de risco ou ambiente controlado de laboratório.
  ```
- **Blocos de código com título (Shiki dual-theme)**:
  ````markdown
  ```bash title="deploy.sh"
  kubectl get pods -A
  ```
  ````
- **Tabelas GFM** e **diagramas Mermaid** (opcionais) em blocos ```` ```mermaid ````.

---

## 3. Adicionar imagens e conexões (backlinks)

### Imagens
1. Salve o arquivo (`.jpg`, `.png`, `.webp`, `.svg`) em `public/images/posts/`.
2. Referencie em Markdown puro dentro do `.mdx`:
   ```markdown
   ![Descrição acessível da imagem](/images/posts/meu-diagrama.jpg "Legenda exibida embaixo da imagem")
   ```
   - O texto entre aspas vira **legenda automática**.
   - Clicar na imagem abre **zoom em tela cheia** (`Esc` ou clique fora fecha).

### Conexões e Revisão (Backlinks automáticos)
- Sempre que você citar outro artigo via link interno Markdown (`/posts/<slug>`) ou listar slugs em `related: ["outro-slug"]` no frontmatter, o blog calcula o vínculo bidirecional e exibe automaticamente na caixa **Conexões & Revisão** ao fim da leitura.

---

## 4. Validar tudo antes de publicar (`yarn content:check`)

```bash
yarn content:check
```

O validador verifica automaticamente:
- Schema Zod de todos os frontmatters (limites mínimos/máximos, datas válidas, tags em `kebab-case`).
- Slugs duplicados em `content/posts/`.
- Links internos `/posts/...` quebrados.
- Imagens locais `/images/...` que não existem em `public/`.

---

## 5. Publicar

1. No frontmatter do arquivo `.mdx`, altere:
   ```yaml
   draft: false
   ```
2. Valide com `yarn content:check`.
3. Faça commit seguindo o padrão do repositório (apenas título, sem descrição):
   ```bash
   git add content/ public/images/
   git commit -m "feat(content): publica artigo sobre <assunto>"
   git push
   ```
