import { prisma } from "@catel/db";
import crypto from "crypto";

interface EnviarSugestaoDTO {
  usuarioId: string; // Alterado de alunoId para usuarioId
  titulo: string;
  descricao: string;
  categoriaInicial: string;
  anonima: boolean;
}

interface RegistrarDemandaDTO {
  usuarioId: string; // Alterado de alunoId para usuarioId
  titulo: string;
  descricao: string;
  tipo: string;
  anexos?: string[];
}

export class SolicitacaoService {
  async enviarSugestao(dados: EnviarSugestaoDTO) {
    // Validações do Diagrama de Sequência (Exceções E1 e E2)
    if (!dados.titulo || dados.titulo.trim() === "") {
      throw new Error("Informe um título para a sua sugestão."); // E2
    }
    if (!dados.descricao || dados.descricao.length < 15) {
      throw new Error("Por favor, detalhe melhor sua sugestão (mínimo de 15 caracteres)"); // E1
    }

    // 🔑 Busca o Aluno pelo usuarioId (vindo do JWT)
    const aluno = await prisma.aluno.findUnique({
      where: { usuarioId: dados.usuarioId },
    });

    if (!aluno) {
      throw new Error("Perfil de aluno não encontrado para este usuário.");
    }

    // RN03: Gerar protocolo único (SUG-AAAA-XXXXX)
    const ano = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000); // 5 dígitos
    const protocolo = `SUG-${ano}-${random}`;

    // RN05: Tratamento de Anonimato
    // Se for anônima, criamos um hash da referência do aluno para que ele possa consultar depois
    // mas o administrador não veja o nome dele.
    let idReferencia = aluno.id; // Usa o ID real do aluno
    if (dados.anonima) {
      idReferencia = crypto
        .createHash("sha256")
        .update(aluno.id + (process.env.SALT_SECRET || "salt"))
        .digest("hex");
    }

    // Transação para criar Solicitação, Sugestão e HistóricoStatus
    const resultado = await prisma.$transaction(async (tx) => {
      // 1. Criar a Solicitação Base
      const solicitacao = await tx.solicitacao.create({
        data: {
          protocolo,
          titulo: dados.titulo,
          descricao: dados.descricao,
          status: "Recebida",
          anonima: dados.anonima,
          alunoId: dados.anonima ? null : aluno.id, // Oculta o aluno se for anônimo
        },
      });

      // 2. Criar a especialização Sugestão
      await tx.sugestao.create({
        data: {
          solicitacaoId: solicitacao.id,
          categoriaInicial: dados.categoriaInicial,
        },
      });

      // RN12: Registrar no Histórico de Status
      await tx.historicoStatus.create({
        data: {
          solicitacaoId: solicitacao.id,
          statusAnterior: null,
          statusNovo: "Recebida",
          parecer: "Sugestão registrada via portal.",
        },
      });

      return solicitacao;
    });

