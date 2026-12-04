import {prisma} from "../config/database.js";

export class TurmasRepositoryPrisma {
    async listarTodos() {
        return await prisma.turma.findMany({orderBy: { id: "asc" }, include: { curso: true }});
    }

    async buscarPorId(id) {
        return await prisma.turma.findUnique({
            where: { id },
            include: { curso: true },
        });
    }

    async buscarPorCodigoSemestre(codigo, semestre) {
        return await prisma.turma.findUnique({
            where: { codigo_semestre: { codigo, semestre } },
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

    async remover(id) {
        await prisma.turma.delete({ where: { id } });
        return true;
    }
}
