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

const cursosRepo = new CursosRepositoryPrisma();
const alunosRepo = new AlunosRepositoryPrisma();
const turmasRepo = new TurmasRepositoryPrisma();
const matriculasRepo = new MatriculasRepositoryPrisma();
const cursosService = new CursosService(cursosRepo);
const alunosService = new AlunosService(alunosRepo);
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

export default router;
