export class MatriculasController {
    constructor(service) {
        this.service = service;
    }

    async criarMatricula(req, res) {
        const nova = await this.service.criar(req.body);
        res.status(201).json(nova);
    }

    async lancarNota(req, res) {
        const id = Number(req.params.id);
        res.json(await this.service.lancarNota(id, req.body ?? {}));
    }
}
