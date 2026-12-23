import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import App from "./App.tsx";
import { AdminPortal } from "./pages/AdminPortal";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

// /admin is a separate entry point with its own sign-in; everything else is the public site.
const isAdminPortal = window.location.pathname.replace(/\/+$/, "") === "/admin";

createRoot(document.getElementById("root")!).render(
  // People who ask their system for less motion get a calmer interface.
  <MotionConfig reducedMotion="user">
    <AuthProvider>
      {isAdminPortal ? <AdminPortal /> : <App />}
    </AuthProvider>
  </MotionConfig>
);
