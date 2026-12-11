import { prisma } from "@catel/db";
import crypto from "crypto";
import QRCode from "qrcode";

export class CertificadoService {
  // UC12: Emitir Certificado (Admin)
  async emitirCertificado(usuarioIdAdmin: string, alunoId: string, eventoId: string) {
    // 1. Valida se o admin existe (regra de segurança)
    const admin = await prisma.administrador.findUnique({ where: { usuarioId: usuarioIdAdmin } });
    if (!admin) throw new Error("Apenas administradores podem emitir certificados.");

    // 2. Valida se o aluno e o evento existem
    const aluno = await prisma.aluno.findUnique({ where: { id: alunoId }, include: { usuario: true } });
    if (!aluno) throw new Error("Aluno não encontrado.");

    const evento = await prisma.evento.findUnique({ where: { id: eventoId } });
    if (!evento) throw new Error("Evento não encontrado.");

    // 3. RN13: Validar Unicidade (não pode emitir 2 certificados para o mesmo aluno no mesmo evento)
    const certificadoExistente = await prisma.certificado.findFirst({
      where: { alunoId, eventoId }
    });
    if (certificadoExistente) {
      throw new Error("Este aluno já possui um certificado para este evento.");
    }

    // 4. Gerar código hash único
    const codigoHash = crypto.randomBytes(16).toString("hex");

    // 5. Gerar QR Code (apontando para a rota de validação no frontend)
    // Em produção, troque localhost:5173 pelo domínio real
    const urlValidacao = `http://localhost:5173/validar/${codigoHash}`;
    const qrCodeBase64 = await QRCode.toDataURL(urlValidacao);

    // 6. Salvar no banco
    const certificado = await prisma.certificado.create({
      data: {
        codigoHash,
        alunoId,
        eventoId,
        nomeAluno: aluno.usuario.nome,
        nomeEvento: evento.titulo,
        cargaHoraria: evento.cargaHoraria || 0,
        dataEmissao: new Date(),
        imagemQRCode: qrCodeBase64, // Salvando a imagem em base64
      }
    });

    return certificado;
  }

  // UC13: Validar Certificado (Público - Sem Login)
  async validarCertificado(codigoHash: string) {
    const certificado = await prisma.certificado.findUnique({
      where: { codigoHash },
      include: { evento: true, aluno: { include: { usuario: true } } }
    });

    if (!certificado) {
      throw new Error("Certificado não localizado. Verifique o código e tente novamente.");
    }

    return {
      situacao: "Autêntico",
      nomeAluno: certificado.nomeAluno,
      nomeEvento: certificado.nomeEvento,
      cargaHoraria: certificado.cargaHoraria,
      dataEmissao: certificado.dataEmissao,
    };
  }

    async listarCertificadosDoAluno(usuarioId: string) {
        const aluno = await prisma.aluno.findUnique({ where: { usuarioId } });
        if (!aluno) throw new Error("Perfil de aluno não encontrado.");

        return await prisma.certificado.findMany({
            where: { alunoId: aluno.id },
            include: { evento: true },
            orderBy: { dataEmissao: "desc" },
        });
    }
}
