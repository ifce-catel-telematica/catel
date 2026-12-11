import { prisma } from "@catel/db";
import { GoogleCalendarMockService } from "./GoogleCalendarMockService.js";

const googleCalendar = new GoogleCalendarMockService();

export class EventoService {
  // UC: Criar evento e sincronizar (Diagrama de Sequência 7)
  async criarEvento(dados: {
    titulo: string;
    tipo?: string;
    descricao: string;
    dataHoraInicio: Date;
    dataHoraFim?: Date;
    local: string;
    cargaHoraria: number;
  }) {
    // 1. Cria o Evento + Vínculo com status Pendente (transação)
    const evento = await prisma.$transaction(async (tx) => {
      const novoEvento = await tx.evento.create({
        data: {
          titulo: dados.titulo,
          tipo: dados.tipo ?? "Geral",
          descricao: dados.descricao,
          dataHoraInicio: dados.dataHoraInicio,
          dataHoraFim: dados.dataHoraFim,
          local: dados.local,
          cargaHoraria: dados.cargaHoraria,
        },
      });

      await tx.vinculoSincronizacao.create({
        data: {
          eventoId: novoEvento.id,
          situacao: "PendenteDeSincronizacao",
        },
      });

      return novoEvento;
    });

    // 2. Tenta sincronizar imediatamente (Diagrama de Estados 3)
    return await this.sincronizar(evento.id);
  }

  // Sincronizar (chamado no criar e no retry manual)
  async sincronizar(eventoId: string) {
    const evento = await prisma.evento.findUnique({
      where: { id: eventoId },
      include: { vinculo: true },
    });
    if (!evento) throw new Error("Evento não encontrado.");

    try {
      const resultado = await googleCalendar.sincronizar(evento);

      // Sucesso: atualiza para Sincronizado
      const vinculoAtualizado = await prisma.vinculoSincronizacao.update({
        where: { eventoId },
        data: {
          situacao: "Sincronizado",
          idGoogleEvento: resultado.id,
          dataHoraUltimaSincronizacao: new Date(),
        },
      });

      return { evento, vinculo: vinculoAtualizado, sincronizado: true };
    } catch (error: any) {
      // Falha: mantém Pendente de sincronização
      const vinculo = await prisma.vinculoSincronizacao.findUnique({ where: { eventoId } });
      return {
        evento,
        vinculo,
        sincronizado: false,
        erro: error.message,
      };
    }
  }

  // Editar evento → volta para Pendente e tenta re-sincronizar
  async editarEvento(eventoId: string, dados: { titulo?: string; local?: string; dataHoraInicio?: Date }) {
    await prisma.$transaction(async (tx) => {
      await tx.evento.update({
        where: { id: eventoId },
        data: dados,
      });
      await tx.vinculoSincronizacao.update({
        where: { eventoId },
        data: { situacao: "PendenteDeSincronizacao" },
      });
    });

    return await this.sincronizar(eventoId);
  }

  // Remover evento (Diagrama de Estados 3: Evento.remover())
  async removerEvento(eventoId: string) {
    const vinculo = await prisma.vinculoSincronizacao.findUnique({
      where: { eventoId },
    });

    // Se estava sincronizado, remove do Google primeiro
    if (vinculo?.idGoogleEvento) {
      try {
        await googleCalendar.removerEvento(vinculo.idGoogleEvento);
      } catch (error: any) {
        // Falha na remoção do Google não impede a remoção local,
        // mas informamos no retorno
        console.warn("Falha ao remover do Google:", error.message);
      }
    }

    // Remove o evento (cascade no vínculo via transação)
    await prisma.$transaction([
      prisma.vinculoSincronizacao.delete({ where: { eventoId } }),
      prisma.evento.delete({ where: { id: eventoId } }),
    ]);

    return { mensagem: "Evento removido com sucesso." };
  }

  // Listar eventos com status de sincronização
  async listarEventos() {
    return await prisma.evento.findMany({
      include: { vinculo: true },
      orderBy: { dataHoraInicio: "desc" },
    });
  }
}
