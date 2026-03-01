// ===============================
// guardar.js
// Guarda el uso de la calculadora en MySQL
// ===============================

// Verificar que el archivo cargó
console.log("guardar.js cargado correctamente ");


function guardarUso(nombreUsuario, calculadora, resultado) {

    // Validación básica
    if (!nombreUsuario || nombreUsuario.trim() === "") {
        console.warn("No hay nombre de usuario");
        return;
    }

    // Datos a enviar al servidor
    const datos = {
        nombre: nombreUsuario,
        calculadora: calculadora,
        resultado: resultado
    };

    console.log("Enviando datos:", datos);

    fetch("http://localhost:3000/guardar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Error en la respuesta del servidor");
        }
        return response.text();
    })
    .then(data => {
        console.log(" Servidor respondió:", data);
    })
    .catch(error => {
        console.error(" Error al guardar:", error);
    });
}