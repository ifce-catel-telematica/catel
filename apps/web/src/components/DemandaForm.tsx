import { useState } from "react";
import { api } from "../services/api";

interface Props {
  onDemandaEnviada: () => void;
}

export function DemandaForm({ onDemandaEnviada }: Props) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tipo, setTipo] = useState("Infraestrutura de Labs");
  const [erro, setErro] = useState("");
  const [protocoloGerado, setProtocoloGerado] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setProtocoloGerado("");

    try {
      const response = await api.post("/demandas", { titulo, descricao, tipo });
      setProtocoloGerado(response.data.protocolo);
      setTitulo("");
      setDescricao("");
      onDemandaEnviada();
    } catch (error: any) {
      setErro(error.response?.data?.erro || "Erro ao registrar demanda.");
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="font-bold text-lg mb-4">Nova Demanda</h3>

      {protocoloGerado && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">
          Sucesso! Seu protocolo é: <strong>{protocoloGerado}</strong>
        </div>
      )}

      {erro && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{erro}</div>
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Demanda</label>
          <select
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="Infraestrutura de Labs">Infraestrutura de Labs</option>
            <option value="Conflito de Quadro de Horários">Conflito de Quadro de Horários</option>
            <option value="Materiais/Equipamentos">Materiais/Equipamentos</option>
            <option value="Reivindicação Acadêmica">Reivindicação Acadêmica</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-orange-600 text-white font-bold py-2 rounded-lg hover:bg-orange-700 transition"
        >
          Registrar Demanda
        </button>
      </form>
    </div>
  );
}
