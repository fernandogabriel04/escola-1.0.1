import { prisma } from "../config/database.js";

export class MatriculasRepositoryPrisma {
    async buscarPorId(id) {
        return prisma.matricula.findUnique({ where: { id }, include: { aluno: true, turma: true } });
    }
    async buscarPorAlunoTurma(alunoId, turmaId) {
        return prisma.matricula.findUnique({ where: { alunoId_turmaId: { alunoId, turmaId } } });
    }
    async contarAtivasNaTurma(turmaId) {
        // trancado não ocupa vaga
        return prisma.matricula.count({ where: { turmaId, situacao: { not: "TRANCADO" } } });
    }
    async listarPorTurma(turmaId) {
        return prisma.matricula.findMany({ where: { turmaId }, include: { aluno: true } });
    }
    async criar(dados) {
        return prisma.matricula.create({ data: dados, include: { aluno: true, turma: true } });
    }
    async atualizar(id, dados) {
        return prisma.matricula.update({ where: { id }, data: dados, include: { aluno: true, turma: true } });
    }
    async listarPorAluno(alunoId) {
        return prisma.matricula.findMany({
            where: { alunoId },
            include: { turma: { include: { curso: true } } },
            orderBy: { id: "asc" },
        });
    }
    async contarPorTurma(turmaId) {
        return prisma.matricula.count({ where: { turmaId } });
    }
    async contarPorAluno(alunoId) {
        return prisma.matricula.count({ where: { alunoId } });
    }
}
