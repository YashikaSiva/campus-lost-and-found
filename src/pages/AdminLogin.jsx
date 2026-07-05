import { useState } from "react";
import { auth, db } from "../firebase/config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const user = credential.user;

      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (!userDoc.exists()) {
          toast.error("User not found in database");
          return;
     }

// Debug — check exact role value
      const role = userDoc.data().role;
      console.log("Role from Firestore:", JSON.stringify(role));

    if (role.trim() !== "admin") {
       toast.error("Access denied. Admins only.");
       return;
    }

      toast.success("Welcome, Admin 🛡️");
      navigate("/admin");

    } catch (err) {
      console.error(err);
      if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        toast.error("Invalid email or password");
      } else {
        toast.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-header">
          <div className="admin-shield">🛡️</div>
          <h2>Admin Portal</h2>
          <p>Restricted access — authorized personnel only</p>
        </div>

        <form onSubmit={handleAdminLogin} className="auth-form">
          <div className="form-group">
            <label>Admin Email</label>
            <input
              type="email"
              placeholder="Admin E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-admin-login" disabled={loading}>
            {loading ? "Verifying..." : "🔐 Access Dashboard"}
          </button>
        </form>

        {/* Interconnection links */}
        <div className="admin-login-links">
          <p className="admin-login-note">
            Not an admin?{" "}
            <a href="/login">Return to regular login →</a>
          </p>
          <p className="admin-login-note">
            Want to browse the board?{" "}
            <a href="/">Go to Campus Lost & Found →</a>
          </p>
        </div>

      </div>
    </div>
  );
}