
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

    console.log("Nombre:", nombreUsuario);
    console.log("Calculadora:", calculadora);
    console.log("Resultado:", resultado);
    console.log("Datos completos:", datos);

    fetch("http://localhost:3006/guardar", {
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