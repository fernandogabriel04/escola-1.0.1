import express from "express";
import router from "./src/routes/index.routes.js";
import { tratarErros } from "./src/middlewares/erro.middleware.js";

const app = express();

app.use(express.json());
app.use(router);
app.use(tratarErros);

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
