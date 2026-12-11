import { prisma } from "../src/index.js";
import bcrypt from "bcryptjs";

async function main() {
  const senhaHash = await bcrypt.hash("123456", 10);

  // 1. Cria o Aluno de teste
  const alunoUser = await prisma.usuario.upsert({
    where: { email: "maria@aluno.ifce.edu.br" }, // Atualizei para a Maria para bater com seus testes
    update: {},
    create: {
      nome: "Maria Silva",
      email: "maria@aluno.ifce.edu.br",
      senhaHash,
      isAdmin: false,
      aluno: {
        create: { matricula: "2024002" },
      },
    },
  });
  console.log("✅ Aluno de teste (Maria) pronto:", alunoUser.email);

  // 2. Cria o Administrador de teste (com a relação correta)
  const adminUser = await prisma.usuario.upsert({
    where: { email: "admin@aluno.ifce.edu.br" },
    update: { isAdmin: true },
    create: {
      nome: "Diretoria CA",
      email: "admin@aluno.ifce.edu.br",
      senhaHash,
      isAdmin: true,
      admin: {
        create: { cargo: "Diretor do CA" },
      },
    },
  });
  console.log("✅ Administrador de teste pronto:", adminUser.email);

  // Categorias padrão
  const categoriasPadrao = [
    "Infraestrutura",
    "Acadêmico",
    "Eventos",
    "Estágios",
    "Extensão",
  ];

  for (const nome of categoriasPadrao) {
    await prisma.categoria.upsert({
      where: { nome },
      update: {},
      create: { nome },
    });
  }
  console.log("✅ Categorias criadas:", categoriasPadrao);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
