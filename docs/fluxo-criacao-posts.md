# Fluxo de Criação e Publicação de Conteúdo — `crab_blog`

Guia rápido de consulta para criar, revisar, ilustrar e publicar novos **Artigos**, **Notas Rápidas (TIL)** e **Séries** no `crab_blog`.

---

## 1. Gerar o esqueleto guiado via CLI (`yarn content:new`)

Execute o gerador escolhendo o **modelo (`--template`)**, o **pilar (`--pillar`)** e o **título (`--title`)**:

- **Templates disponíveis**: `deep-dive`, `post-mortem`, `writeup`, `rfc-adr`, `til`
- **Pilares disponíveis**: `dev`, `devops`, `cybersec`, `arquitetura`

```bash
# Artigo completo (salvo automaticamente em content/posts/<slug>.mdx)
yarn content:new \
  --template deep-dive \
  --pillar devops \
  --title "Provisionando meu cluster k3s com Ansible" \
  --tags "ansible,k3s,devops"

# Nota rápida / Devlog (salva automaticamente em content/til/<slug>.mdx)
yarn content:new \
  --template til \
  --pillar cybersec \
  --title "Permissões de sockets Linux" \
  --tags "linux,cybersec"

# Artigo já vinculado a uma série existente
yarn content:new \
  --template writeup \
  --pillar cybersec \
  --title "Hardening de SSH" \
  --series "construindo-o-crab-blog" \
  --seriesOrder 4
```

O que o gerador faz automaticamente:
- Converte o título em slug ASCII sem acentos (`kebab-case`).
- Carrega o esqueleto estruturado em `templates/<template>.mdx` com a data atual (`publishedAt`).
- Marca o arquivo inicialmente como **`draft: true`**.
- Bloqueia a criação se já existir outro conteúdo com o mesmo slug.

---

## 2. Escrever e revisar ao vivo no `yarn dev`

```bash
yarn dev
```

- Enquanto **`draft: true`**, o rascunho aparece normalmente no ambiente local (com o selo `Draft`) para você revisar a formatação, quebras de linha, código e leitura.
- No build de produção (`yarn build`), todo conteúdo com `draft: true` é **automaticamente omitido** da Home, `/posts`, `/til`, `/timeline`, `/feed.xml`, `/sitemap.xml` e da busca `Cmd+K`.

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

## 3. Adicionar imagens, conexões (backlinks) e séries

### Imagens (ex: diagramas gerados no Gemini Nano Banana)
1. Salve o arquivo (`.jpg`, `.png`, `.webp`, `.svg`) em `public/images/posts/` (ou `public/images/til/`).
2. Referencie em Markdown puro dentro do `.mdx`:
   ```markdown
   ![Descrição acessível da imagem](/images/posts/meu-diagrama.jpg "Legenda exibida embaixo da imagem")
   ```
   - O texto entre aspas vira **legenda automática**.
   - Clicar na imagem abre **zoom em tela cheia** (`Esc` ou clique fora fecha).

### Conexões e Revisão (Backlinks automáticos)
- Sempre que você citar outro texto seu via link interno Markdown (`/posts/<slug>` ou `/til/<slug>`) ou listar slugs em `related: ["outro-slug"]` no frontmatter, o blog calcula o vínculo bidirecional e exibe automaticamente na caixa **Conexões & Revisão** ao fim da leitura.

### Criar uma nova Série / Trilha
1. Crie um arquivo JSON em `content/series/<slug-da-serie>.json`:
   ```json
   {
     "slug": "homelab-k3s-ansible",
     "title": "Homelab na KVM com Ansible e k3s",
     "description": "Série prática do provisionamento inicial até hardening e observabilidade.",
     "pillar": "devops",
     "status": "em-andamento"
   }
   ```
   *(Valores válidos de `status`: `"em-andamento"` ou `"concluida"`.)*
2. Nos artigos da trilha, preencha no frontmatter:
   ```yaml
   series: "homelab-k3s-ansible"
   seriesOrder: 1
   ```

---

## 4. Validar tudo antes de publicar (`yarn content:check`)

```bash
yarn content:check
```

O validador verifica automaticamente:
- Schema Zod de todos os frontmatters (limites mínimos/máximos, datas válidas, tags em `kebab-case`, consistência entre `series` e `seriesOrder`).
- Slugs duplicados entre `posts/` e `til/`.
- Links internos `/posts/...` ou `/til/...` quebrados.
- Imagens locais `/images/...` que não existem em `public/`.
- Referências a séries inexistentes em `content/series/`.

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
