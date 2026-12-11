import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { ValidarCertificado } from "./pages/ValidarCertificado";

function AppContent() {
  const { usuario } = useAuth();
  return (
    <Routes>
      <Route path="/validar/:codigoHash" element={<ValidarCertificado />} />
      <Route path="/validar" element={<ValidarCertificado />} />
      <Route path="*" element={usuario ? <Dashboard /> : <Login />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
