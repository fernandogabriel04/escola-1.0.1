import { Router } from "express";
import { MatriculasRepositoryPrisma } from "../repository/matriculas.repository.prisma.js";
import { AlunosRepositoryPrisma } from "../repository/alunos.repository.prisma.js";
import { TurmasRepositoryPrisma } from "../repository/turmas.repository.prisma.js";
import { MatriculasService } from "../services/matriculas.services.js";
import { MatriculasController } from "../controllers/matriculas.controller.js";
import { validarCriacaoMatricula } from "../middlewares/validacao.middleware.js";

const repository = new MatriculasRepositoryPrisma();
const alunosRepository = new AlunosRepositoryPrisma();
const turmasRepository = new TurmasRepositoryPrisma();
const service = new MatriculasService(repository, alunosRepository, turmasRepository);
const controller = new MatriculasController(service);

const router = Router();

router.post("/", validarCriacaoMatricula, controller.criarMatricula.bind(controller));
router.patch("/:id/nota", controller.lancarNota.bind(controller));

export { router as matriculasRouter };
