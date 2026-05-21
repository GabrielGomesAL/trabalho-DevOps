const cors = require("cors");
const express = require("express");

const allowedStatuses = new Set(["recebido", "preparando", "enviado"]);

function normalizeOrder(row) {
  return {
    id: Number(row.id),
    customerName: row.customer_name,
    itemName: row.item_name,
    quantity: Number(row.quantity),
    status: row.status,
    createdAt: row.created_at
  };
}

function validateOrder(payload) {
  const customerName = String(payload.customerName || "").trim();
  const itemName = String(payload.itemName || "").trim();
  const quantity = Number(payload.quantity);

  if (customerName.length < 2 || customerName.length > 80) {
    return { error: "Informe um cliente com 2 a 80 caracteres." };
  }

  if (itemName.length < 2 || itemName.length > 120) {
    return { error: "Informe um item com 2 a 120 caracteres." };
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
    return { error: "A quantidade deve ser um inteiro entre 1 e 50." };
  }

  return {
    value: {
      customerName,
      itemName,
      quantity
    }
  };
}

function createApp({ orderRepository, healthProbe, corsOrigin }) {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: "10kb" }));

  app.get("/health", async (_request, response) => {
    try {
      await healthProbe();
      response.json({
        status: "ok",
        service: "nexapedidos-api",
        database: "ready",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      response.status(503).json({
        status: "degraded",
        service: "nexapedidos-api",
        database: "unavailable",
        message: error.message
      });
    }
  });

  app.get("/api/orders", async (_request, response, next) => {
    try {
      const orders = await orderRepository.listOrders();
      response.json({ orders: orders.map(normalizeOrder) });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/summary", async (_request, response, next) => {
    try {
      const summary = await orderRepository.getSummary();
      response.json({
        totalOrders: Number(summary.total_orders),
        totalItems: Number(summary.total_items),
        preparingOrders: Number(summary.preparing_orders)
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/orders", async (request, response, next) => {
    const validation = validateOrder(request.body || {});

    if (validation.error) {
      response.status(400).json({ message: validation.error });
      return;
    }

    try {
      const order = await orderRepository.createOrder(validation.value);

      if (!allowedStatuses.has(order.status)) {
        throw new Error("Status de pedido inesperado retornado pelo banco.");
      }

      response.status(201).json({ order: normalizeOrder(order) });
    } catch (error) {
      next(error);
    }
  });

  app.use((_request, response) => {
    response.status(404).json({ message: "Rota nao encontrada." });
  });

  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ message: "Falha interna ao processar a requisicao." });
  });

  return app;
}

module.exports = {
  createApp
};
