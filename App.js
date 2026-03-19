import { useEffect, useState } from "react";
import axios from "axios";
import Chart from "./Chart";

function App() {
  const [orderbook, setOrderbook] = useState({ bids: [], asks: [] });
  const [trades, setTrades] = useState([]);
  const [history, setHistory] = useState([]);

  const [form, setForm] = useState({
    symbol: "BTC-USDT",
    side: "buy",
    order_type: "limit",
    quantity: 1,
    price: 50000,
  });

  // WS: ORDERBOOK
  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/orderbook");
    ws.onmessage = (e) => setOrderbook(JSON.parse(e.data));
    return () => ws.close();
  }, []);

  // WS: TRADES
  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/trades");
    ws.onmessage = (e) => {
      const t = JSON.parse(e.data);
      setTrades((prev) => [t, ...prev.slice(0, 20)]);
      setHistory((prev) => [t, ...prev.slice(0, 20)]);
    };
    return () => ws.close();
  }, []);

  const placeOrder = async () => {
    await axios.post("http://127.0.0.1:8000/order", form);
  };

  return (
    <div style={{ background: "#0b0e11", color: "#eaecef", minHeight: "100vh", fontFamily: "Arial" }}>
      
      {/* 🔥 TOP BAR */}
      <div style={{
        padding: "10px 20px",
        borderBottom: "1px solid #222",
        display: "flex",
        justifyContent: "space-between"
      }}>
        <h2>BTC/USDT</h2>
        <h3 style={{ color: "#0ecb81" }}>
          {trades[0]?.price || "50000"}
        </h3>
      </div>

      {/* 🔥 MAIN GRID */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "3fr 1fr",
        gap: "10px",
        padding: "10px"
      }}>

        {/* 📊 CHART */}
        <div style={{ background: "#161a1e", padding: "10px", borderRadius: "10px" }}>
          <Chart trades={trades} />
        </div>

        {/* 🧾 ORDER FORM */}
        <div style={{ background: "#161a1e", padding: "10px", borderRadius: "10px" }}>
          <h3>Place Order</h3>

          <select onChange={(e) => setForm({ ...form, side: e.target.value })}>
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>

          <select onChange={(e) => setForm({ ...form, order_type: e.target.value })}>
            <option value="limit">Limit</option>
            <option value="market">Market</option>
            <option value="ioc">IOC</option>
            <option value="fok">FOK</option>
          </select>

          <input
            placeholder="Quantity"
            onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
          />

          <input
            placeholder="Price"
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
          />

          <button
            onClick={placeOrder}
            style={{
              marginTop: "10px",
              width: "100%",
              background: "#0ecb81",
              border: "none",
              padding: "10px",
              color: "black",
              cursor: "pointer"
            }}
          >
            Submit
          </button>
        </div>

      </div>

      {/* 🔥 BOTTOM GRID */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "10px",
        padding: "10px"
      }}>

        {/* BIDS */}
        <div style={{ background: "#161a1e", padding: "10px", borderRadius: "10px" }}>
          <h3 style={{ color: "#0ecb81" }}>Bids</h3>
          {orderbook.bids.map((b, i) => (
            <div key={i}>{b[0]} — {b[1]}</div>
          ))}
        </div>

        {/* ASKS */}
        <div style={{ background: "#161a1e", padding: "10px", borderRadius: "10px" }}>
          <h3 style={{ color: "#f6465d" }}>Asks</h3>
          {orderbook.asks.map((a, i) => (
            <div key={i}>{a[0]} — {a[1]}</div>
          ))}
        </div>

        {/* TRADES */}
        <div style={{ background: "#161a1e", padding: "10px", borderRadius: "10px" }}>
          <h3>Trades</h3>
          {trades.map((t, i) => (
            <div key={i}>{t.price} | {t.quantity}</div>
          ))}
        </div>

      </div>

      {/* 📜 HISTORY */}
      <div style={{ padding: "10px" }}>
        <h3>Order History</h3>
        {history.map((h, i) => (
          <div key={i}>{h.price} | {h.quantity}</div>
        ))}
      </div>

    </div>
  );
}

export default App;