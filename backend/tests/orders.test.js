const request = require("supertest");
const { createApp } = require("../src/app");

function createFakeRepository() {
  const orders = [
    {
      id: 1,
      customer_name: "Lia Rocha",
      item_name: "Combo Startup",
      quantity: 2,
      status: "preparando",
      created_at: "2026-05-21T10:00:00.000Z"
    }
  ];

  return {
    async listOrders() {
      return orders;
    },
    async getSummary() {
      return {
        total_orders: orders.length,
        total_items: orders.reduce((total, order) => total + order.quantity, 0),
        preparing_orders: orders.filter((order) => order.status === "preparando").length
      };
    },
    async createOrder(order) {
      const createdOrder = {
        id: orders.length + 1,
        customer_name: order.customerName,
        item_name: order.itemName,
        quantity: order.quantity,
        status: "recebido",
        created_at: "2026-05-21T10:05:00.000Z"
      };

      orders.unshift(createdOrder);
      return createdOrder;
    }
  };
}

function buildApp() {
  return createApp({
    orderRepository: createFakeRepository(),
    healthProbe: async () => true,
    corsOrigin: "http://localhost:8080"
  });
}

describe("NexaPedidos API", () => {
  test("responde o endpoint /health", async () => {
    const response = await request(buildApp()).get("/health");

    expect(response.statusCode).toBe(200);
    expect(response.body).toMatchObject({
      status: "ok",
      service: "nexapedidos-api",
      database: "ready"
    });
  });

  test("lista pedidos no endpoint principal da API", async () => {
    const response = await request(buildApp()).get("/api/orders");

    expect(response.statusCode).toBe(200);
    expect(response.body.orders).toEqual([
      expect.objectContaining({
        id: 1,
        customerName: "Lia Rocha",
        itemName: "Combo Startup",
        quantity: 2,
        status: "preparando"
      })
    ]);
  });

  test("cria um pedido valido", async () => {
    const response = await request(buildApp())
      .post("/api/orders")
      .send({
        customerName: "Gabriel Gomes",
        itemName: "Kit Deploy",
        quantity: 1
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.order).toMatchObject({
      customerName: "Gabriel Gomes",
      itemName: "Kit Deploy",
      quantity: 1,
      status: "recebido"
    });
  });
});
