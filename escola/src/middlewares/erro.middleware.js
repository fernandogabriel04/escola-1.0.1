import { AppError } from "../utils/AppError.js";

export function tratarErros(err, req, res, next) {
    const status = err instanceof AppError ? err.statusCode : 500;
    const mensagem = err instanceof AppError ? err.message : "Erro interno do servidor";
    if (!(err instanceof AppError)) console.error(err);
    if (req.originalUrl.startsWith("/api")) {
        return res.status(status).json({ erro: mensagem }); // API → JSON
    }
    res.status(status).render("erros/erro", { status, mensagem }); // telas → página
}
