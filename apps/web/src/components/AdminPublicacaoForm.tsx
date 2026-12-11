import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Categoria {
  id: string;
  nome: string;
}

export function AdminPublicacaoForm({ onPublicado }: { onPublicado: () => void }) {
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [urgente, setUrgente] = useState(false);
  const [categoriaId, setCategoriaId] = useState("");
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    api.get("/categorias").then((res) => setCategorias(res.data));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoriaId) {
      setMensagem("Selecione uma categoria para a publicação.");
      return;
    }
    try {
      await api.post("/admin/publicacoes", { titulo, texto, urgente, categoriaId });
      setMensagem("Publicação criada com sucesso!");
      setTitulo("");
      setTexto("");
      setUrgente(false);
      setCategoriaId("");
      onPublicado();
    } catch (error: any) {
      setMensagem(error.response?.data?.erro || "Erro ao criar publicação.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
      <h3 className="font-bold text-lg mb-4">Nova Publicação</h3>
      {mensagem && <p className="text-sm text-blue-600 mb-4">{mensagem}</p>}

      <div className="space-y-4">
        <input
          type="text"
          placeholder="Título da Publicação"
          className="w-full px-3 py-2 border rounded-lg"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
        />
        <textarea
          placeholder="Conteúdo da publicação..."
          className="w-full px-3 py-2 border rounded-lg"
          rows={4}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          required
        />
        <select
          className="w-full px-3 py-2 border rounded-lg"
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
          required
        >
          <option value="">Selecione uma categoria...</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nome}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="urgente" checked={urgente} onChange={(e) => setUrgente(e.target.checked)} />
          <label htmlFor="urgente" className="text-sm font-bold text-red-600">
            Marcar como URGENTE (Fixa no topo - RN02)
          </label>
        </div>
        <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
          Publicar
        </button>
      </div>
    </form>
  );
}
