const mysql = require("mysql2");

const conexion = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "calculadoras_ambientales",
    port: 3311
});

conexion.connect(err => {
    if (err) throw err;
    console.log("Base de datos conectada");
});

module.exports = conexion;