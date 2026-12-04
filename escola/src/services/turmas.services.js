
import { AppError } from "../utils/AppError.js";

export class TurmasServices {
    constructor(turmasRepository, cursosRepository, matriculasRepository) {
        this.turmasRepository = turmasRepository;
        this.cursosRepository = cursosRepository;
        this.matriculasRepository = matriculasRepository;
    }

    async listarTodos() {
        return await this.turmasRepository.listarTodos();
    }

    async buscarPorId(id) {
        return await this.turmasRepository.buscarPorId(id);
    }

    async criar(turma) {
        const curso = await this.cursosRepository.buscarPorId(turma.cursoId);
        if (!curso) {
            throw new AppError("Curso não encontrado", 404);
        }
        if (!curso.ativo) {
            throw new AppError("Curso inativo, não é possível criar turma", 422);
        }
        const jaExiste = await this.turmasRepository.buscarPorCodigoSemestre(turma.codigo, turma.semestre);
        if (jaExiste) {
            throw new AppError("Turma já existe", 409);
        }
        return await this.turmasRepository.criar(turma);
    }

    async atualizar(id, dados) {
        return await this.turmasRepository.atualizar(id, dados);
    }

    async listarAlunos(turmaId) {
        const turma = await this.turmasRepository.buscarPorId(turmaId);
        if (!turma) throw new AppError("Turma não encontrada", 404);
        const matriculas = await this.matriculasRepository.listarPorTurma(turmaId);
        return matriculas.map((m) => ({
            matriculaId: m.id,
            situacao: m.situacao,
            nota: m.nota,
            aluno: m.aluno,
        }));
    }
}
