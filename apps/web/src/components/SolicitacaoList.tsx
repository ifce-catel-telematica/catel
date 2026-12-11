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
}

export function SolicitacaoList({ refreshTrigger }: { refreshTrigger: number }) {
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSolicitacoes() {
      try {
        setLoading(true);
        const response = await api.get("/solicitacoes");
        setSolicitacoes(response.data);
      } catch (error) {
        console.error("Erro ao buscar solicitações", error);
      } finally {
        setLoading(false);
      }
    }
    fetchSolicitacoes();
  }, [refreshTrigger]); // O trigger recarrega a lista quando uma nova sugestão é enviada

  if (loading) return <p className="text-gray-500">Carregando solicitações...</p>;
  if (solicitacoes.length === 0) return <p className="text-gray-500">Você ainda não enviou nenhuma solicitação.</p>;

  return (
    <div className="space-y-4">
      {solicitacoes.map((sol) => (
        <div key={sol.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-2">
            <div>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                {sol.protocolo}
              </span>
              <h4 className="font-bold text-lg mt-2">{sol.titulo}</h4>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              sol.status === 'Recebida' ? 'bg-yellow-100 text-yellow-800' :
              sol.status === 'EmAnalise' ? 'bg-blue-100 text-blue-800' :
              'bg-green-100 text-green-800'
            }`}>
              {sol.status}
            </span>
          </div>
          
          <p className="text-gray-600 text-sm mb-4">{sol.descricao}</p>
          {sol.anonima && <span className="text-xs text-gray-400 block mb-4">(Enviado anonimamente)</span>}

          <div className="border-t pt-3 mt-3">
            <h5 className="text-xs font-bold text-gray-500 uppercase mb-2">Histórico</h5>
            <ul className="space-y-2">
              {sol.historico.map((hist) => (
                <li key={hist.id} className="text-sm text-gray-600 flex flex-col">
                  <span className="font-semibold">{hist.statusNovo}</span>
                  <span className="text-xs text-gray-400">{new Date(hist.dataHora).toLocaleString('pt-BR')}</span>
                  {hist.parecer && <span className="text-xs italic">"{hist.parecer}"</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
