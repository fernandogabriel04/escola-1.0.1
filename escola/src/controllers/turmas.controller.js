export class TurmasController {
    constructor(service) {
        this.service = service;
    }

    async listarTurmas(req, res) {
        try {
            const turmas = await this.service.listarTodos();
            res.json(turmas);
        } catch (error) {
            res.status(500).json({ error: "Erro ao listar turmas" });
        }
    }

    async buscarTurmaPorId(req, res) {
        const id = Number(req.params.id);
        try {
            const turma = await this.service.buscarPorId(id);
            if (!turma) {
                return res.status(404).json({ error: "Turma não encontrada" });
            }
            res.json(turma);
        } catch (error) {
            res.status(500).json({ error: "Erro ao buscar turma" });
        }
    }

    async criarTurma(req, res) {
        const turma = req.body;
        try {
            const novaTurma = await this.service.criar(turma);
            res.status(201).json(novaTurma);
        } catch (error) {
            res.status(error.statusCode || 500).json({ error: error.message });
        }
    }

    async atualizarTurma(req, res) {
        const id = Number(req.params.id);
        const dados = req.body;
        try {
            const turmaAtualizada = await this.service.atualizar(id, dados);
            res.json(turmaAtualizada);
        } catch (error) {
            res.status(error.statusCode || 500).json({ error: error.message });
        }
    }

    async listarAlunos(req, res) {
        const id = Number(req.params.id);
        res.json(await this.service.listarAlunos(id));
    }
}
