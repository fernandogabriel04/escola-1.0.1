import { Router } from "express";
import { AlunosRepositoryPrisma } from "../repository/alunos.repository.prisma.js";
import { MatriculasRepositoryPrisma } from "../repository/matriculas.repository.prisma.js";
import { AlunosService } from "../services/alunos.services.js";
import { AlunosController } from "../controllers/alunos.controller.js";
import { validarCriacaoAluno } from "../middlewares/validacao.middleware.js";

const repository = new AlunosRepositoryPrisma();
const service = new AlunosService(repository, new MatriculasRepositoryPrisma());
const controller = new AlunosController(service);

const router = Router();

router.get("/", controller.listarAlunos.bind(controller));
router.get("/:id", controller.buscarAlunoPorId.bind(controller));
router.get("/:id/turmas", controller.listarTurmasDoAluno.bind(controller));
router.post("/", validarCriacaoAluno, controller.criarAluno.bind(controller));

export { router as alunosRouter };
