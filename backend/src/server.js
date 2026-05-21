const { createApp } = require("./app");
const config = require("./config");
const { checkDatabase, createPool, waitForDatabase } = require("./db");
const { createOrderRepository } = require("./repositories/orderRepository");

async function startServer() {
  const pool = createPool(config.databaseUrl);

  await waitForDatabase(pool);

  const app = createApp({
    orderRepository: createOrderRepository(pool),
    healthProbe: () => checkDatabase(pool),
    corsOrigin: config.corsOrigin
  });

  const server = app.listen(config.port, () => {
    console.log(`NexaPedidos API ouvindo na porta ${config.port}.`);
  });

  async function shutdown(signal) {
    console.log(`${signal} recebido. Encerrando API.`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Nao foi possivel iniciar a API.", error);
  process.exit(1);
});
