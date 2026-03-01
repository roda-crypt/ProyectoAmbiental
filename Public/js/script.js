document.addEventListener('DOMContentLoaded', () => {
    // --- Código del menú de navegación (ya existente) ---
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('is-active');
        mainNav.classList.toggle('is-active');
    });

    // --- NUEVO: Código para el botón "Volver Arriba" ---
    const backToTopButton = document.getElementById('back-to-top');

    // Función para mostrar/ocultar el botón
    const toggleBackToTopButton = () => {
        if (window.scrollY > 300) { // Muestra el botón después de hacer scroll 300px
            backToTopButton.classList.add('is-visible');
        } else {
            backToTopButton.classList.remove('is-visible');
        }
    };

    // Evento de scroll en la ventana
    window.addEventListener('scroll', toggleBackToTopButton);

    // Evento de clic en el botón
    backToTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth' // Desplazamiento suave
        });
    });
});

function guardarUso(nombreUsuario) {

    fetch("http://localhost:3000/guardar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nombre: nombreUsuario,
            calculadora: "Huella de Carbono"
        })
    })
    .then(res => res.text())
    .then(data => console.log(data));
}
// ===============================
// GUARDAR CUANDO SE MUESTREN RESULTADOS
// ===============================

const observer = new MutationObserver(() => {

    const panel = document.getElementById("results-panel");

    if (panel && panel.style.display === "block") {

        let nombreUsuario = document.getElementById("userName").value;
        let totalCO2 = document.getElementById("total-co2").innerText;

        console.log("Guardando en BD:", nombreUsuario, totalCO2);

        guardarUso(nombreUsuario, totalCO2);
    }
});

observer.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: ["style"]
});