CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL DEFAULT 'recebido'
    CHECK (status IN ('recebido', 'preparando', 'enviado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS orders_created_at_idx
  ON orders (created_at DESC);

INSERT INTO orders (customer_name, item_name, quantity, status)
SELECT seed.customer_name, seed.item_name, seed.quantity, seed.status
FROM (
  VALUES
    ('Marina Costa', 'Combo Executivo', 2, 'preparando'),
    ('Rafael Lima', 'Suco Natural', 3, 'recebido'),
    ('Ana Souza', 'Kit Cafe da Tarde', 1, 'enviado')
) AS seed(customer_name, item_name, quantity, status)
WHERE NOT EXISTS (SELECT 1 FROM orders);
