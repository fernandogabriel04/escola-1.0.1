import { AppError } from "../utils/AppError.js";

export class CursosService {
    constructor(repository) {
        this.repository = repository;
    }
    async listarTodos() {
        return await this.repository.listarTodos();
    }
    async listarComTurmas() {
        return await this.repository.listarComTurmas();
    }
    async buscarPorId(id) {
        const curso = await this.repository.buscarPorId(id);
        if (!curso) {
            throw new AppError("Curso não encontrado", 404);
        }
        return curso;
    }
    async buscarPorNome(nome) {
        return await this.repository.buscarPorNome(nome);
    }
    async criar(curso) {
        const cursoExistente = await this.repository.buscarPorNome(curso.nome);
        if (cursoExistente.length > 0) {
            throw new AppError("Já existe um curso com esse nome", 409);
        }
        if (curso.ativo && curso.preco === 0) {
            throw new AppError("Curso ativo não pode ter preço zero", 422);
        }
        return await this.repository.criar(curso);
    }
    async atualizar(id, curso) {
        const cursoExistente = await this.repository.buscarPorId(id);
        if (!cursoExistente) {
            throw new AppError("Curso não encontrado", 404);
        }
        if (curso.nome && curso.nome !== cursoExistente.nome) {
            const cursoComMesmoNome = await this.repository.buscarPorNome(curso.nome);
            if (cursoComMesmoNome.length > 0) {
                throw new AppError("Já existe um curso com esse nome", 409);
            }
        }
        if (curso.ativo && curso.preco === 0) {
            throw new AppError("Curso ativo não pode ter preço zero", 422);
        }
        return await this.repository.atualizar(id, curso);
    }
}