import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28CFE", "#FF6699", "#33CC99"];
const categories = ["Food", "Rent", "Salary", "Entertainment", "Transport", "Other", "Savings"];

function getBudgets() {
  return JSON.parse(localStorage.getItem("budgets") || "[]");
}
function getTransactions() {
  return JSON.parse(localStorage.getItem("transactions") || "[]");
}
function getGoals() {
  return JSON.parse(localStorage.getItem("goals") || "[]");
}

export default function Reports() {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setBudgets(getBudgets());
    setTransactions(getTransactions());
    setGoals(getGoals());
  }, []);

  // Filter transactions for selected month/year
  const filteredTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year);
  });

  // Summary
  const totalIncome = filteredTxns.filter(t => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = filteredTxns.filter(t => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0);
  const totalSavings = filteredTxns.filter(t => t.category === "Savings").reduce((sum, t) => sum + Number(t.amount), 0);

  // Category-wise breakdown
  const categoryData = categories.map(cat => ({
    name: cat,
    value: filteredTxns.filter(t => t.category === cat).reduce((sum, t) => sum + Number(t.amount), 0)
  }));

  // Budget vs Actual
  const budgetTable = categories.map(cat => {
    const budget = budgets.find(
      b => b.category === cat && Number(b.month) === Number(month) && Number(b.year) === Number(year)
    );
    const spent = filteredTxns.filter(t => t.type === "expense" && t.category === cat).reduce((sum, t) => sum + Number(t.amount), 0);
    return {
      category: cat,
      budgeted: budget ? budget.amount : 0,
      spent
    };
  });

  // Goal progress
  const goalProgress = goals.map(goal => {
    const saved = transactions.filter(t => t.goalId === goal.id).reduce((sum, t) => sum + Number(t.amount), 0);
    return {
      name: goal.name,
      target: goal.targetAmount,
      saved,
      deadline: goal.deadline,
      percent: Math.round((saved / goal.targetAmount) * 100)
    };
  });

  // Trends (bar chart for each month in the selected year)
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  const yearlyTrends = months.map((m, idx) => {
    const txns = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === idx && d.getFullYear() === Number(year);
    });
    return {
      month: m,
      income: txns.filter(t => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0),
      expense: txns.filter(t => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0),
      savings: txns.filter(t => t.category === "Savings").reduce((sum, t) => sum + Number(t.amount), 0)
    };
  });

  return (
    <div>
      <h2>Reports & Analytics</h2>
      <div className="row mb-3">
        <div className="col-6 col-md-2">
          <label>Month</label>
          <select className="form-select" value={month} onChange={e => setMonth(e.target.value)}>
            {[...Array(12)].map((_, i) => (
              <option key={i+1} value={i+1}>{i+1}</option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label>Year</label>
          <input className="form-control" type="number" value={year} onChange={e => setYear(e.target.value)} />
        </div>
      </div>
      <div className="mb-4">
        <h5>Summary for {month}/{year}</h5>
        <div>Total Income: <b>{totalIncome}</b></div>
        <div>Total Expenses: <b>{totalExpense}</b></div>
        <div>Total Savings: <b>{totalSavings}</b></div>
      </div>
      <div className="row mb-4">
        <div className="col-12 col-md-6 mb-4 mb-md-0">
          <h5>Category-wise Breakdown</h5>
          <div style={{ width: "100%", minHeight: 250 }}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <h5>Budget vs. Actual</h5>
          <div style={{ overflowX: "auto" }}>
            <table className="table table-bordered mb-0">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Budgeted</th>
                  <th>Spent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {budgetTable.map(row => (
                  <tr key={row.category}>
                    <td>{row.category}</td>
                    <td>{row.budgeted}</td>
                    <td>{row.spent}</td>
                    <td>
                      {row.budgeted === 0
                        ? "-"
                        : row.spent > row.budgeted
                          ? <span className="text-danger">Over</span>
                          : <span className="text-success">Within</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="mb-4">
        <h5>Goal Progress</h5>
        <div style={{ overflowX: "auto" }}>
          <table className="table table-bordered mb-0">
            <thead>
              <tr>
                <th>Goal</th>
                <th>Target</th>
                <th>Saved</th>
                <th>Deadline</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {goalProgress.map(goal => (
                <tr key={goal.name}>
                  <td>{goal.name}</td>
                  <td>{goal.target}</td>
                  <td>{goal.saved}</td>
                  <td>{goal.deadline}</td>
                  <td>
                    <div className="progress" style={{ height: "20px" }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{ width: `${goal.percent}%` }}
                        aria-valuenow={goal.percent}
                        aria-valuemin="0"
                        aria-valuemax="100"
                      >
                        {goal.percent}%
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mb-4">
        <h5>Yearly Trends</h5>
        <div style={{ width: "100%", minHeight: 300 }}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={yearlyTrends}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" fill="#0088FE" name="Income" />
              <Bar dataKey="expense" fill="#FF8042" name="Expense" />
              <Bar dataKey="savings" fill="#00C49F" name="Savings" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}