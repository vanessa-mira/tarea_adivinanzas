// Servicios de partidas del juego de adivinanzas
import { Router } from "express";

const partidasRouter = Router();

// "Base de datos" en memoria
const partidas = [
    {
        id: 1,
        jugador: "Carlos",
        numeroSecreto: 7,
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    },
    {
        id: 2,
        jugador: "Ana",
        numeroSecreto: 3,
        intentos: 2,
        estado: "FINALIZADA",
        ganado: true
    }
];

// Contador para generar IDs únicos (nunca se repiten)
let siguienteId = 3;

// Número entero aleatorio entre 1 y 10 (ambos incluidos)
const generarNumeroSecreto = () => Math.floor(Math.random() * 10) + 1;

// ---------------------------------------------------------
// 1. POST /partidas -> registrar una nueva partida
// body: { "jugador": "Emilio" }
// ---------------------------------------------------------
partidasRouter.post("/", (req, res) => {
    const { jugador } = req.body ?? {};

    if (jugador === undefined) {
        return res.status(400).json({ error: "El jugador es requerido" });
    }
    if (typeof jugador !== "string" || jugador.trim().length === 0) {
        return res.status(400).json({ error: "El jugador debe ser un texto no vacío" });
    }

    const nuevaPartida = {
        id: siguienteId++,
        jugador: jugador.trim(),
        numeroSecreto: generarNumeroSecreto(),
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    };
    partidas.push(nuevaPartida);

    res.status(201).json(nuevaPartida);
});

// ---------------------------------------------------------
// 2. GET /partidas -> consultar todas las partidas
// ---------------------------------------------------------
partidasRouter.get("/", (req, res) => {
    res.status(200).json(partidas);
});

// ---------------------------------------------------------
// 3. POST /partidas/:id/adivinar -> adivinar el número
// body: { "numero": 5 }
// ---------------------------------------------------------
partidasRouter.post("/:id/adivinar", (req, res) => {
    // Validar el id de la URL
    if (!/^\d+$/.test(req.params.id)) {
        return res.status(400).json({ error: "El id debe ser un número entero positivo" });
    }
    const id = parseInt(req.params.id, 10);

    // Validar el número recibido
    const { numero } = req.body ?? {};
    if (numero === undefined) {
        return res.status(400).json({ error: "El número es requerido" });
    }
    if (typeof numero !== "number" || !Number.isInteger(numero)) {
        return res.status(400).json({ error: "El número debe ser un entero" });
    }
    if (numero < 1 || numero > 10) {
        return res.status(400).json({ error: "El número debe estar entre 1 y 10" });
    }

    // Verificar que la partida exista
    const partida = partidas.find((p) => p.id === id);
    if (!partida) {
        return res.status(404).json({ error: "Partida no encontrada" });
    }

    // No permitir jugar en partidas finalizadas
    if (partida.estado === "FINALIZADA") {
        return res.status(400).json({ error: "La partida ya está finalizada" });
    }

    // Incrementar el contador de intentos
    partida.intentos++;

    let mensaje;
    if (numero < partida.numeroSecreto) {
        mensaje = "El número secreto es mayor";
    } else if (numero > partida.numeroSecreto) {
        mensaje = "El número secreto es menor";
    } else {
        partida.estado = "FINALIZADA";
        partida.ganado = true;
        mensaje = "¡Felicidades, adivinaste el número!";
    }

    res.status(200).json({ mensaje, partida });
});

export default partidasRouter;
