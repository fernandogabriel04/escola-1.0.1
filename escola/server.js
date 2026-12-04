import express from "express";
import expressLayouts from "express-ejs-layouts";
import session from "express-session";
import methodOverride from "method-override";
import flash from "connect-flash";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import apiRouter from "./src/routes/index.routes.js";
import webRouter from "./src/routes/web.routes.js";
import { AppError } from "./src/utils/AppError.js";
import { tratarErros } from "./src/middlewares/erro.middleware.js";

const __dirname = dirname(fileURLToPath(import.meta.url)); // ESM não tem __dirname pronto
const app = express();

app.set("view engine", "ejs");
app.set("views", join(__dirname, "src/views"));
app.use(expressLayouts);
app.set("layout", "layouts/base");

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // corpo de FORMULÁRIO
app.use(methodOverride("_method")); // lê ?_method=PUT|DELETE e reescreve o método
app.use(session({ secret: "dev", resave: false, saveUninitialized: false }));
app.use(flash());
app.use((req, res, next) => {
    res.locals.flash = { sucesso: req.flash("sucesso"), erro: req.flash("erro") };
    next();
});

app.use("/api", apiRouter); // API JSON agora vive sob /api
app.use("/", webRouter); // páginas (HTML) na raiz

app.use((req, res, next) => next(new AppError("Rota não encontrada", 404)));
app.use(tratarErros);

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Escola de Cursos em http://localhost:${PORT}`);
});
