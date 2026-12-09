const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());
const path = require("path");
app.use(express.static(path.join(__dirname, "../public")));

/* GUARDAR REGISTRO */
app.post("/guardar", (req, res) => {

    const { nombre, calculadora, resultado } = req.body;

    console.log("Datos recibidos:", {
        nombre,
        calculadora,
        resultado
    });

    const sql = `
        INSERT INTO registros (nombre, calculadora, resultado)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [nombre, calculadora, resultado],
        (err, result) => {

            if (err) {
                console.error("Error al guardar:", err);
                return res.status(500).json({
                    success: false,
                    mensaje: "Error al guardar en la base de datos"
                });
            }

            res.json({
                success: true,
                mensaje: "Datos guardados correctamente",
                id: result.insertId
            });
        }
    );
});

/* OBTENER REGISTROS */
app.get("/registros", (req, res) => {

    const sql = `
        SELECT *
        FROM registros
        ORDER BY id DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.error("Error al obtener registros:", err);
            return res.status(500).json({
                success: false,
                mensaje: "Error al obtener registros"
            });
        }

        res.json(result);
    });
});

app.listen(3006, () => {
    console.log(" Servidor ejecutándose en:");
    console.log("http://localhost:3006");
});