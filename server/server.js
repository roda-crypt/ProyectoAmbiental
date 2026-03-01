const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* GUARDAR REGISTRO */
app.post("/guardar", (req, res) => {

    const { nombre, calculadora } = req.body;

    const sql = `
        INSERT INTO registros (nombre, calculadora)
        VALUES (?, ?)
    `;

    db.query(sql, [nombre, calculadora], (err) => {
        if (err) throw err;
        res.send("Datos guardados");
    });
});

/* OBTENER REGISTROS */
app.get("/registros", (req, res) => {

    db.query("SELECT * FROM registros", (err, result) => {
        if (err) throw err;
        res.json(result);
    });

});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});