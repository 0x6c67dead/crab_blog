# ADR-0004: Prontidão Cloud-Native Standalone para Migração Vercel → KVM (Ansible + k3s)

Status: accepted
Date: 2026-12-22

## Contexto

O `crab_blog` inicia hospedado na Vercel por praticidade enquanto a VPS/KVM definitiva ainda não foi adquirida. O plano de destino é operar o blog em infraestrutura própria provisionada via **Ansible** e orquestrada com **k3s**, aproveitando as imagens Docker e pipelines CI/CD já padronizados pelo autor em outros projetos Next.js.

## Decisão

1. Configurar `output: "standalone"` e `poweredByHeader: false` em `next.config.ts`.
2. Expor `/api/healthz` stateless (seguindo `route -> controller -> service`) para servir diretamente às `livenessProbe` e `readinessProbe` do `k3s`.
3. Aplicar headers HTTP de segurança na camada do Next.js (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
4. Evitar dependência de APIs proprietárias da Vercel (KV, Edge Config, Vercel Blob) no código da aplicação.
5. **Não** gerar manifestos Kubernetes, `Dockerfile` ou workflows CI/CD genéricos neste repositório durante a Fase 1, preservando o espaço para os templates próprios do autor.

## Alternativas Descartadas

- **Usar recursos proprietários da Vercel (`@vercel/kv`, `@vercel/postgres`)**: Criaria vendor lock-in e retrabalho na migração para `k3s`.
- **Criar infraestrutura completa k8s/Ansible prematuramente antes da KVM**: Adicionaria manutenção especulativa sem hardware real e duplicaria padrões que o autor já mantém prontos.

## Consequências

- **Positivas**: Migração da Vercel para `k3s` exige apenas empacotar o artefato `.next/standalone` na imagem Docker padrão do autor e apontar o Ingress.
- **Trade-offs**: Otimizações proprietárias exclusivas de plataforma ficam de fora por design.
