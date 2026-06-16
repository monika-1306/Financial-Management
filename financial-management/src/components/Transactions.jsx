import { useEffect, useState } from "react";

function getTransactions() {
  return JSON.parse(localStorage.getItem("transactions") || "[]");
}

function saveTransactions(transactions) {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

const categories = ["Food", "Rent", "Salary", "Entertainment", "Transport", "Other"];

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    category: categories[0],
    date: new Date().toISOString().slice(0, 10),
    description: ""
  });
  const [editId, setEditId] = useState(null);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    setTransactions(getTransactions());
    setGoals(JSON.parse(localStorage.getItem("goals") || "[]"));
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEdit = txn => {
    setForm({
      type: txn.type,
      amount: txn.amount,
      category: txn.category,
      date: txn.date.slice(0, 10),
      description: txn.description
    });
    setEditId(txn.id);
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (editId) {
      // Update existing transaction
      const updated = transactions.map(txn =>
        txn.id === editId
          ? { ...txn, ...form, amount: Number(form.amount), date: new Date(form.date).toISOString() }
          : txn
      );
      setTransactions(updated);
      saveTransactions(updated);
      setEditId(null);
    } else {
      // Add new transaction
      const newTxn = {
        ...form,
        id: Date.now().toString(),
        amount: Number(form.amount),
        date: new Date(form.date).toISOString()
      };
      const updated = [newTxn, ...transactions];
      setTransactions(updated);
      saveTransactions(updated);
    }
    setForm({
      type: "expense",
      amount: "",
      category: categories[0],
      date: new Date().toISOString().slice(0, 10),
      description: ""
    });
  };

  return (
    <div className="colored-card">
      <h2>Transactions</h2>
      <form className="mb-4" onSubmit={handleSubmit}>
        <div className="txn-form-row">
          <div className="col-md-2">
            <select className="form-select" name="type" value={form.type} onChange={handleChange}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="col-md-2">
            <input className="form-control glass-input" name="amount" type="number" placeholder="Amount" value={form.amount} onChange={handleChange} required />
          </div>
          <div className="col-md-2">
            <select className="form-select" name="category" value={form.category} onChange={handleChange}>
              {categories.map(cat => <option key={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <input className="form-control" name="date" type="date" value={form.date} onChange={handleChange} required />
          </div>
          <div className="col-md-2">
            <input className="form-control" name="description" type="text" placeholder="Description" value={form.description} onChange={handleChange} />
          </div>
          {form.type === "expense" && form.category === "Savings" && (
            <div className="col-md-2">
              <select className="form-select" name="goalId" value={form.goalId || ""} onChange={handleChange}>
                <option value="">No Goal</option>
                {goals.map(goal => (
                  <option key={goal.id} value={goal.id}>{goal.name}</option>
                ))}
              </select>
            </div>
          )}
          <div className="col-md-1 d-flex gap-2">
            <button className="btn glass-btn w-100" type="submit">
              {editId ? "Update" : "Add"}
            </button>
            {editId && (
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => {
                  setEditId(null);
                  setForm({
                    type: "expense",
                    amount: "",
                    category: categories[0],
                    date: new Date().toISOString().slice(0, 10),
                    description: ""
                  });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>
      <div style={{ overflowX: "auto" }}>
        <table className="table glass-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center">No transactions yet.</td>
              </tr>
            )}
            {transactions.map(txn => (
              <tr key={txn.id}>
                <td>{new Date(txn.date).toLocaleDateString()}</td>
                <td>{txn.type}</td>
                <td>{txn.category}</td>
                <td>{txn.description}</td>
                <td>{txn.amount}</td>
                <td>
                  <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(txn)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => {
                    const updated = transactions.filter(t => t.id !== txn.id);
                    setTransactions(updated);
                    saveTransactions(updated);
                  }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}