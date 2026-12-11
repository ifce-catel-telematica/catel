import { prisma } from "@catel/db";

export class PublicacaoService {
  // Admin cria a publicação
  async criarPublicacao(adminUsuarioId: string, dados: { titulo: string, texto: string, urgente: boolean, categoriaId?: string }) {
    const admin = await prisma.administrador.findUnique({ where: { usuarioId: adminUsuarioId } });
    if (!admin) throw new Error("Apenas administradores podem publicar.");

    const publicacao = await prisma.publicacao.create({
      data: {
        titulo: dados.titulo,
        texto: dados.texto,
        urgente: dados.urgente,
        status: "Publicado", // Vamos publicar direto para simplificar o fluxo, mas o diagrama permite Rascunho
        dataHoraPublicacao: new Date(),
        autorId: admin.id,
        categoriaId: dados.categoriaId,
      },
    });
    return publicacao;
  }

  // Aluno vê o feed (com filtros - RN02)
  async listarFeed(alunoUsuarioId: string) {
    const aluno = await prisma.aluno.findUnique({ where: { usuarioId: alunoUsuarioId } });
    let categoriasPermitidas: string[] = [];
    let temPreferencias = false;

    if (aluno) {
      const preferencias = await prisma.preferenciaFeed.findUnique({ where: { alunoId: aluno.id } });
      if (preferencias) {
        categoriasPermitidas = preferencias.categorias;
        temPreferencias = true;
      }
    }

    // Se o aluno NÃO personalizou, mostra tudo (comportamento padrão do UC08)
    // Se personalizou, mostra urgentes (RN02) + as categorias escolhidas
    const where = temPreferencias
      ? {
          status: "Publicado" as const,
          OR: [
            { urgente: true },
            { categoriaId: { in: categoriasPermitidas } },
          ],
        }
      : { status: "Publicado" as const };

    return await prisma.publicacao.findMany({
      where,
      orderBy: [{ urgente: "desc" }, { dataHoraPublicacao: "desc" }],
      include: { categoria: true, autor: { include: { usuario: true } } },
    });
  }

  // Admin aprova a divulgação nas redes sociais (Diagrama de Estados 4)
  async divulgarPublicacao(publicacaoId: string, redeSocial: string, legenda: string) {
    const divulgacao = await prisma.divulgacaoRedeSocial.create({
      data: {
        publicacaoId,
        redeSocial,
        legendaDivulgada: legenda,
        situacao: "AguardandoAprovacao",
      }
    });

    // Simulando o processo de envio imediato para simplificar o teste
    const sucesso = await this.simularEnvioRedeSocial(redeSocial);

    const divulgacaoAtualizada = await prisma.divulgacaoRedeSocial.update({
      where: { id: divulgacao.id },
      data: { situacao: sucesso ? "Enviado" : "Falha" }
    });

    return divulgacaoAtualizada;
  }

  private async simularEnvioRedeSocial(redeSocial: string): Promise<boolean> {
    // Simula o ServiçoRedesSociais.publicar()
    return Math.random() > 0.2; // 80% de chance de sucesso
  }
}
