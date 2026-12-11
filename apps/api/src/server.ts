import "dotenv/config";
import express from "express";
import cors from "cors";
import { SolicitacaoService } from "./services/SolicitacaoService.js";
import { AuthService } from "./services/AuthService.js";
import { authMiddleware, AuthRequest } from "./middlewares/authMiddleware.js";
import { adminMiddleware } from "./middlewares/adminMiddleware.js";
import { PublicacaoService } from "./services/PublicacaoService.js";
import { CertificadoService } from "./services/CertificadoService.js";
import { PreferenciaService } from "./services/PreferenciaService.js";
import { CategoriaService } from "./services/CategoriaService.js";
import { EventoService } from "./services/EventoService.js";

const app = express();
app.use(cors());
app.use(express.json());

const solicitacaoService = new SolicitacaoService();
const authService = new AuthService();
const publicacaoService = new PublicacaoService();
const certificadoService = new CertificadoService();
const preferenciaService = new PreferenciaService();
const categoriaService = new CategoriaService();
const eventoService = new EventoService();

// --- Rotas de Autenticação ---
app.post("/api/auth/login", async (req, res) => {
  try {
    const resultado = await authService.login(req.body);
    return res.json(resultado);
  } catch (error: any) {
    return res.status(401).json({ erro: error.message });
  }
});

app.post("/api/auth/registrar", async (req, res) => {
  try {
    const resultado = await authService.registrar(req.body);
    return res.status(201).json(resultado);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.post("/api/sugestoes", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const resultado = await solicitacaoService.enviarSugestao({
      usuarioId: req.usuarioId!,   // 👈 renomeado
      titulo: req.body.titulo,
      descricao: req.body.descricao,
      categoriaInicial: req.body.categoriaInicial,
      anonima: req.body.anonima || false,
    });
    return res.status(201).json(resultado);
  } catch (error: any) {
    console.error("Erro ao enviar sugestão:", error);
    return res.status(400).json({ erro: error.message || "Erro interno" });
  }
});

app.post("/api/demandas", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const resultado = await solicitacaoService.registrarDemanda({
      usuarioId: req.usuarioId!,   // 👈 renomeado
      titulo: req.body.titulo,
      descricao: req.body.descricao,
      tipo: req.body.tipo,
      anexos: req.body.anexos,
    });
    return res.status(201).json(resultado);
  } catch (error: any) {
    console.error("Erro ao registrar demanda:", error);
    return res.status(400).json({ erro: error.message || "Erro interno" });
  }
});

app.get("/api/solicitacoes", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const usuarioId = req.usuarioId!;
    const solicitacoes = await solicitacaoService.consultarSolicitacoes(usuarioId);
    return res.json(solicitacoes);
  } catch (error: any) {
    console.error("Erro ao consultar solicitações:", error);
    return res.status(400).json({ erro: error.message || "Erro interno" });
  }
});

app.patch("/api/admin/solicitacoes/:id/status", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const { novoStatus, parecer } = req.body;

    const resultado = await solicitacaoService.alterarStatus(id, novoStatus, parecer);
    return res.json(resultado);
  } catch (error: any) {
    console.error("Erro ao alterar status:", error);
    return res.status(400).json({ erro: error.message || "Erro interno" });
  }
});

app.get("/api/admin/solicitacoes", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const solicitacoes = await solicitacaoService.listarTodasSolicitacoes();
    return res.json(solicitacoes);
  } catch (error: any) {
    console.error("Erro ao listar todas as solicitações:", error);
    return res.status(400).json({ erro: error.message || "Erro interno" });
  }
});

app.get("/api/feed", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const feed = await publicacaoService.listarFeed(req.usuarioId!);
    return res.json(feed);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.post("/api/admin/publicacoes", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const pub = await publicacaoService.criarPublicacao(req.usuarioId!, req.body);
    return res.status(201).json(pub);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.post("/api/admin/publicacoes/:id/divulgar", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string; // <-- cast
    const div = await publicacaoService.divulgarPublicacao(id, req.body.redeSocial, req.body.legenda);
    return res.json(div);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.get("/api/certificados/validar/:codigoHash", async (req, res) => {
  try {
    const codigoHash = req.params.codigoHash as string; // <-- cast
    const resultado = await certificadoService.validarCertificado(codigoHash);
    return res.json(resultado);
  } catch (error: any) {
    return res.status(404).json({ erro: error.message });
  }
});

app.post("/api/admin/eventos", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const resultado = await eventoService.criarEvento(req.body);
    return res.status(201).json(resultado);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.get("/api/admin/eventos", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const eventos = await eventoService.listarEventos();
    return res.json(eventos);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.post("/api/admin/eventos/:id/sincronizar", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const resultado = await eventoService.sincronizar(req.params.id as string);
    return res.json(resultado);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.patch("/api/admin/eventos/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const resultado = await eventoService.editarEvento(req.params.id as string, req.body);
    return res.json(resultado);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.delete("/api/admin/eventos/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const resultado = await eventoService.removerEvento(req.params.id as string);
    return res.json(resultado);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.post("/api/admin/certificados", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const { alunoId, eventoId } = req.body;
    const certificado = await certificadoService.emitirCertificado(req.usuarioId!, alunoId, eventoId);
    return res.status(201).json(certificado);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.get("/api/certificados/meus", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const certificados = await certificadoService.listarCertificadosDoAluno(req.usuarioId!);
    return res.json(certificados);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.put("/api/preferencias", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const pref = await preferenciaService.salvar(req.usuarioId!, req.body.categorias);
    return res.json(pref);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.get("/api/preferencias", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const categorias = await preferenciaService.buscar(req.usuarioId!);
    return res.json(categorias);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

app.get("/api/categorias", async (req, res) => {
  try {
    const categorias = await categoriaService.listar();
    return res.json(categorias);
  } catch (error: any) {
    return res.status(400).json({ erro: error.message });
  }
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
  console.log(`🚀 Servidor CATEL rodando na porta ${PORT}`);
});
