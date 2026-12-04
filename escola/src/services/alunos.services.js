import { AppError } from "../utils/AppError.js";

export class AlunosService {
    constructor(repository, matriculasRepository) {
        this.repository = repository;
        this.matriculasRepository = matriculasRepository;
    }
    async listarTodos() {
        return this.repository.listarTodos();
    }
    async buscarPorId(id) {
        const aluno = await this.repository.buscarPorId(id);
        if (!aluno) throw new AppError("Aluno não encontrado", 404);
        return aluno;
    }
    async criar(dados) {
        if (await this.repository.buscarPorEmail(dados.email)) {
            throw new AppError("Já existe um aluno com esse e-mail", 409);
        }
        if (await this.repository.buscarPorMatricula(dados.matricula)) {
            throw new AppError("Já existe um aluno com essa matrícula", 409);
        }
        return this.repository.criar(dados);
    }

    async listarTurmas(alunoId) {
        await this.buscarPorId(alunoId);
        const matriculas = await this.matriculasRepository.listarPorAluno(alunoId);
        return matriculas.map((m) => ({
            matriculaId: m.id,
            situacao: m.situacao,
            nota: m.nota,
            turma: m.turma,
        }));
    }

    async atualizar(id, dados) {
        const aluno = await this.buscarPorId(id);
        if (dados.email !== aluno.email) {
            const outro = await this.repository.buscarPorEmail(dados.email);
            if (outro && outro.id !== id) throw new AppError("Já existe um aluno com esse e-mail", 409);
        }
        if (dados.matricula !== aluno.matricula) {
            const outro = await this.repository.buscarPorMatricula(dados.matricula);
            if (outro && outro.id !== id) throw new AppError("Já existe um aluno com essa matrícula", 409);
        }
        return this.repository.atualizar(id, dados);
    }

    async remover(id) {
        await this.buscarPorId(id);
        if ((await this.matriculasRepository.contarPorAluno(id)) > 0) {
            throw new AppError("Não é possível excluir um aluno com matrículas", 409);
        }
        return this.repository.remover(id);
    }
}
