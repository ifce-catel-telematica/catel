import { createContext, useState, useContext } from "react";
import type { ReactNode } from "react";
import { api } from "../services/api";

interface Usuario {
  id: string;
  nome: string;
  email: string;
  isAdmin: boolean;
  matricula?: string;
}

interface AuthContextData {
  usuario: Usuario | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const user = localStorage.getItem("@catel:usuario");
    return user ? JSON.parse(user) : null;
  });

  async function login(email: string, senha: string) {
    const response = await api.post("/auth/login", { email, senha });
    const { token, usuario } = response.data;

    localStorage.setItem("@catel:token", token);
    localStorage.setItem("@catel:usuario", JSON.stringify(usuario));
    setUsuario(usuario);
  }

  function logout() {
    localStorage.removeItem("@catel:token");
    localStorage.removeItem("@catel:usuario");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
