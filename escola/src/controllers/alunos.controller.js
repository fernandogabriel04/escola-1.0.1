export class AlunosController {
    constructor(service) {
        this.service = service;
    }

    async listarAlunos(req, res) {
        res.json(await this.service.listarTodos());
    }

    async buscarAlunoPorId(req, res) {
        const id = Number(req.params.id);
        res.json(await this.service.buscarPorId(id));
    }

    async listarTurmasDoAluno(req, res) {
        const id = Number(req.params.id);
        res.json(await this.service.listarTurmas(id));
    }

    async criarAluno(req, res) {
        const novo = await this.service.criar(req.body);
        res.status(201).json(novo);
    }
}
