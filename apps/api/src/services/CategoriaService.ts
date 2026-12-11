import { prisma } from "@catel/db";

export class CategoriaService {
  async listar() {
    return await prisma.categoria.findMany({ orderBy: { nome: "asc" } });
  }
}
