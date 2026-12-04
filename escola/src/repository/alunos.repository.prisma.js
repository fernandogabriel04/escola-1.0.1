import { prisma } from "../config/database.js";

export class AlunosRepositoryPrisma {
    async listarTodos() {
        return prisma.aluno.findMany({ orderBy: { id: "asc" } });
    }
    async buscarPorId(id) {
        return prisma.aluno.findUnique({ where: { id } });
    }
    async buscarPorEmail(email) {
        return prisma.aluno.findUnique({ where: { email } });
    }
    async buscarPorMatricula(matricula) {
        return prisma.aluno.findUnique({ where: { matricula } });
    }
    async criar({ nome, email, matricula, dataNascimento }) {
        return prisma.aluno.create({
            data: { nome, email, matricula, dataNascimento: new Date(dataNascimento) },
        });
    }
}
