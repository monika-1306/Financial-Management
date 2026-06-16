import { Link } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute(
      'data-theme',
      current === 'dark' ? 'light' : 'dark'
    );
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary mb-4">
      <div className="container">
        <Link className="navbar-brand mx-auto" style={{ fontWeight: 700, fontSize: "2rem", letterSpacing: "0.03em", textAlign: "center", width: "100%" }} to="/">
          Vaultly
        </Link>
        <div>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/dashboard">Dashboard</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/income">Income</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/budget">Budget</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/reports">Reports</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/goals">Goals</Link>
                </li>
              </>
            )}
          </ul>
        </div>
        <div>
          {user ? (
            <button className="btn btn-outline-light btn-sm" onClick={onLogout}>Logout</button>
          ) : (
            <>
              <Link className="btn btn-outline-light btn-sm me-2" to="/signin">Sign In</Link>
              <Link className="btn btn-outline-light btn-sm" to="/signup">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}