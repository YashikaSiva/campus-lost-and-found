import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logOut } from "../firebase/auth";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Never show regular navbar on admin routes
  if (location.pathname.startsWith("/admin")) return null;

  const handleLogout = async () => {
    await logOut();
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        📌 Campus Lost & Found
      </Link>

      <div className="navbar-links">
        <Link to="/browse">Browse Board</Link>

        {user ? (
          <>
            <Link to="/report-lost">Report Lost</Link>
            <Link to="/report-found">Report Found</Link>
            <Link to="/my-items">My Items</Link>
            <span className="navbar-user">👤 {user.displayName}</span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="btn-signup">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}