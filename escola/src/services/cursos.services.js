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
    async atualizar(id, dados) {
        const curso = await this.repository.buscarPorId(id);
        if (!curso) throw new AppError("Curso não encontrado", 404);
        if (dados.nome && dados.nome.trim().toLowerCase() !== curso.nome.trim().toLowerCase()) {
            const parecidos = await this.repository.buscarPorNome(dados.nome);
            const alvo = dados.nome.trim().toLowerCase();
            if (parecidos.some((c) => c.id !== id && c.nome.trim().toLowerCase() === alvo)) {
                throw new AppError("Já existe um curso com esse nome", 409);
            }
        }
        if (dados.ativo === false && (await this.repository.contarTurmas(id)) > 0) {
            throw new AppError("Não é possível desativar um curso que já tem turmas", 422);
        }
        const ativoFinal = dados.ativo ?? curso.ativo;
        const precoFinal = dados.preco ?? curso.preco;
        if (ativoFinal && precoFinal === 0) {
            throw new AppError("Curso ativo não pode ter preço zero", 422);
        }
        return await this.repository.atualizar(id, dados);
    }

    async remover(id) {
        const curso = await this.repository.buscarPorId(id);
        if (!curso) throw new AppError("Curso não encontrado", 404);
        if ((await this.repository.contarTurmas(id)) > 0) {
            throw new AppError("Não é possível excluir um curso com turmas", 409);
        }
        return await this.repository.remover(id);
    }
}
