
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
        const turma = await this.turmasRepository.buscarPorId(id);
        if (!turma) throw new AppError("Turma não encontrada", 404);
        if (dados.cursoId !== undefined && dados.cursoId !== turma.cursoId) {
            const curso = await this.cursosRepository.buscarPorId(dados.cursoId);
            if (!curso) throw new AppError("Curso não encontrado", 404);
            if (!curso.ativo) throw new AppError("Curso inativo, não é possível usar na turma", 422);
        }
        const codigo = dados.codigo ?? turma.codigo;
        const semestre = dados.semestre ?? turma.semestre;
        const outra = await this.turmasRepository.buscarPorCodigoSemestre(codigo, semestre);
        if (outra && outra.id !== id) throw new AppError("Turma já existe", 409);
        if (dados.vagas !== undefined) {
            const ativas = await this.matriculasRepository.contarAtivasNaTurma(id);
            if (dados.vagas < ativas) {
                throw new AppError(`A turma já tem ${ativas} matrícula(s) ativa(s); vagas não pode ser menor`, 422);
            }
        }
        return await this.turmasRepository.atualizar(id, dados);
    }

    async remover(id) {
        const turma = await this.turmasRepository.buscarPorId(id);
        if (!turma) throw new AppError("Turma não encontrada", 404);
        if ((await this.matriculasRepository.contarPorTurma(id)) > 0) {
            throw new AppError("Não é possível excluir uma turma com matrículas", 409);
        }
        return await this.turmasRepository.remover(id);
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
