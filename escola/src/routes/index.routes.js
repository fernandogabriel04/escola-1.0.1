import {Router} from "express";
import {cursosRouter} from "./cursos.routes.js";
import {turmasRouter} from "./turmas.routes.js";
import {alunosRouter} from "./alunos.routes.js";

const router = Router();
router.use("/cursos", cursosRouter);
router.use("/turmas", turmasRouter);
router.use("/alunos", alunosRouter);

export default router;
