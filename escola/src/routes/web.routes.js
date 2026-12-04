import { Router } from "express";
import { CursosRepositoryPrisma } from "../repository/cursos.repository.prisma.js";
import { AlunosRepositoryPrisma } from "../repository/alunos.repository.prisma.js";
import { TurmasRepositoryPrisma } from "../repository/turmas.repository.prisma.js";
import { MatriculasRepositoryPrisma } from "../repository/matriculas.repository.prisma.js";
import { CursosService } from "../services/cursos.services.js";
import { AlunosService } from "../services/alunos.services.js";
import { TurmasServices } from "../services/turmas.services.js";
import { MatriculasService } from "../services/matriculas.services.js";
import { AppError } from "../utils/AppError.js";
import { errosAluno, errosTurma } from "../middlewares/validacao.middleware.js";

const cursosRepo = new CursosRepositoryPrisma();
const alunosRepo = new AlunosRepositoryPrisma();
const turmasRepo = new TurmasRepositoryPrisma();
const matriculasRepo = new MatriculasRepositoryPrisma();
const cursosService = new CursosService(cursosRepo);
const alunosService = new AlunosService(alunosRepo, matriculasRepo);
const turmasService = new TurmasServices(turmasRepo, cursosRepo, matriculasRepo);
const matriculasService = new MatriculasService(matriculasRepo, alunosRepo, turmasRepo);

const router = Router();

router.get("/", async (req, res, next) => {
    try {
        res.render("cursos/index", { cursos: await cursosService.listarComTurmas() });
    } catch (e) {
        next(e);
    }
});

router.get("/cursos/novo", (req, res) => res.render("cursos/form", { dados: {} }));

router.post("/cursos", async (req, res) => {
    const dados = {
        nome: req.body.nome,
        cargaHoraria: Number(req.body.cargaHoraria),
        nivel: req.body.nivel,
        preco: Number(req.body.preco),
        ativo: req.body.ativo === "true", // checkbox: "true" ou ausente
    };
    try {
        if (!dados.nome || Number.isNaN(dados.cargaHoraria) || Number.isNaN(dados.preco)) {
            throw new AppError("Preencha os campos corretamente", 400);
        }
        await cursosService.criar(dados); // mesmo service da API
        req.flash("sucesso", "Curso criado com sucesso");
        res.redirect("/"); // PRG: redireciona após criar
    } catch (err) {
        const msg = err instanceof AppError ? err.message : "Erro ao criar curso";
        res.render("cursos/form", { dados, flash: { erro: [msg], sucesso: [] } });
    }
});

router.get("/cursos/:id/editar", async (req, res, next) => {
    try {
        res.render("cursos/editar", { dados: await cursosService.buscarPorId(Number(req.params.id)) });
    } catch (e) {
        next(e);
    }
});

router.put("/cursos/:id", async (req, res, next) => {
    const dados = {
        nome: req.body.nome,
        cargaHoraria: Number(req.body.cargaHoraria),
        preco: Number(req.body.preco),
        ativo: req.body.ativo === "true",
    };
    try {
        await cursosService.atualizar(Number(req.params.id), dados);
        req.flash("sucesso", "Curso atualizado");
        res.redirect("/");
    } catch (err) {
        if (err instanceof AppError) {
            req.flash("erro", err.message);
            return res.redirect(`/cursos/${req.params.id}/editar`);
        }
        next(err);
    }
});

router.delete("/cursos/:id", async (req, res, next) => {
    try {
        await cursosService.remover(Number(req.params.id));
        req.flash("sucesso", "Curso excluído");
    } catch (err) {
        if (!(err instanceof AppError)) return next(err);
        req.flash("erro", err.message);
    }
    res.redirect("/");
});

router.get("/matriculas/nova", async (req, res, next) => {
    try {
        res.render("matriculas/form", {
            alunos: await alunosService.listarTodos(),
            turmas: await turmasService.listarTodos(),
        });
    } catch (e) {
        next(e);
    }
});

router.post("/matriculas", async (req, res, next) => {
    const dados = { alunoId: Number(req.body.alunoId), turmaId: Number(req.body.turmaId) };
    try {
        await matriculasService.criar(dados); // todas as regras do N-N
        req.flash("sucesso", "Matrícula realizada!");
        res.redirect("/");
    } catch (err) {
        try {
            const msg = err instanceof AppError ? err.message : "Erro ao matricular";
            res.render("matriculas/form", {
                alunos: await alunosService.listarTodos(),
                turmas: await turmasService.listarTodos(),
                flash: { erro: [msg], sucesso: [] },
            });
        } catch (e) {
            next(e);
        }
    }
});

const SITUACOES = ["CURSANDO", "APROVADO", "REPROVADO", "TRANCADO"];
const msgErro = (err, padrao) => (err instanceof AppError ? err.message : padrao);
const dataISO = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

// ---------- Turmas ----------
const lerTurma = (b = {}) => ({
    codigo: (b.codigo ?? "").trim(),
    semestre: (b.semestre ?? "").trim(),
    vagas: Number(b.vagas),
    cursoId: Number(b.cursoId),
});

async function formTurma(res, { dados, titulo, action, erro }) {
    res.render("turmas/form", {
        dados,
        titulo,
        action,
        cursos: await cursosService.listarTodos(),
        flash: { erro: erro ? [erro] : [], sucesso: [] },
    });
}

router.get("/turmas", async (req, res) => {
    res.render("turmas/index", { turmas: await turmasService.listarTodos() });
});

