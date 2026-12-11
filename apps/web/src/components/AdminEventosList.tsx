import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Vinculo {
  situacao: string;
  idGoogleEvento?: string;
  dataHoraUltimaSincronizacao?: string;
}

interface Evento {
  id: string;
  titulo: string;
  cargaHoraria: number;
  local: string;
  vinculo: Vinculo;
}

export function AdminEventosList({ refreshTrigger }: { refreshTrigger: number }) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);

  async function carregar() {
    setLoading(true);
    try {
      const res = await api.get("/admin/eventos");
      setEventos(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [refreshTrigger]);

  async function tentarSincronizar(id: string) {
    try {
      const res = await api.post(`/admin/eventos/${id}/sincronizar`);
      if (res.data.sincronizado) {
        alert("Sincronizado com sucesso!");
      } else {
        alert(`Falha: ${res.data.erro}. O vínculo continua pendente.`);
      }
      carregar();
    } catch (error: any) {
      alert(error.response?.data?.erro || "Erro ao sincronizar.");
    }
  }

  async function remover(id: string) {
    if (!confirm("Remover este evento? Ele será removido também do Google Calendar.")) return;
    try {
      await api.delete(`/admin/eventos/${id}`);
      alert("Evento removido.");
      carregar();
    } catch (error: any) {
      alert(error.response?.data?.erro || "Erro ao remover.");
    }
  }

  if (loading) return <p className="text-gray-500">Carregando eventos...</p>;
  if (eventos.length === 0) return <p className="text-gray-500">Nenhum evento cadastrado.</p>;

  return (
    <div className="space-y-3">
      {eventos.map((ev) => {
        const sincronizado = ev.vinculo?.situacao === "Sincronizado";
        return (
          <div key={ev.id} className="bg-white p-4 rounded-lg border border-gray-200 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-gray-800">{ev.titulo}</h4>
              <p className="text-xs text-gray-500">
                {ev.cargaHoraria}h • {ev.local}
              </p>
              <div className="mt-2">
                {sincronizado ? (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-medium">
                    ✅ Sincronizado ({ev.vinculo.idGoogleEvento?.substring(0, 12)}...)
                  </span>
                ) : (
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-medium">
                    ⏳ {ev.vinculo?.situacao || "Pendente"}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {!sincronizado && (
                <button
                  onClick={() => tentarSincronizar(ev.id)}
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                >
                  Tentar novamente
                </button>
              )}
              <button
                onClick={() => remover(ev.id)}
                className="text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              >
                Remover
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