    // Retorna o protocolo para exibição (como no diagrama)
    return {
      mensagem: "Sugestão enviada com sucesso!",
      protocolo: resultado.protocolo,
      status: resultado.status,
    };
  }

  async registrarDemanda(dados: RegistrarDemandaDTO) {
    if (!dados.titulo || dados.titulo.trim() === "") {
      throw new Error("Informe um título para a demanda.");
    }
    if (!dados.descricao || dados.descricao.length < 15) {
      throw new Error("Por favor, detalhe melhor sua demanda (mínimo de 15 caracteres).");
    }

    // 🔑 Busca o Aluno pelo usuarioId (vindo do JWT)
    const aluno = await prisma.aluno.findUnique({
      where: { usuarioId: dados.usuarioId },
    });

    if (!aluno) {
      throw new Error("Perfil de aluno não encontrado para este usuário.");
    }

    // RN03: Gerar protocolo
    const ano = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    const protocolo = `DEM-${ano}-${random}`;

    const resultado = await prisma.$transaction(async (tx) => {
      const solicitacao = await tx.solicitacao.create({
        data: {
          protocolo,
          titulo: dados.titulo,
          descricao: dados.descricao,
          status: "Recebida",
          anonima: false, // Demanda é sempre identificada (RN03)
          alunoId: aluno.id, // Usa o ID real do aluno
        },
      });

      await tx.demanda.create({
        data: {
          solicitacaoId: solicitacao.id,
          tipo: dados.tipo,
          anexos: dados.anexos || [],
        },
      });

      await tx.historicoStatus.create({
        data: {
          solicitacaoId: solicitacao.id,
          statusAnterior: null,
          statusNovo: "Recebida",
          parecer: "Demanda registrada via portal.",
        },
      });

      return solicitacao;
    });

    return {
      mensagem: "Demanda registrada com sucesso!",
      protocolo: resultado.protocolo,
      status: resultado.status,
    };
  }

  async consultarSolicitacoes(usuarioId: string) {
    // 1. Busca o aluno pelo usuarioId do token
    const aluno = await prisma.aluno.findUnique({
      where: { usuarioId },
    });

    if (!aluno) {
      throw new Error("Perfil de aluno não encontrado.");
    }

    // 2. Busca as solicitações do aluno, incluindo o histórico e os detalhes
    // O diagrama diz: "apenas solicitações do próprio Aluno" (RN08)
    const solicitacoes = await prisma.solicitacao.findMany({
      where: { alunoId: aluno.id },
      include: {
        historico: {
          orderBy: { dataHora: 'desc' }, // Histórico mais recente primeiro
        },
        sugestao: true,
        demanda: true,
      },
      orderBy: { dataHoraRegistro: 'desc' }, // Solicitações mais recentes primeiro
    });

    return solicitacoes;
  }

  async alterarStatus(solicitacaoId: string, novoStatus: string, parecer?: string) {
    // 1. Busca a solicitação atual
    const solicitacao = await prisma.solicitacao.findUnique({
      where: { id: solicitacaoId },
    });

    if (!solicitacao) {
      throw new Error("Solicitação não encontrada.");
    }

    const statusAtual = solicitacao.status;

    // 2. Validação da Máquina de Estados (Diagrama de Estados 1)
    const transicoesPermitidas: Record<string, string[]> = {
      "Recebida": ["EmAnalise"],
      "EmAnalise": ["AnalisadoEEncaminhado"],
      "AnalisadoEEncaminhado": ["AcaoRealizadaPeloCA"],
      "AcaoRealizadaPeloCA": ["Concluido"],
      "Concluido": [], // Estado final, não avança mais
    };

    if (!transicoesPermitidas[statusAtual]?.includes(novoStatus)) {
      throw new Error(`Transição inválida: não é possível ir de '${statusAtual}' para '${novoStatus}'.`);
    }

    // 3. Transação para atualizar o status e registrar no Histórico (RN12)
    const resultado = await prisma.$transaction(async (tx) => {
      const atualizada = await tx.solicitacao.update({
        where: { id: solicitacaoId },
        data: { status: novoStatus as any }, // O 'as any' evita erro de tipagem do Enum no Prisma
      });

      await tx.historicoStatus.create({
        data: {
          solicitacaoId: solicitacaoId,
          statusAnterior: statusAtual as any,
          statusNovo: novoStatus as any,
          parecer: parecer || `Status alterado para ${novoStatus} pelo administrador.`,
        },
      });

      return atualizada;
    });

    return {
      mensagem: `Status atualizado para ${novoStatus} com sucesso!`,
      solicitacao: resultado,
    };
  }

    async listarTodasSolicitacoes() {
    return await prisma.solicitacao.findMany({
      include: {
        historico: {
          orderBy: { dataHora: 'desc' },
        },
        sugestao: true,
        demanda: true,
        aluno: {
          include: {
            usuario: {
              select: { nome: true, email: true } // Para o admin saber quem enviou
            }
          }
        }
      },
      orderBy: { dataHoraRegistro: 'desc' },
    });
  }
}