router.get("/turmas/nova", (req, res) =>
    formTurma(res, { dados: {}, titulo: "Nova turma", action: "/turmas" })
);

router.post("/turmas", async (req, res) => {
    const dados = lerTurma(req.body);
    const erros = errosTurma(dados);
    try {
        if (erros.length) throw new AppError(erros.join("; "), 400);
        await turmasService.criar(dados);
        req.flash("sucesso", "Turma criada com sucesso");
        res.redirect("/turmas");
    } catch (err) {
        await formTurma(res, { dados, titulo: "Nova turma", action: "/turmas", erro: msgErro(err, "Erro ao criar turma") });
    }
});

router.get("/turmas/:id", async (req, res) => {
    const id = Number(req.params.id);
    const turma = await turmasService.buscarPorId(id);
    if (!turma) throw new AppError("Turma não encontrada", 404);
    res.render("turmas/detalhe", { turma, matriculas: await turmasService.listarAlunos(id), situacoes: SITUACOES });
});

router.get("/turmas/:id/editar", async (req, res) => {
    const turma = await turmasService.buscarPorId(Number(req.params.id));
    if (!turma) throw new AppError("Turma não encontrada", 404);
    await formTurma(res, { dados: turma, titulo: "Editar turma", action: `/turmas/${turma.id}?_method=PUT` });
});

router.put("/turmas/:id", async (req, res) => {
    const id = Number(req.params.id);
    const dados = lerTurma(req.body);
    const erros = errosTurma(dados);
    try {
        if (erros.length) throw new AppError(erros.join("; "), 400);
        await turmasService.atualizar(id, dados);
        req.flash("sucesso", "Turma atualizada");
        res.redirect("/turmas");
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        await formTurma(res, { dados: { ...dados, id }, titulo: "Editar turma", action: `/turmas/${id}?_method=PUT`, erro: err.message });
    }
});

router.delete("/turmas/:id", async (req, res) => {
    try {
        await turmasService.remover(Number(req.params.id));
        req.flash("sucesso", "Turma excluída");
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        req.flash("erro", err.message);
    }
    res.redirect("/turmas");
});

// Lançar nota / mudar situação de uma matrícula (atributo da junção)
router.patch("/matriculas/:id/nota", async (req, res) => {
    const turmaId = Number(req.body.turmaId);
    const dados = { situacao: req.body.situacao };
    if (req.body.nota !== undefined && req.body.nota.trim() !== "") dados.nota = Number(req.body.nota);
    try {
        if (dados.nota !== undefined && Number.isNaN(dados.nota)) throw new AppError("nota deve ser um número", 400);
        await matriculasService.lancarNota(Number(req.params.id), dados);
        req.flash("sucesso", "Nota/situação atualizada");
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        req.flash("erro", err.message);
    }
    res.redirect(`/turmas/${turmaId}`);
});

// ---------- Alunos ----------
const lerAluno = (b = {}) => ({
    nome: (b.nome ?? "").trim(),
    email: (b.email ?? "").trim(),
    matricula: (b.matricula ?? "").trim(),
    dataNascimento: b.dataNascimento,
});

const formAluno = (res, { dados, titulo, action, erro }) =>
    res.render("alunos/form", {
        dados: { ...dados, dataNascimento: dataISO(dados.dataNascimento) },
        titulo,
        action,
        flash: { erro: erro ? [erro] : [], sucesso: [] },
    });

router.get("/alunos", async (req, res) => {
    res.render("alunos/index", { alunos: await alunosService.listarTodos() });
});

router.get("/alunos/novo", (req, res) => formAluno(res, { dados: {}, titulo: "Novo aluno", action: "/alunos" }));

router.post("/alunos", async (req, res) => {
    const dados = lerAluno(req.body);
    const erros = errosAluno(dados);
    try {
        if (erros.length) throw new AppError(erros.join("; "), 400);
        await alunosService.criar(dados);
        req.flash("sucesso", "Aluno criado com sucesso");
        res.redirect("/alunos");
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        formAluno(res, { dados, titulo: "Novo aluno", action: "/alunos", erro: err.message });
    }
});

router.get("/alunos/:id", async (req, res) => {
    const id = Number(req.params.id);
    res.render("alunos/detalhe", { aluno: await alunosService.buscarPorId(id), matriculas: await alunosService.listarTurmas(id), dataISO });
});

router.get("/alunos/:id/editar", async (req, res) => {
    const aluno = await alunosService.buscarPorId(Number(req.params.id));
    formAluno(res, { dados: aluno, titulo: "Editar aluno", action: `/alunos/${aluno.id}?_method=PUT` });
});

router.put("/alunos/:id", async (req, res) => {
    const id = Number(req.params.id);
    const dados = lerAluno(req.body);
    const erros = errosAluno(dados);
    try {
        if (erros.length) throw new AppError(erros.join("; "), 400);
        await alunosService.atualizar(id, dados);
        req.flash("sucesso", "Aluno atualizado");
        res.redirect("/alunos");
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        formAluno(res, { dados: { ...dados, id }, titulo: "Editar aluno", action: `/alunos/${id}?_method=PUT`, erro: err.message });
    }
});

router.delete("/alunos/:id", async (req, res) => {
    try {
        await alunosService.remover(Number(req.params.id));
        req.flash("sucesso", "Aluno excluído");
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        req.flash("erro", err.message);
    }
    res.redirect("/alunos");
});

export default router;
