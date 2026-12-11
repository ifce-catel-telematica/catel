import { useState } from "react";
import { api } from "../services/api";

interface Props {
  onSugestaoEnviada: () => void;
}

export function SugestaoForm({ onSugestaoEnviada }: Props) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoriaInicial, setCategoriaInicial] = useState("Infraestrutura");
  const [anonima, setAnonima] = useState(false);
  const [erro, setErro] = useState("");
  const [protocoloGerado, setProtocoloGerado] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setProtocoloGerado("");

    try {
      const response = await api.post("/sugestoes", {
        titulo,
        descricao,
        categoriaInicial,
        anonima,
      });

      setProtocoloGerado(response.data.protocolo);
      
      // Limpa o formulário
      setTitulo("");
      setDescricao("");
      setAnonima(false);
      
      // Atualiza a lista no componente pai
      onSugestaoEnviada();

    } catch (error: any) {
      setErro(error.response?.data?.erro || "Erro ao enviar sugestão.");
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="font-bold text-lg mb-4">Nova Sugestão</h3>
      
      {protocoloGerado && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">
          Sucesso! Seu protocolo é: <strong>{protocoloGerado}</strong>
        </div>
      )}

      {erro && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
          {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
          <input
            type="text"
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrição (mín. 15 caracteres)</label>
          <textarea
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            rows={4}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Categoria Inicial</label>
          <select
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            value={categoriaInicial}
            onChange={(e) => setCategoriaInicial(e.target.value)}
          >
            <option value="Infraestrutura">Infraestrutura</option>
            <option value="Acadêmico">Acadêmico</option>
            <option value="Eventos">Eventos</option>
            <option value="Outros">Outros</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="anonima"
            checked={anonima}
            onChange={(e) => setAnonima(e.target.checked)}
            className="rounded text-blue-600"
          />
          <label htmlFor="anonima" className="text-sm text-gray-700">
            Enviar anonimamente (RN05)
          </label>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition">
          Enviar Sugestão
        </button>
      </form>
    </div>
  );
}
