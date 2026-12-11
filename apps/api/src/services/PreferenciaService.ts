import { prisma } from "@catel/db";

export class PreferenciaService {
  async salvar(usuarioId: string, categorias: string[]) {
    const aluno = await prisma.aluno.findUnique({ where: { usuarioId } });
    if (!aluno) throw new Error("Aluno não encontrado.");

    return await prisma.preferenciaFeed.upsert({
      where: { alunoId: aluno.id },
      update: { categorias, dataAtualizacao: new Date() },
      create: { alunoId: aluno.id, categorias },
    });
  }

  async buscar(usuarioId: string) {
    const aluno = await prisma.aluno.findUnique({ where: { usuarioId } });
    if (!aluno) throw new Error("Aluno não encontrado.");
    const pref = await prisma.preferenciaFeed.findUnique({ where: { alunoId: aluno.id } });
    return pref?.categorias || [];
  }
}
