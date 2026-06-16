import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";

const categories = ["Food", "Rent", "Salary", "Entertainment", "Transport", "Other", "Savings"];
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28CFE", "#FF6699", "#33CC99"];

function getBudgets() {
  return JSON.parse(localStorage.getItem("budgets") || "[]");
}
function getTransactions() {
  return JSON.parse(localStorage.getItem("transactions") || "[]");
}
function getGoals() {
  return JSON.parse(localStorage.getItem("goals") || "[]");
}

export default function Dashboard() {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    setBudgets(getBudgets());
    setTransactions(getTransactions());
    setGoals(getGoals());
  }, []);

  // Pie data for spending by category (expenses only)
  const spendingData = categories.map(cat => ({
    name: cat,
    value: transactions
      .filter(t => t.type === "expense" && t.category === cat)
      .reduce((sum, t) => sum + Number(t.amount), 0)
  }));

  // Pie data for budget allocation by category
  const budgetByCategory = {};
  budgets.forEach(b => {
    budgetByCategory[b.category] = (budgetByCategory[b.category] || 0) + Number(b.amount);
  });
  const budgetData = categories.map(cat => ({
    name: cat,
    value: budgetByCategory[cat] || 0
  }));

  // Pie data for goal progress (saved vs remaining for each goal)
  const goalPieData = goals.map(goal => {
    const saved = transactions
      .filter(t => t.goalId === goal.id)
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return [
      { name: `${goal.name} Saved`, value: saved },
      { name: `${goal.name} Remaining`, value: Math.max(goal.targetAmount - saved, 0) }
    ];
  });

  return (
    <div className="glass-card">
      <h2 className="brand-modern" style={{ color: "#fff", fontSize: "2rem", textAlign: "center" }}>
        Dashboard
      </h2>
      <div style={{ overflowX: "auto" }}>
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "2rem",
          justifyContent: "center",
          minWidth: 900
        }}>
          <div style={{ minWidth: 280, flex: "1 1 300px" }}>
            <h5 style={{ color: "#fff", textAlign: "center" }}>Spending by Category</h5>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={spendingData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {spendingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ minWidth: 280, flex: "1 1 300px" }}>
            <h5 style={{ color: "#fff", textAlign: "center" }}>Budget Allocation</h5>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={budgetData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {budgetData.map((entry, index) => (
                    <Cell key={`cell-b-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ minWidth: 280, flex: "1 1 300px" }}>
            <h5 style={{ color: "#fff", textAlign: "center" }}>Goal Progress</h5>
            {goalPieData.length === 0 && <div style={{ color: "#aaa", textAlign: "center" }}>No goals set.</div>}
            {goalPieData.map((data, idx) => (
              <div key={idx} style={{ marginBottom: 24 }}>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie
                      data={data}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      label
                    >
                      {data.map((entry, index) => (
                        <Cell key={`cell-goal-${idx}-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Sample data initialization (to be removed in production)
localStorage.setItem("budgets", JSON.stringify([
  { id: "1", category: "Food", amount: 200 },
  { id: "2", category: "Rent", amount: 500 }
]));
localStorage.setItem("transactions", JSON.stringify([
  { id: "1", type: "expense", category: "Food", amount: 50 },
  { id: "2", type: "expense", category: "Rent", amount: 300 }
]));
localStorage.setItem("goals", JSON.stringify([
  { id: "1", name: "Vacation", targetAmount: 1000 }
]));