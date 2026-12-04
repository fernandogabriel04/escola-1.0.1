import { prisma } from "../config/database.js";

export class CursosRepositoryPrisma {
    async listarTodos() {
        return await prisma.curso.findMany({orderBy: { id: "asc" }});
    }

    async listarComTurmas() {
        return await prisma.curso.findMany({ orderBy: { id: "asc" }, include: { turmas: true } });
    }

    async buscarPorId(id) {
        return await prisma.curso.findUnique({
            where: { id },
        });
    }

    async buscarPorNome(nome) {
        const alvo = nome.trim().toLowerCase();
        const todos = await prisma.curso.findMany();
        return todos.filter(c => c.nome.toLowerCase().includes(alvo));
    }

    async criar(curso) {
        return await prisma.curso.create({
            data: curso,
        });
    }

    async atualizar(id, dados) {
        return await prisma.curso.update({
            where: { id },
            data: dados,
        });
    }

    async remover(id) {
        await prisma.curso.delete({ where: { id } });
        return true;
    }

    async contarTurmas(id) {
        return await prisma.turma.count({ where: { cursoId: id } });
    }
}
