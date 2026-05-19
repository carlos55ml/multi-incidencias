import { Navigate, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { FormPage } from "./pages/FormPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { SubmissionsPage } from "./pages/SubmissionsPage";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-shell">
        <div className="main">
          <p>Cargando...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-shell-body">
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/form" replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/form" replace /> : <RegisterPage />}
        />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/form" element={<FormPage />} />
          <Route path="/submissions" element={<SubmissionsPage />} />
        </Route>
        <Route
          path="*"
          element={<Navigate to={user ? "/form" : "/login"} replace />}
        />
      </Routes>
      </div>
      <Footer />
    </div>
  );
}
