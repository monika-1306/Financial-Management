import { useEffect, useState } from "react";

function getGoals() {
  return JSON.parse(localStorage.getItem("goals") || "[]");
}
function saveGoals(goals) {
  localStorage.setItem("goals", JSON.stringify(goals));
}
function getTransactions() {
  return JSON.parse(localStorage.getItem("transactions") || "[]");
}
function saveTransactions(transactions) {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

export default function Goals(props) {
  const [goals, setGoals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    name: "",
    targetAmount: "",
    deadline: ""
  });
  const [contribution, setContribution] = useState({});

  useEffect(() => {
    setGoals(getGoals());
    setTransactions(getTransactions());
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    const newGoal = {
      id: Date.now().toString(),
      name: form.name,
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline,
      createdAt: new Date().toISOString()
    };
    const updated = [newGoal, ...goals];
    setGoals(updated);
    saveGoals(updated);
    setForm({ name: "", targetAmount: "", deadline: "" });
  };

  const handleContributionChange = (goalId, value) => {
    setContribution({ ...contribution, [goalId]: value });
  };

  const handleContribute = (goalId) => {
    const amount = Number(contribution[goalId]);
    if (!amount || amount <= 0) return;
    const newTxn = {
      id: Date.now().toString(),
      type: "expense",
      amount,
      category: "Savings",
      date: new Date().toISOString(),
      description: "Goal contribution",
      goalId
    };
    const updatedTxns = [newTxn, ...transactions];
    setTransactions(updatedTxns);
    saveTransactions(updatedTxns);
    setContribution({ ...contribution, [goalId]: "" });
  };

  return (
    <div className="glass-card">
      <h2 className="brand-modern">Goals</h2>
      <form className="mb-4" onSubmit={handleSubmit} style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
        <input
          className="form-control glass-input"
          style={{ flex: "1 1 180px", minWidth: 120 }}
          name="name"
          placeholder="Goal Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          className="form-control glass-input"
          style={{ flex: "1 1 120px", minWidth: 100 }}
          name="targetAmount"
          type="number"
          placeholder="Target Amount"
          value={form.targetAmount}
          onChange={handleChange}
          required
        />
        <input
          className="form-control glass-input"
          style={{ flex: "1 1 160px", minWidth: 120 }}
          name="deadline"
          type="date"
          value={form.deadline}
          onChange={handleChange}
          required
        />
        <button
          className="btn glass-btn"
          type="submit"
        >
          Add Goal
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
              <th className="goals-table-header" style={{ padding: "0.75rem" }}>Goal</th>
              <th className="goals-table-header" style={{ padding: "0.75rem" }}>Target</th>
              <th style={{ padding: "0.75rem" }}>Saved</th>
              <th style={{ padding: "0.75rem" }}>Deadline</th>
              <th style={{ padding: "0.75rem", minWidth: 120 }}>Progress</th>
              <th style={{ padding: "0.75rem", minWidth: 200 }}>Contribution</th>
            </tr>
          </thead>
          <tbody>
            {goals.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "#aaa" }}>No goals set.</td>
              </tr>
            )}
            {goals.map(goal => {
              const saved = transactions
                .filter(t => t.goalId === goal.id)
                .reduce((sum, t) => sum + Number(t.amount), 0);
              const percent = Math.min(100, Math.round((saved / goal.targetAmount) * 100));
              return (
                <tr key={goal.id}>
                  <td style={{ padding: "0.75rem" }}>{goal.name}</td>
                  <td style={{ padding: "0.75rem" }}>{goal.targetAmount}</td>
                  <td style={{ padding: "0.75rem" }}>{saved}</td>
                  <td style={{ padding: "0.75rem" }}>{goal.deadline}</td>
                  <td style={{ padding: "0.75rem" }}>
                    <div style={{
                      background: "rgba(255,255,255,0.18)",
                      borderRadius: 8,
                      height: 18,
                      width: "100%",
                      position: "relative",
                      backdropFilter: "blur(4px)",
                      WebkitBackdropFilter: "blur(4px)"
                    }}>
                      <div style={{
                        background: "#22223b",
                        borderRadius: 8,
                        height: "100%",
                        width: `${percent}%`,
                        transition: "width 0.3s"
                      }} />
                      <span style={{
                        position: "absolute",
                        left: "50%",
                        top: 0,
                        transform: "translateX(-50%)",
                        fontSize: "0.9em",
                        color: percent > 50 ? "#fff" : "#22223b"
                      }}>
                        {percent}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: "0.75rem" }}>
                    <form
                      style={{ display: "flex", gap: 8, alignItems: "center" }}
                      onSubmit={e => {
                        e.preventDefault();
                        handleContribute(goal.id);
                      }}
                    >
                      <input
                        type="number"
                        min="1"
                        className="form-control glass-input"
                        style={{
                          maxWidth: 100,
                          fontSize: "1em"
                        }}
                        placeholder="Saved money"
                        value={contribution[goal.id] || ""}
                        onChange={e => handleContributionChange(goal.id, e.target.value)}
                        required
                      />
                      <button
                        className="btn glass-btn"
                        type="submit"
                      >
                        Add
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}