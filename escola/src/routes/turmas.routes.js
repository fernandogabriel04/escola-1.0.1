import {Router} from "express";
import {TurmasRepositoryPrisma} from "../repository/turmas.repository.prisma.js";
import {TurmasServices} from "../services/turmas.services.js";
import {CursosRepositoryPrisma} from "../repository/cursos.repository.prisma.js";
import {TurmasController} from "../controllers/turmas.controller.js";
import {MatriculasRepositoryPrisma} from "../repository/matriculas.repository.prisma.js";
import {validarTurma} from "../middlewares/validacao.middleware.js";

const repository = new TurmasRepositoryPrisma();
const cursosRepository = new CursosRepositoryPrisma();
const matriculasRepository = new MatriculasRepositoryPrisma();
const service = new TurmasServices(repository, cursosRepository, matriculasRepository);
const controller = new TurmasController(service);

const router = Router();

router.get("/", controller.listarTurmas.bind(controller));

router.get("/:id", controller.buscarTurmaPorId.bind(controller));

router.get("/:id/alunos", controller.listarAlunos.bind(controller));

router.post("/", validarTurma, controller.criarTurma.bind(controller));

router.put("/:id", validarTurma, controller.atualizarTurma.bind(controller));

export { router as turmasRouter };