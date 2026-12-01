import {prisma} from "../config/database.js";

export class TurmasRepositoryPrisma {
    async listarTodos() {
        return await prisma.turma.findMany({orderBy: { id: "asc" }, include: { curso: true }});
    }

    async buscarPorId(id) {
        return await prisma.turma.findUnique({
            where: { id },
        });
    }

    async criar(turma) {
        return await prisma.turma.create({
            data: turma,
        });
    }

    async atualizar(id, dados) {
        return await prisma.turma.update({
            where: { id },
            data: dados,
        });
    }
}