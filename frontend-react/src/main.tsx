import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AdminPortal } from "./components/AdminPortal";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

// /admin is a separate entry point with its own sign-in; everything else is the public site.
const isAdminPortal = window.location.pathname.replace(/\/+$/, "") === "/admin";

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    {isAdminPortal ? <AdminPortal /> : <App />}
  </AuthProvider>
);
