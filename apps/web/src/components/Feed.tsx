import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Publicacao {
  id: string;
  titulo: string;
  texto: string;
  urgente: boolean;
  dataHoraPublicacao: string;
  categoria?: { nome: string };
  autor: { usuario: { nome: string } };
}

export function Feed() {
  const [publicacoes, setPublicacoes] = useState<Publicacao[]>([]);

  useEffect(() => {
    api.get("/feed").then(res => setPublicacoes(res.data));
  }, []);

  return (
    <div className="space-y-4">
      {publicacoes.map((pub) => (
        <div key={pub.id} className={`p-6 rounded-lg shadow-sm border ${pub.urgente ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-gray-800">{pub.titulo}</h3>
            {pub.urgente && <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">URGENTE</span>}
          </div>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            Publicado por {pub.autor.usuario.nome} em {new Date(pub.dataHoraPublicacao).toLocaleDateString()}
            {pub.categoria && ` • ${pub.categoria.nome}`}
          </p>
          <p className="text-gray-700 whitespace-pre-wrap">{pub.texto}</p>
        </div>
      ))}
    </div>
  );
}
