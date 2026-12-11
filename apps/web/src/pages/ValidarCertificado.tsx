import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";

export function ValidarCertificado() {
  const { codigoHash } = useParams();
  const navigate = useNavigate();
  const [resultado, setResultado] = useState<any>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(!!codigoHash);

  useEffect(() => {
    if (codigoHash) {
      api.get(`/certificados/validar/${codigoHash}`)
        .then(res => setResultado(res.data))
        .catch(err => setErro(err.response?.data?.erro || "Certificado não encontrado."))
        .finally(() => setLoading(false));
    }
  }, [codigoHash]);

  if (loading) return <p className="text-center mt-10">Validando certificado...</p>;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-blue-600 mb-6">Validação de Certificado</h1>
        
        {!codigoHash && (
          <div className="text-left">
            <p className="text-gray-600 mb-4">Insira o código do certificado para verificar sua autenticidade.</p>
            <input 
              type="text" 
              placeholder="Código do certificado"
              className="w-full px-3 py-2 border rounded-lg mb-4"
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(`/validar/${e.currentTarget.value}`);
              }}
            />
          </div>
        )}

        {erro && <p className="text-red-500 font-bold">{erro}</p>}

        {resultado && (
          <div className="bg-green-50 border border-green-200 p-6 rounded-lg text-left">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-green-600 text-2xl">✅</span>
              <h2 className="text-lg font-bold text-green-700">Certificado Autêntico</h2>
            </div>
            <p className="text-sm text-gray-600 mb-1"><strong>Aluno:</strong> {resultado.nomeAluno}</p>
            <p className="text-sm text-gray-600 mb-1"><strong>Evento:</strong> {resultado.nomeEvento}</p>
            <p className="text-sm text-gray-600 mb-1"><strong>Carga Horária:</strong> {resultado.cargaHoraria}h</p>
            <p className="text-sm text-gray-600"><strong>Data de Emissão:</strong> {new Date(resultado.dataEmissao).toLocaleDateString('pt-BR')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
