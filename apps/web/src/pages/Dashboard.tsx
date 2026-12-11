import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { SugestaoForm } from "../components/SugestaoForm";
import { DemandaForm } from "../components/DemandaForm";
import { SolicitacaoList } from "../components/SolicitacaoList";
import { AdminSolicitacaoList } from "../components/AdminSolicitacaoList";
import { Feed } from "../components/Feed";
import { AdminPublicacaoForm } from "../components/AdminPublicacaoForm";
import { MeusCertificados } from "../components/MeusCertificados";
import { PreferenciasFeed } from "../components/PreferenciasFeed";
import { AdminEventosList } from "../components/AdminEventosList";
import { api } from "../services/api";

export function Dashboard() {
  const { usuario, logout } = useAuth();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [tipoSolicitacao, setTipoSolicitacao] = useState<"sugestao" | "demanda">("sugestao");

  // --- Estados do formulário de Evento (Admin) ---
  const [tituloEvento, setTituloEvento] = useState("");
  const [cargaEvento, setCargaEvento] = useState("");
  const [alunoId, setAlunoId] = useState("");
  const [eventoId, setEventoId] = useState("");
  const [refreshEventos, setRefreshEventos] = useState(0);

  async function handleCriarEvento() {
    try {
      const res = await api.post("/admin/eventos", {
        titulo: tituloEvento,
        descricao: "Evento criado via painel",
        dataHoraInicio: new Date(),
        local: "IFCE",
        cargaHoraria: Number(cargaEvento),
      });

      if (res.data.sincronizado) {
        alert("Evento criado e sincronizado com o Google Calendar!");
      } else {
        alert(
          `Evento criado, mas a sincronização falhou: ${res.data.erro || "erro desconhecido"}.\nVocê pode tentar novamente na lista abaixo.`
        );
      }

      setTituloEvento("");
      setCargaEvento("");
      setRefreshEventos((prev) => prev + 1);
    } catch (error: any) {
      alert(error.response?.data?.erro || "Erro ao criar evento.");
    }
  }

  async function handleEmitirCertificado() {
    try {
      await api.post("/admin/certificados", { alunoId, eventoId });
      alert("Certificado emitido com sucesso! O QR Code foi gerado.");
      setAlunoId("");
      setEventoId("");
    } catch (error: any) {
      alert(error.response?.data?.erro || "Erro ao emitir certificado.");
    }
  }

  // ==================== ADMIN ====================
  if (usuario?.isAdmin) {
    return (
      <div className="min-h-screen bg-gray-100 pb-10">
        <header className="bg-purple-700 text-white p-4 flex justify-between items-center shadow-md mb-8">
          <h1 className="text-xl font-bold">Painel do Administrador (CA)</h1>
          <div className="flex items-center gap-4">
            <span>{usuario.nome}</span>
            <button onClick={logout} className="bg-red-500 px-4 py-1 rounded hover:bg-red-600 transition">
              Sair
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Gestão de Conteúdo</h2>
          <AdminPublicacaoForm
            onPublicado={() =>
              alert("Publicação criada! Atualize a página para ver (ou implemente um refresh automático).")
            }
          />

          <h2 className="text-2xl font-bold mb-6 text-gray-800 mt-10">Gestão de Solicitações</h2>
          <AdminSolicitacaoList refreshTrigger={refreshTrigger} />

          <h2 className="text-2xl font-bold mb-6 text-gray-800 mt-10">Gestão de Eventos e Certificados</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-bold text-lg mb-4">Criar Novo Evento</h3>
            <div className="space-y-2 mb-6">
              <input
                type="text"
                placeholder="Título do Evento"
                value={tituloEvento}
                onChange={(e) => setTituloEvento(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-500"
              />
              <input
                type="number"
                placeholder="Carga Horária (horas)"
                value={cargaEvento}
                onChange={(e) => setCargaEvento(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleCriarEvento}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition"
              >
                Criar Evento
              </button>
            </div>

            <h3 className="font-bold text-lg mb-4 border-t pt-4 mt-6">Eventos Cadastrados</h3>
            <AdminEventosList refreshTrigger={refreshEventos} />

            <h3 className="font-bold text-lg mb-4 border-t pt-4 mt-6">Emitir Certificado</h3>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="ID do Aluno (ex: c8e1830d-...)"
                value={alunoId}
                onChange={(e) => setAlunoId(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-500"
              />
              <input
                type="text"
                placeholder="ID do Evento (ex: 9f8b922e-...)"
                value={eventoId}
                onChange={(e) => setEventoId(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleEmitirCertificado}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
              >
                Emitir Certificado
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ==================== ALUNO ====================
  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-md mb-8">
        <h1 className="text-xl font-bold">Área do Aluno</h1>
        <div className="flex items-center gap-4">
          <span>Olá, {usuario?.nome}</span>
          <button onClick={logout} className="bg-red-500 px-4 py-1 rounded hover:bg-red-600 transition">
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Coluna da Esquerda: Formulário (Sugestão OU Demanda) */}
        <div className="md:col-span-1">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setTipoSolicitacao("sugestao")}
              className={`flex-1 px-3 py-2 rounded font-medium transition ${
                tipoSolicitacao === "sugestao"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Sugestão
            </button>
            <button
              onClick={() => setTipoSolicitacao("demanda")}
              className={`flex-1 px-3 py-2 rounded font-medium transition ${
                tipoSolicitacao === "demanda"
                  ? "bg-orange-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Demanda
            </button>
          </div>

          {tipoSolicitacao === "sugestao" ? (
            <SugestaoForm onSugestaoEnviada={() => setRefreshTrigger((prev) => prev + 1)} />
          ) : (
            <DemandaForm onDemandaEnviada={() => setRefreshTrigger((prev) => prev + 1)} />
          )}
        </div>

        {/* Coluna da Direita: Preferências + Feed + Certificados + Solicitações */}
        <div className="md:col-span-2 space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Personalizar Feed</h2>
            <PreferenciasFeed onSalvo={() => window.location.reload()} />
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Mural de Avisos</h2>
            <Feed />
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Meus Certificados</h2>
            <MeusCertificados />
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Minhas Solicitações</h2>
            <SolicitacaoList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </main>
    </div>
  );
}
