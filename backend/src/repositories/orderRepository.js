function createOrderRepository(pool) {
  return {
    async listOrders() {
      const result = await pool.query(
        `SELECT id, customer_name, item_name, quantity, status, created_at
         FROM orders
         ORDER BY created_at DESC
         LIMIT 20`
      );

      return result.rows;
    },

    async createOrder(order) {
      const result = await pool.query(
        `INSERT INTO orders (customer_name, item_name, quantity)
         VALUES ($1, $2, $3)
         RETURNING id, customer_name, item_name, quantity, status, created_at`,
        [order.customerName, order.itemName, order.quantity]
      );

      return result.rows[0];
    },

    async getSummary() {
      const result = await pool.query(
        `SELECT
           COUNT(*)::INTEGER AS total_orders,
           COALESCE(SUM(quantity), 0)::INTEGER AS total_items,
           COUNT(*) FILTER (WHERE status = 'preparando')::INTEGER AS preparing_orders
         FROM orders`
      );

      return result.rows[0];
    }
  };
}

module.exports = {
  createOrderRepository
};
