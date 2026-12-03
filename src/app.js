import express from "express";
import cors from "cors";
import partidasRouter from "./service/PartidaService.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("API del juego de adivinanzas");
});

// Todas las rutas de partidas cuelgan de /partidas
app.use("/partidas", partidasRouter);

// Si el JSON del body viene mal escrito, responder 400 en vez de un error feo
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "El JSON enviado no es válido" });
    }
    res.status(500).json({ error: "Error interno del servidor" });
});

export default app;
