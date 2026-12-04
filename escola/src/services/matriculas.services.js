import { AppError } from "../utils/AppError.js";

const SITUACOES = ["CURSANDO", "APROVADO", "REPROVADO", "TRANCADO"];

export class MatriculasService {
    constructor(matriculasRepository, alunosRepository, turmasRepository) {
        this.repository = matriculasRepository;
        this.alunosRepository = alunosRepository;
        this.turmasRepository = turmasRepository;
    }

    async criar(dados) {
        const aluno = await this.alunosRepository.buscarPorId(dados.alunoId);
        if (!aluno) throw new AppError("Aluno não encontrado", 404);
        const turma = await this.turmasRepository.buscarPorId(dados.turmaId);
        if (!turma) throw new AppError("Turma não encontrada", 404);
        if (!turma.curso.ativo) {
            throw new AppError("Não é possível matricular em turma de curso inativo", 422);
        }
        if (await this.repository.buscarPorAlunoTurma(dados.alunoId, dados.turmaId)) {
            throw new AppError("Aluno já matriculado nesta turma", 409);
        }
        const ativas = await this.repository.contarAtivasNaTurma(dados.turmaId);
        if (ativas >= turma.vagas) throw new AppError("Turma sem vagas disponíveis", 422);
        return this.repository.criar({
            alunoId: dados.alunoId,
            turmaId: dados.turmaId,
            nota: dados.nota ?? null,
        });
    }

    async lancarNota(id, { nota, situacao }) {
        if (situacao !== undefined && !SITUACOES.includes(situacao)) {
            throw new AppError(`situacao deve ser uma de: ${SITUACOES.join(", ")}`, 400);
        }
        if (nota !== undefined && nota !== null && (typeof nota !== "number" || nota < 0 || nota > 10)) {
            throw new AppError("nota deve ser um número entre 0 e 10", 400);
        }
        const m = await this.repository.buscarPorId(id);
        if (!m) throw new AppError("Matrícula não encontrada", 404);
        if (m.situacao === "TRANCADO") {
            throw new AppError("Não é possível lançar nota em matrícula trancada", 422);
        }
        const novaSituacao = situacao ?? m.situacao;
        const notaFinal = nota ?? m.nota;
        if (novaSituacao === "APROVADO" && (notaFinal ?? 0) < 6) {
            throw new AppError("Aprovação exige nota maior ou igual a 6", 422);
        }
        return this.repository.atualizar(id, { nota: notaFinal, situacao: novaSituacao });
    }
}
