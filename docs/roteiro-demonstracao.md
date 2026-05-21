# Roteiro de demonstracao

## 1. Problema e proposta

Apresente a NexaPedidos como uma startup que precisava estabilizar a aplicacao de pedidos online. Explique que a entrega corrige falhas de comunicacao, ordem de inicializacao, persistencia, build, seguranca, testes e deploy.

## 2. Ambiente com Docker Compose

1. Mostre os servicos no arquivo `docker-compose.yml`.
2. Execute `docker compose up --build -d`.
3. Execute `docker compose ps` e mostre os healthchecks saudaveis.
4. Acesse o frontend em `http://localhost:8080`.
5. Acesse a API em `http://localhost:3000/health`.

## 3. Integracao e persistencia

1. Cadastre um pedido pelo frontend.
2. Recarregue a pagina para mostrar que o backend leu os dados no PostgreSQL.
3. Execute `docker compose down` e depois `docker compose up -d`.
4. Mostre que o pedido continua salvo porque o volume `postgres_data` preserva os dados.

## 4. Testes e pipeline

1. Execute `cd backend` e `npm test`.
2. Mostre que Jest e Supertest validam `/health` e `/api/orders`.
3. Abra `.github/workflows/ci.yml`.
4. Explique que o push na branch `main` testa o backend, builda o React, publica imagens Docker no GHCR e, quando habilitado, dispara deploy por SSH.

## 5. Seguranca e rollback

1. Mostre `.env.example` e `.gitignore`.
2. Explique que a senha real fica no `.env` local ou em secrets no GitHub.
3. Mostre `scripts/deploy.sh`.
4. Mostre `scripts/rollback.sh` e explique que ele volta para a tag anterior publicada.
