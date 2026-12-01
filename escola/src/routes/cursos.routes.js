import { Router } from "express";
import { CursosRepository } from "../repositories/cursos.repository.js";
import { CursosService } from "../services/cursos.service.js";
import { CursosController } from "../controllers/cursos.controller.js";
import { validarCurso } from "../middlewares/validacao.middleware.js";

const repository = new CursosRepository();
const service = new CursosService(repository);
const controller = new CursosController(service);

const router = Router();

router.get("/", controller.listarCursos.bind(controller));

router.get("/:id", controller.buscarCursoPorId.bind(controller));

router.post("/", validarCurso, controller.criarCurso.bind(controller));

router.put("/:id", validarCurso, controller.atualizarCurso.bind(controller));

export { router as cursosRouter };