import { prisma } from "@catel/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "catel-secret-dev";

interface LoginDTO {
  email: string;
  senha: string;
}

interface RegistroDTO {
  nome: string;
  email: string;
  senha: string;
  matricula: string;
}

export class AuthService {
  async login({ email, senha }: LoginDTO) {
    // 🔑 Incluímos 'admin' para verificar a relação
    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: { aluno: true, admin: true },
    });

    if (!usuario) {
      throw new Error("E-mail ou senha inválidos.");
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new Error("E-mail ou senha inválidos.");
    }

    if (!usuario.email.endsWith("@aluno.ifce.edu.br") && !usuario.admin) {
      throw new Error("Acesso permitido apenas para e-mails institucionais do IFCE.");
    }

    // 🔑 A FONTE DA VERDADE É A RELAÇÃO, NÃO A FLAG
    const isAdmin = usuario.admin !== null;

    const token = jwt.sign(
      { sub: usuario.id, email: usuario.email, isAdmin },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    return {
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        isAdmin,
        matricula: usuario.aluno?.matricula,
      },
    };
  }

  async registrar({ nome, email, senha, matricula }: RegistroDTO) {
    if (!email.endsWith("@aluno.ifce.edu.br")) {
      throw new Error("Acesso permitido apenas para e-mails institucionais do IFCE (@aluno.ifce.edu.br).");
    }

    const usuarioExistente = await prisma.usuario.findUnique({ where: { email } });
    if (usuarioExistente) {
      throw new Error("E-mail já cadastrado.");
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senhaHash,
        isAdmin: false,
        aluno: {
          create: { matricula },
        },
      },
      include: { aluno: true },
    });

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      matricula: usuario.aluno?.matricula,
    };
  }

  // 🛡️ Método centralizado para promover alguém a administrador
  async promoverAAdmin(usuarioId: string, cargo: string) {
    return await prisma.$transaction(async (tx) => {
      // 1. Atualiza a flag no Usuário
      await tx.usuario.update({
        where: { id: usuarioId },
        data: { isAdmin: true },
      });

      // 2. Cria (ou atualiza) o registro na tabela Administrador
      const admin = await tx.administrador.upsert({
        where: { usuarioId },
        update: { cargo },
        create: { usuarioId, cargo },
      });

      return admin;
    });
  }
}
