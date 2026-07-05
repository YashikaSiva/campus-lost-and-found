import { useNavigate } from "react-router-dom";
import { logOut } from "../firebase/auth";
import toast from "react-hot-toast";

export default function AdminNavbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logOut();
    toast.success("Logged out");
    navigate("/admin-login");
  };

  return (
    <nav className="admin-navbar">
      <div className="admin-navbar-brand">
        🛡️ <span>Admin Dashboard</span>
      </div>

      <div className="admin-navbar-links">
        <a href="/" target="_blank" className="admin-nav-link">
          🌐 View Site
        </a>
        <button onClick={handleLogout} className="admin-nav-logout">
          Logout
        </button>
      </div>
    </nav>
  );
}