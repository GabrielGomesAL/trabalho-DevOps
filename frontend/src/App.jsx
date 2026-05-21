import { useEffect, useMemo, useState } from "react";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "/api";
const initialForm = {
  customerName: "",
  itemName: "",
  quantity: 1
};

function formatTime(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

function statusLabel(status) {
  const labels = {
    recebido: "Recebido",
    preparando: "Preparando",
    enviado: "Enviado"
  };

  return labels[status] || status;
}

function App() {
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalItems: 0,
    preparingOrders: 0
  });
  const [form, setForm] = useState(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const newestOrder = useMemo(() => orders[0], [orders]);

  async function loadDashboard() {
    setIsLoading(true);
    setFeedback("");

    try {
      const [ordersResponse, summaryResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/orders`),
        fetch(`${apiBaseUrl}/summary`)
      ]);

      if (!ordersResponse.ok || !summaryResponse.ok) {
        throw new Error("A API respondeu com falha.");
      }

      const responsesAreJson = [ordersResponse, summaryResponse].every((response) =>
        response.headers.get("content-type")?.includes("application/json")
      );

      if (!responsesAreJson) {
        throw new Error("A API nao retornou JSON.");
      }

      const ordersPayload = await ordersResponse.json();
      const summaryPayload = await summaryResponse.json();

      setOrders(ordersPayload.orders);
      setSummary(summaryPayload);
    } catch (error) {
      setFeedback(`Nao foi possivel carregar os pedidos: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "quantity" ? Number(value) : value
    }));
  }

  async function submitOrder(event) {
    event.preventDefault();
    setIsSaving(true);
    setFeedback("");

    try {
      const response = await fetch(`${apiBaseUrl}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || "Pedido rejeitado.");
      }

      setForm(initialForm);
      await loadDashboard();
      setFeedback(`Pedido #${payload.order.id} registrado com sucesso.`);
    } catch (error) {
      setFeedback(`Nao foi possivel salvar o pedido: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="workspace">
      <header className="topbar">
        <div>
          <p className="eyebrow">Operacao de pedidos online</p>
          <h1>NexaPedidos</h1>
        </div>
        <button className="ghost-button" type="button" onClick={loadDashboard}>
          Atualizar fila
        </button>
      </header>

      <section className="overview" aria-label="Resumo da operacao">
        <div className="metric">
          <span>Pedidos</span>
          <strong>{summary.totalOrders}</strong>
        </div>
        <div className="metric">
          <span>Itens na fila</span>
          <strong>{summary.totalItems}</strong>
        </div>
        <div className="metric accent">
          <span>Em preparo</span>
          <strong>{summary.preparingOrders}</strong>
        </div>
        <div className="signal">
          <span>Ultima entrada</span>
          <strong>{newestOrder ? newestOrder.customerName : "Aguardando pedido"}</strong>
        </div>
      </section>

      <section className="content-grid">
        <section className="queue" aria-labelledby="queue-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Fila atual</p>
              <h2 id="queue-title">Pedidos integrados ao PostgreSQL</h2>
            </div>
            <span className="api-chip">API /api/orders</span>
          </div>

          {feedback ? <p className="feedback">{feedback}</p> : null}

          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente</th>
                  <th>Item</th>
                  <th>Qtd.</th>
                  <th>Status</th>
                  <th>Entrada</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="6">Carregando pedidos...</td>
                  </tr>
                ) : null}
                {!isLoading && orders.length === 0 ? (
                  <tr>
                    <td colSpan="6">Nenhum pedido registrado.</td>
                  </tr>
                ) : null}
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customerName}</td>
                    <td>{order.itemName}</td>
                    <td>{order.quantity}</td>
                    <td>
                      <span className={`status ${order.status}`}>{statusLabel(order.status)}</span>
                    </td>
                    <td>{formatTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="composer" aria-labelledby="composer-title">
          <p className="eyebrow">Novo pedido</p>
          <h2 id="composer-title">Registrar entrada</h2>

          <form onSubmit={submitOrder}>
            <label>
              Cliente
              <input
                name="customerName"
                value={form.customerName}
                onChange={updateField}
                minLength="2"
                maxLength="80"
                placeholder="Nome do cliente"
                required
              />
            </label>

            <label>
              Item
              <input
                name="itemName"
                value={form.itemName}
                onChange={updateField}
                minLength="2"
                maxLength="120"
                placeholder="Produto solicitado"
                required
              />
            </label>

            <label>
              Quantidade
              <input
                name="quantity"
                type="number"
                value={form.quantity}
                onChange={updateField}
                min="1"
                max="50"
                required
              />
            </label>

            <button type="submit" disabled={isSaving}>
              {isSaving ? "Salvando..." : "Criar pedido"}
            </button>
          </form>
        </aside>
      </section>
    </main>
  );
}

export default App;
