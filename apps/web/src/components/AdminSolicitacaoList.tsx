import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Historico {
  id: string;
  statusNovo: string;
  dataHora: string;
  parecer: string;
}

interface Solicitacao {
  id: string;
  protocolo: string;
  titulo: string;
  descricao: string;
  status: string;
  anonima: boolean;
  dataHoraRegistro: string;
  historico: Historico[];
  aluno?: { usuario: { nome: string; email: string } };
}

const PROXIMO_STATUS: Record<string, string> = {
  "Recebida": "EmAnalise",
  "EmAnalise": "AnalisadoEEncaminhado",
  "AnalisadoEEncaminhado": "AcaoRealizadaPeloCA",
  "AcaoRealizadaPeloCA": "Concluido",
};

export function AdminSolicitacaoList({ refreshTrigger }: { refreshTrigger: number }) {
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchSolicitacoes() {
    try {
      setLoading(true);
      const response = await api.get("/admin/solicitacoes");
      setSolicitacoes(response.data);
    } catch (error) {
      console.error("Erro ao buscar solicitações", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSolicitacoes();
  }, [refreshTrigger]);

  async function avancarStatus(id: string, statusAtual: string) {
    const proximo = PROXIMO_STATUS[statusAtual];
    if (!proximo) return;

    const parecer = window.prompt(`Digite o parecer para avançar para "${proximo}":`);
    if (parecer === null) return; // Cancelou

    try {
      await api.patch(`/admin/solicitacoes/${id}/status`, {
        novoStatus: proximo,
        parecer: parecer || `Avançado para ${proximo} pelo administrador.`
      });
      fetchSolicitacoes(); // Recarrega a lista
    } catch (error: any) {
      alert(error.response?.data?.erro || "Erro ao alterar status.");
    }
  }

  if (loading) return <p className="text-gray-500">Carregando todas as solicitações...</p>;
  if (solicitacoes.length === 0) return <p className="text-gray-500">Nenhuma solicitação no sistema.</p>;

  return (
    <div className="space-y-4">
      {solicitacoes.map((sol) => (
        <div key={sol.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-2">
            <div>
              <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                {sol.protocolo}
              </span>
              <h4 className="font-bold text-lg mt-2">{sol.titulo}</h4>
              <p className="text-sm text-gray-500">
                Enviado por: {sol.anonima ? "Anônimo" : (sol.aluno?.usuario.nome || "Desconhecido")}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">
              {sol.status}
            </span>
          </div>
          
          <p className="text-gray-600 text-sm mb-4">{sol.descricao}</p>

          <div className="flex gap-2 mb-4">
            {PROXIMO_STATUS[sol.status] && (
              <button
                onClick={() => avancarStatus(sol.id, sol.status)}
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Avançar para: {PROXIMO_STATUS[sol.status]}
              </button>
            )}
            {sol.status === "Concluido" && (
              <span className="text-green-600 font-bold text-sm">✅ Solicitação Concluída</span>
            )}
          </div>

          <div className="border-t pt-3 mt-3">
            <h5 className="text-xs font-bold text-gray-500 uppercase mb-2">Histórico de Transições</h5>
            <ul className="space-y-2">
              {sol.historico.map((hist) => (
                <li key={hist.id} className="text-sm text-gray-600 border-l-2 border-gray-300 pl-3">
                  <span className="font-semibold text-gray-800">{hist.statusNovo}</span>
                  <span className="text-xs text-gray-400 ml-2">{new Date(hist.dataHora).toLocaleString('pt-BR')}</span>
                  <p className="text-xs italic text-gray-500">"{hist.parecer}"</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
