# NexaPedidos

Projeto pratico de DevOps para uma startup ficticia de pedidos online. A entrega integra um frontend React, uma API Node.js com Express e um banco PostgreSQL com Docker Compose, testes automatizados e pipeline CI/CD no GitHub Actions.

## Arquitetura

```mermaid
flowchart LR
  Browser["Usuario no navegador"] --> Frontend["React servido por Nginx"]
  Frontend -->|"/api via proxy interno"| Backend["Node.js + Express"]
  Backend -->|"rede data_net"| Database["PostgreSQL + volume"]
```

O frontend usa uma URL configuravel para a API. No Compose, o Nginx envia `/api` para o servico `backend`, evitando uma URL fixa com `localhost` dentro da aplicacao.

## Estrutura

```text
.
|-- backend/
|   |-- Dockerfile
|   |-- src/
|   |-- tests/
|   `-- package.json
|-- database/
|   `-- init.sql
|-- frontend/
|   |-- Dockerfile
|   |-- src/
|   `-- package.json
|-- .github/workflows/ci.yml
|-- docker-compose.yml
|-- scripts/deploy.sh
|-- scripts/rollback.sh
`-- README.md
```

## Correcoes realizadas

| Falha observada | Solucao aplicada |
| --- | --- |
| Backend nao conecta ao banco | Host do banco configurado como `db`, `DATABASE_URL` por variavel, healthcheck do PostgreSQL e espera ativa da API. |
| Frontend nao acessa API | `VITE_API_BASE_URL` e proxy Nginx para `/api`, sem depender de `localhost` dentro do container. |
| Containers sobem fora de ordem | `depends_on` com `condition: service_healthy` entre banco, backend e frontend. |
| Banco perde dados | Volume nomeado `postgres_data` para `/var/lib/postgresql/data`. |
| Build quebra em producao | Dockerfiles multi-stage, Node 20, `npm ci`, build React e validacao sintatica do backend. |
| Nao existem testes | Testes Jest + Supertest para `/health`, listagem e criacao de pedidos. |
| Variaveis sensiveis expostas | `.env` ignorado, `.env.example` versionado e secrets previstos na pipeline. |
| Nao ha deploy e rollback | Publicacao de imagens no GHCR, deploy remoto por SSH e scripts com rollback por tag anterior. |

## Como executar

1. Crie o arquivo local de ambiente:

   ```bash
   cp .env.example .env
   ```

   No PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Troque `POSTGRES_PASSWORD` no `.env`.
3. Suba todo o ambiente:

   ```bash
   docker compose up --build
   ```

4. Abra:

   - Frontend: `http://localhost:8080`
   - Healthcheck da API: `http://localhost:3000/health`
   - Pedidos da API: `http://localhost:3000/api/orders`

Para encerrar os containers:

```bash
docker compose down
```

Para remover tambem os dados persistidos do banco:

```bash
docker compose down -v
```

## Persistencia e comunicacao

- O PostgreSQL fica somente na rede interna `data_net`.
- O backend participa da rede `app_net` e da rede `data_net`.
- O frontend conversa com o backend pela rede Docker usando o proxy Nginx.
- O volume `postgres_data` mantem os pedidos mesmo apos reiniciar containers.
- O `database/init.sql` cria a tabela e popula pedidos iniciais quando o volume nasce pela primeira vez.

## Como testar

Backend:

```bash
cd backend
npm install
npm test
npm run build
```

Frontend:

```bash
cd frontend
npm install
npm run build
```

Os testes do backend usam Jest e Supertest com um repositorio controlado em memoria. Isso valida a API sem depender de um banco local para a suite automatizada.

## Pipeline GitHub Actions

O workflow `.github/workflows/ci.yml` roda automaticamente em `push` para `main` e tambem pode ser disparado manualmente. Ele:

1. Instala dependencias do backend com `npm ci`.
2. Executa os testes Jest + Supertest.
3. Valida o build do backend.
4. Instala dependencias e gera o build React.
5. Valida o `docker compose up --build` com PostgreSQL, backend e frontend em containers.
6. Constroi e publica imagens do backend e frontend no GitHub Container Registry.
7. Executa deploy remoto quando a variavel de repositorio `DEPLOY_ENABLED` estiver como `true`.

Imagens publicadas:

- `ghcr.io/gabrielgomesal/trabalho-devops-backend:latest`
- `ghcr.io/gabrielgomesal/trabalho-devops-frontend:latest`
- Tags imutaveis no formato `sha-<commit>`.

## Secrets e seguranca

Arquivos sensiveis nao devem ser commitados. O repositorio versiona apenas `.env.example`.

Para deploy remoto, configure no GitHub:

| Tipo | Nome | Uso |
| --- | --- | --- |
| Repository variable | `DEPLOY_ENABLED` | Use `true` para liberar o job de deploy. |
| Secret | `DEPLOY_HOST` | IP ou dominio do servidor. |
| Secret | `DEPLOY_USER` | Usuario SSH do servidor. |
| Secret | `DEPLOY_SSH_KEY` | Chave privada SSH usada pela pipeline. |
| Secret | `DEPLOY_PATH` | Caminho do checkout no servidor. |

O servidor de deploy precisa ter Docker Compose, acesso ao repositorio e um `.env` real no `DEPLOY_PATH`. Se as imagens GHCR forem privadas, faca login no GHCR no servidor antes do primeiro deploy.

## Deploy automatizado

Em cada push para `main`, a pipeline publica imagens com a tag `sha-<commit>`. Com `DEPLOY_ENABLED=true`, o job remoto atualiza o checkout do servidor e executa:

```bash
BACKEND_IMAGE=ghcr.io/gabrielgomesal/trabalho-devops-backend \
FRONTEND_IMAGE=ghcr.io/gabrielgomesal/trabalho-devops-frontend \
IMAGE_TAG=sha-<commit> \
bash scripts/deploy.sh
```

O script baixa as imagens novas, sobe containers com `docker compose up -d --no-build` e registra a tag anterior em `.deploy/previous-image-tag`.

## Rollback simples

No servidor, para voltar automaticamente a tag anterior:

```bash
bash scripts/rollback.sh
```

Para escolher uma tag especifica:

```bash
bash scripts/rollback.sh sha-<commit>
```

## Roteiro de demonstracao

Use [docs/roteiro-demonstracao.md](docs/roteiro-demonstracao.md) para apresentar containers saudaveis, API respondendo, frontend integrado, persistencia, testes, pipeline, seguranca e rollback.

Tambem ha um [checklist de avaliacao](docs/checklist-avaliacao.md) mapeando cada requisito do PDF para os arquivos do projeto.
