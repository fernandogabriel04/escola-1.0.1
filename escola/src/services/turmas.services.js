
export class TurmasServices {
    constructor(turmasRepository, cursosRepository) {
        this.turmasRepository = turmasRepository;
        this.cursosRepository = cursosRepository;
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
            throw new Error("Curso não encontrado");
        }
        if (!curso.ativo) {
            throw new Error("Curso inativo, não é possível criar turma");
        }
        const jaExiste = await this.turmasRepository.buscarPorCodigoSemestre(turma.codigo, turma.semestre);
        if (jaExiste) {
            throw new Error("Turma já existe");
        }
        return await this.turmasRepository.criar(turma);
    }

    async atualizar(id, dados) {
        return await this.turmasRepository.atualizar(id, dados);
    }
}