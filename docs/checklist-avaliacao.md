# Checklist de avaliacao

Este arquivo resume onde cada requisito do PDF foi atendido no projeto NexaPedidos.

| Requisito | Implementacao |
| --- | --- |
| Frontend React | `frontend/src/App.jsx` com dashboard e cadastro de pedidos. |
| Backend Node.js + Express | `backend/src/app.js` e `backend/src/server.js`. |
| PostgreSQL | Servico `db` no `docker-compose.yml` e schema em `database/init.sql`. |
| Dockerfiles | `frontend/Dockerfile` e `backend/Dockerfile` com builds reproduziveis. |
| Docker Compose funcional | `docker-compose.yml` sobe frontend, backend e banco com `docker compose up --build`. |
| Comunicacao entre containers | Frontend usa Nginx para `/api`, backend usa host Docker `db`. |
| Variaveis de ambiente | `.env.example`, Compose com interpolacao e secrets previstos no Actions. |
| Persistencia de dados | Volume nomeado `postgres_data` no PostgreSQL. |
| Restart policy | `restart: unless-stopped` nos tres servicos. |
| Healthchecks | Healthchecks em banco, backend e frontend. |
| Inicializacao ordenada | `depends_on` com `condition: service_healthy`. |
| Testes Jest + Supertest | `backend/tests/orders.test.js`. |
| Teste de `/health` | Caso de teste `responde o endpoint /health`. |
| Teste do endpoint principal | Caso de teste para `GET /api/orders` e criacao com `POST /api/orders`. |
| GitHub Actions em push para main | `.github/workflows/ci.yml`. |
| Instalar dependencias | Jobs `Testar backend` e `Buildar frontend` usam `npm ci`. |
| Executar testes | Job `Testar backend` executa `npm test`. |
| Realizar build | Jobs executam `npm run build`. |
| Construir imagens Docker | Job `Publicar imagens` usa `docker/build-push-action`. |
| Validar Compose na pipeline | Job `Validar Docker Compose` executa `docker compose up --build -d`. |
| Publicar imagem Docker | Imagens publicadas no GitHub Container Registry. |
| Deploy automatizado | Job `Deploy remoto` com SSH e `scripts/deploy.sh`. |
| Rollback simples | `scripts/rollback.sh` volta para a tag anterior ou uma tag informada. |
| Segurança | `.gitignore` ignora `.env`, `node_modules`, builds e estado de deploy. |
| Documentacao | `README.md`, `docs/roteiro-demonstracao.md` e este checklist. |
