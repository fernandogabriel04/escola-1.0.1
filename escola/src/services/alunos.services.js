import { AppError } from "../utils/AppError.js";

export class AlunosService {
    constructor(repository) {
        this.repository = repository;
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
}
