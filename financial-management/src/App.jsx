import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import Budget from "./components/Budget";
import Goals from "./components/Goals";
import Reports from "./components/Reports";
import Transactions from "./components/Transactions";
import { Signin, Signup } from "./components/Auth";
import Navbar from "./components/Navbar";

function useAuth() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setUser(JSON.parse(token));
    }
  }, []);

  const signin = ({ email, name }) => setUser({ email, name });
  const signup = ({ email, name }) => {};
  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  return { user, signin, signup, logout };
}

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/signin" replace />;
  return children;
}

function AppContent({ auth }) {
  const location = useLocation();

  return (
    <>
      <Navbar user={auth.user} onLogout={auth.logout} />
      <div className="container">
        <Routes>
          <Route path="/signin" element={
            auth.user ? <Navigate to="/dashboard" replace /> : <Signin onSignin={auth.signin} />
          } />
          <Route path="/signup" element={
            auth.user ? <Navigate to="/dashboard" replace /> : <Signup onSignup={auth.signup} />
          } />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="/" element={
            auth.user
              ? <Navigate to="/dashboard" replace />
              : <Navigate to="/signin" replace />
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute user={auth.user}><Dashboard /></ProtectedRoute>
          } />
          <Route path="/income" element={
            <ProtectedRoute user={auth.user}><Transactions /></ProtectedRoute>
          } />
          <Route path="/budget" element={
            <ProtectedRoute user={auth.user}><Budget /></ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute user={auth.user}><Reports /></ProtectedRoute>
          } />
          <Route path="/goals" element={
            <ProtectedRoute user={auth.user}><Goals /></ProtectedRoute>
          } />
        </Routes>
      </div>
    </>
  );
}

function App() {
  const auth = useAuth();

  return (
    <Router>
      <AppContent auth={auth} />
    </Router>
  );
}

export default App;
