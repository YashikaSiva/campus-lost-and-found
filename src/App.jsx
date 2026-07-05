import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ReportLost from "./pages/ReportLost";
import ReportFound from "./pages/ReportFound";
import Browse from "./pages/Browse";
import ItemDetail from "./pages/ItemDetail";
import MyItems from "./pages/MyItems";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import Navbar from "./components/Navbar";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import "./styles/theme.css";

function AppContent() {
  const location = useLocation();

  const isAdminRoute =
    location.pathname === "/admin-login" ||
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin");

  return (
    <div style={{ minHeight: "100vh", background: isAdminRoute ? "#1a1714" : "var(--bg)" }}>
      {!isAdminRoute && <Navbar />}
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/report-lost" element={<ReportLost />} />
        <Route path="/report-found" element={<ReportFound />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/item/:id" element={<ItemDetail />} />
        <Route path="/my-items" element={<MyItems />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;