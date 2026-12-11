import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Certificado {
  id: string;
  codigoHash: string;
  nomeAluno: string;
  nomeEvento: string;
  cargaHoraria: number;
  dataEmissao: string;
  imagemQRCode: string;
}

export function MeusCertificados() {
  const [certificados, setCertificados] = useState<Certificado[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/certificados/meus")
      .then((res) => setCertificados(res.data))
      .catch((err) => console.error("Erro ao carregar certificados", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Carregando certificados...</p>;
  if (certificados.length === 0)
    return <p className="text-gray-500">Você ainda não possui certificados emitidos.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {certificados.map((cert) => (
        <div
          key={cert.id}
          className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex gap-4"
        >
          {cert.imagemQRCode && (
            <img
              src={cert.imagemQRCode}
              alt="QR Code do certificado"
              className="w-24 h-24 border rounded flex-shrink-0"
            />
          )}
          <div className="flex-1">
            <h4 className="font-bold text-gray-800">{cert.nomeEvento}</h4>
            <p className="text-sm text-gray-500 mt-1">
              {cert.cargaHoraria}h • Emitido em{" "}
              {new Date(cert.dataEmissao).toLocaleDateString("pt-BR")}
            </p>
            <p className="text-xs text-gray-400 mt-1 font-mono break-all">
              {cert.codigoHash.substring(0, 16)}...
            </p>
            <a
              href={`/validar/${cert.codigoHash}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 text-sm mt-2 inline-block hover:underline"
            >
              Verificar autenticidade ↗
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
