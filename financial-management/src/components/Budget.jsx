import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

function getBudget() {
  return JSON.parse(localStorage.getItem("budget") || "[]");
}
function saveBudget(budget) {
  localStorage.setItem("budget", JSON.stringify(budget));
}

const categories = ["Food", "Rent", "Salary", "Entertainment", "Transport", "Other"];

export default function Budget() {
  const [budget, setBudget] = useState([]);
  const [form, setForm] = useState({
    category: categories[0],
    amount: ""
  });

  // Use useLocation hook
  const location = useLocation();

  useEffect(() => {
    setBudget(getBudget());
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    const newBudget = {
      id: Date.now().toString(),
      category: form.category,
      amount: Number(form.amount)
    };
    const updated = [newBudget, ...budget];
    setBudget(updated);
    saveBudget(updated);
    setForm({ category: categories[0], amount: "" });
  };

  return (
    <div className="glass-card">
      <h2 className="brand-modern">Budget</h2>
      {/* Example usage of location */}
      <div style={{ color: "#aaa", fontSize: "0.95rem", marginBottom: "1rem" }}>
        Current path: {location.pathname}
      </div>
      <form className="mb-4" onSubmit={handleSubmit} style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
        <select
          className="form-select glass-input"
          name="category"
          value={form.category}
          onChange={handleChange}
          style={{ flex: "1 1 180px", minWidth: 120 }}
        >
          {categories.map(cat => <option key={cat}>{cat}</option>)}
        </select>
        <input
          className="form-control glass-input"
          style={{ flex: "1 1 120px", minWidth: 100 }}
          name="amount"
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={handleChange}
          required
        />
        <button className="btn glass-btn" type="submit">
          Add Budget
        </button>
      </form>
      <div style={{ overflowX: "auto" }}>
        <table className="table glass-table" style={{
          width: "100%",
          borderRadius: "12px",
          borderCollapse: "collapse",
          fontSize: "1rem"
        }}>
          <thead>
            <tr>
              <th style={{ padding: "0.75rem" }}>Category</th>
              <th style={{ padding: "0.75rem" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {budget.length === 0 && (
              <tr>
                <td colSpan={2} style={{ textAlign: "center", padding: "2rem", color: "#aaa" }}>No budget set.</td>
              </tr>
            )}
            {budget.map(item => (
              <tr key={item.id}>
                <td style={{ padding: "0.75rem" }}>{item.category}</td>
                <td style={{ padding: "0.75rem" }}>{item.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}