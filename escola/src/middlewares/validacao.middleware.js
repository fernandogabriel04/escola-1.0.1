const NIVEIS = ["BASICO", "INTERMEDIARIO", "AVANCADO"];

export function validarCurso(req, res, next) {
    // Tiramos os campos do corpo. (req.body existe porque há express.json() no server.)
    // No Express 5, req.body fica undefined se o corpo não for JSON; usamos {} para não quebrar.
    const { nome, cargaHoraria, nivel, preco, ativo } = req.body ?? {};
    // Juntamos TODOS os erros numa lista — é melhor UX avisar tudo de uma vez.
    const erros = [];
    // nome: texto de 3 a 80 caracteres (trim p/ não aceitar só espaços).
    if (typeof nome !== "string" || nome.trim().length < 3 || nome.trim().length > 80) {
        erros.push("nome deve ser texto de 3 a 80 caracteres");
    }
    // cargaHoraria: INTEIRO entre 20 e 400.
    if (!Number.isInteger(cargaHoraria) || cargaHoraria < 20 || cargaHoraria > 400) {
        erros.push("cargaHoraria deve ser um inteiro entre 20 e 400");
    }
    // nivel: tem de estar no enum.
    if (!NIVEIS.includes(nivel)) {
        erros.push(`nivel deve ser um de: ${NIVEIS.join(", ")}`);
    }
    // preco: número >= 0 (0 é permitido na ENTRADA; "ativo com preço 0" é REGRA, vem no E5).
    if (typeof preco !== "number" || Number.isNaN(preco) || preco < 0) {
        erros.push("preco deve ser um número maior ou igual a 0");
    }
    // ativo: booleano de verdade (true/false), não a string "true".
    if (typeof ativo !== "boolean") {
        erros.push("ativo deve ser true ou false");
    }
    // Tem erro? Barra aqui com 400 e a lista. O handler nem é chamado.
    if (erros.length > 0) {
        return res.status(400).json({ erros });
    }
    next();
}

export function errosTurma(corpo) {
    const { codigo, semestre, vagas, cursoId } = corpo ?? {};
    const erros = [];
    if (typeof codigo !== "string" || codigo.trim().length < 1) {
        erros.push("codigo deve ser um texto não vazio");
    }
    if (typeof semestre !== "string" || semestre.trim().length < 1) {
        erros.push("semestre deve ser um texto não vazio");
    }
    if (!Number.isInteger(vagas) || vagas < 1) {
        erros.push("vagas deve ser um inteiro maior ou igual a 1");
    }
    if (!Number.isInteger(cursoId) || cursoId < 1) {
        erros.push("cursoId deve ser um inteiro maior ou igual a 1");
    }
    return erros;
}

export function validarTurma(req, res, next) {
    const erros = errosTurma(req.body);
    if (erros.length > 0) {
        return res.status(400).json({ erros });
    }
    next();
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function errosAluno(corpo) {
    const { nome, email, matricula, dataNascimento } = corpo ?? {};
    const erros = [];
    if (typeof nome !== "string" || nome.trim().length < 3 || nome.trim().length > 80) {
        erros.push("nome deve ser texto de 3 a 80 caracteres");
    }
    if (typeof email !== "string" || !EMAIL.test(email)) {
        erros.push("email deve ter um formato válido");
    }
    if (typeof matricula !== "string" || !/^\d{10}$/.test(matricula)) {
        erros.push("matricula deve ter 10 dígitos");
    }
    const nasc = new Date(dataNascimento);
    if (Number.isNaN(nasc.getTime())) {
        erros.push("dataNascimento deve ser uma data válida (AAAA-MM-DD)");
    } else {
        const idade = Math.floor((Date.now() - nasc.getTime()) / (365.25 * 24 * 3600 * 1000));
        if (idade < 15) erros.push("aluno deve ter ao menos 15 anos");
    }
    return erros;
}

export function validarCriacaoAluno(req, res, next) {
    const erros = errosAluno(req.body);
    if (erros.length > 0) {
        return res.status(400).json({ erros });
    }
    next();
}

export function validarCriacaoMatricula(req, res, next) {
    const { alunoId, turmaId, nota } = req.body ?? {};
    const erros = [];
    if (!Number.isInteger(alunoId) || alunoId < 1) {
        erros.push("alunoId deve ser um inteiro válido");
    }
    if (!Number.isInteger(turmaId) || turmaId < 1) {
        erros.push("turmaId deve ser um inteiro válido");
    }
    if (nota !== undefined && (typeof nota !== "number" || nota < 0 || nota > 10)) {
        erros.push("nota, se enviada, deve ser um número entre 0 e 10");
    }
    if (erros.length > 0) {
        return res.status(400).json({ erros });
    }
    next();
}
