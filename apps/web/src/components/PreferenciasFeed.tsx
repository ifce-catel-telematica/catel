import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Categoria {
  id: string;
  nome: string;
}

export function PreferenciasFeed({ onSalvo }: { onSalvo: () => void }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    Promise.all([api.get("/categorias"), api.get("/preferencias")])
      .then(([cats, prefs]) => {
        setCategorias(cats.data);
        setSelecionadas(prefs.data);
      })
      .finally(() => setLoading(false));
  }, []);

  function toggle(id: string) {
    setSelecionadas((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  }

  async function salvar() {
    if (selecionadas.length === 0) {
      setMensagem("Selecione ao menos um assunto para o seu feed.");
      return;
    }
    try {
      await api.put("/preferencias", { categorias: selecionadas });
      setMensagem("Preferências salvas com sucesso!");
      onSalvo();
    } catch (error: any) {
      setMensagem(error.response?.data?.erro || "Erro ao salvar preferências.");
    }
  }

  if (loading) return <p className="text-gray-500">Carregando preferências...</p>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="font-bold text-lg mb-2">Personalizar Meu Feed (UC08)</h3>
      <p className="text-sm text-gray-500 mb-4">
        Selecione os assuntos que você quer ver. Avisos <strong>urgentes</strong> aparecem sempre no topo (RN02).
      </p>
      <div className="space-y-2 mb-4">
        {categorias.map((cat) => (
          <label key={cat.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selecionadas.includes(cat.id)}
              onChange={() => toggle(cat.id)}
              className="rounded text-blue-600"
            />
            {cat.nome}
          </label>
        ))}
      </div>
      {mensagem && <p className="text-sm text-blue-600 mb-2">{mensagem}</p>}
      <button
        onClick={salvar}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
      >
        Salvar Preferências
      </button>
    </div>
  );
}
