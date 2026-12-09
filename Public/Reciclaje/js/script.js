document.querySelector('.menu-toggle').addEventListener('click', function() {
    document.querySelector('.nav-links').classList.toggle('show');
});

let userName = '';
const MAX_PROGRESS = 20;

const CO2_FACTORS = {
    plastic: 2.5, paper: 0.9, cans: 1.7, glass: 0.3, other: 0.8
};

// Inicializar Particles.js
particlesJS('particles-js', {
    particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: '#ffffff' },
        shape: { type: 'circle' },
        opacity: { value: 0.5, random: false },
        size: { value: 3, random: true },
        line_linked: { enable: true, distance: 150, color: '#ffffff', opacity: 0.4, width: 1 },
        move: { enable: true, speed: 2, direction: 'none', random: false, straight: false, out_mode: 'out', bounce: false }
    },
    interactivity: {
        detect_on: 'canvas',
        events: { onhover: { enable: true, mode: 'repulse' }, onclick: { enable: true, mode: 'push' }, resize: true },
        modes: { grab: { distance: 400, line_linked: { opacity: 1 } }, bubble: { distance: 400, size: 40, duration: 2, opacity: 8, speed: 3 }, repulse: { distance: 200, duration: 0.4 }, push: { particles_nb: 4 }, remove: { particles_nb: 2 } }
    },
    retina_detect: true
});

function startCalculator() {
    const nameInput = document.getElementById('user-name-hero');
    if (nameInput.value.trim() === '') {
        nameInput.style.animation = 'shake 0.5s';
        setTimeout(() => nameInput.style.animation = '', 500);
        return;
    }
    userName = nameInput.value.trim();

    document.getElementById('hero').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('hero').style.display = 'none';
        document.getElementById('calculator').style.display = 'block';
        document.getElementById('welcome-message').textContent = `¡Hola, ${userName}!`;

        // Scroll suave hacia la calculadora
        document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });

        // Activar animación de aparición
        setTimeout(() => {
            document.getElementById('calculator').classList.add('visible');
        }, 100);
    }, 500);
}

function updateProgress(materialId) {
    const input = document.getElementById(materialId);
    const progressBar = document.getElementById(`progress-${materialId}`);
    const value = parseFloat(input.value) || 0;
    const percentage = Math.min((value / MAX_PROGRESS) * 100, 100);
    progressBar.style.width = `${percentage}%`;
}

function calculateImpact() {
    const plastic = parseFloat(document.getElementById('plastic').value) || 0;
    const paper = parseFloat(document.getElementById('paper').value) || 0;
    const cans = parseFloat(document.getElementById('cans').value) || 0;
    const glass = parseFloat(document.getElementById('glass').value) || 0;
    const other = parseFloat(document.getElementById('other').value) || 0;

    const totalWeight = plastic + paper + cans + glass + other;

    const co2Saved = (plastic * CO2_FACTORS.plastic) +
        (paper * CO2_FACTORS.paper) +
        (cans * CO2_FACTORS.cans) +
        (glass * CO2_FACTORS.glass) +
        (other * CO2_FACTORS.other);

    const treesEquivalent = Math.round(co2Saved / 22);
    const carEquivalent = Math.round(co2Saved / 0.25);

    document.getElementById('total-weight').textContent = totalWeight.toFixed(2);
    document.getElementById('co2-saved').textContent = co2Saved.toFixed(2);
    document.getElementById('trees-equivalent').textContent = treesEquivalent;
    document.getElementById('car-equivalent').textContent = carEquivalent;

    const resultsSection = document.getElementById('results');
    resultsSection.style.display = 'block';
    setTimeout(() => {
        resultsSection.classList.add('show');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 10); 
    
    // ===============================
    // GUARDAR EN BASE DE DATOS
    // ===============================
    guardarUso(
        userName,
        "Calculadora de Reciclaje",
        co2Saved.toFixed(2)
    );
}

// Función para convertir imágenes locales a Base64 (Evita errores en jsPDF)
function cargarImagen(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.height = this.naturalHeight;
            canvas.width = this.naturalWidth;
            ctx.drawImage(this, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => reject(new Error(`No se pudo cargar: ${src}`));
        img.src = src;
    });
}

// Generación de PDF
async function generatePDF() {
    /* ── Loader visual ── */
    const loader = document.createElement('div');
    loader.id = 'pdfLoader';
    loader.innerHTML = '<div class="ld-spin"></div><p>Generando tu reporte PDF…</p>';
    Object.assign(loader.style, {
        position: 'fixed', inset: '0', background: 'rgba(0,0,0,.55)', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        zIndex: '9999', color: '#fff', fontFamily: 'Inter,sans-serif', gap: '14px'
    });
    const spin = document.createElement('div');
    Object.assign(spin.style, {
        width: '44px', height: '44px', border: '4px solid rgba(255,255,255,.25)',
        borderTopColor: '#10b981', borderRadius: '50%', animation: 'ldSpin .7s linear infinite'
    });
    spin.className = 'ld-spin';
    loader.prepend(spin);
    if (!document.getElementById('ldSpinCSS')) {
        const s = document.createElement('style');
        s.id = 'ldSpinCSS';
        s.textContent = '@keyframes ldSpin{to{transform:rotate(360deg)}}';
        document.head.appendChild(s);
    }
    document.body.appendChild(loader);

    try {
        // Cargar los 3 logos
        const logoUtec = await cargarImagen('../img/LOGO comercial horizontal color.png');
        const logoUtecVerde = await cargarImagen('../img/utecverde.png');
        const logoTercero = await cargarImagen('../img/UTEC con ciencia.png'); 

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        const W = 210, M = 20, CW = W - M * 2;
        const colors = { 
            greenDark: [13, 126, 13], 
            greenMain: [5, 78, 5], 
            lightGreen: [76, 175, 80], 
            accentGreen: [139, 195, 74], 
            paleGreen: [232, 245, 233], 
            textDark: [38, 50, 56], 
            textLight: [84, 110, 122] 
        };

        function checkAndAddPage(yPosition, margin) {
            if (yPosition > doc.internal.pageSize.height - margin) { doc.addPage(); return 20; }
            return yPosition;
        }

        doc.setFillColor(...colors.greenMain); 
        doc.rect(0, 0, W, 60, 'F');
        doc.setFont("helvetica", "bold"); 
        doc.setFontSize(28); 
        doc.setTextColor(255, 255, 255);
        doc.text("Informe de Impacto Ecológico", W / 2, 35, { align: "center" });
        
        let yPosition = 75;

        doc.setFont("helvetica", "normal"); 
        doc.setFontSize(16); 
        doc.setTextColor(...colors.textDark);
        doc.text(`¡Hola, ${userName}!`, M, yPosition); 
        yPosition += 10;
        
        doc.setFontSize(12); 
        doc.setTextColor(...colors.textLight);
        doc.text("Aquí está el resumen de tu contribución al planeta:", M, yPosition); 
        yPosition += 20;

        const totalWeight = document.getElementById('total-weight').textContent;
        const co2Saved = document.getElementById('co2-saved').textContent;
        const treesEquivalent = document.getElementById('trees-equivalent').textContent;
        const carEquivalent = document.getElementById('car-equivalent').textContent;

        const cardWidth = 85; 
        const cardHeight = 45; 
        const cardSpacing = 10; 
        const startX = 20; 
        let currentX = startX;
        
        const drawCard = (value, label) => {
            doc.setFillColor(...colors.paleGreen); 
            doc.roundedRect(currentX, yPosition, cardWidth, cardHeight, 3, 3, 'F');
            doc.setFont("helvetica", "bold"); 
            doc.setFontSize(20); 
            doc.setTextColor(...colors.lightGreen);
            doc.text(value, currentX + cardWidth / 2, yPosition + 20, { align: "center" });
            doc.setFont("helvetica", "normal"); 
            doc.setFontSize(10); 
            doc.setTextColor(...colors.textLight);
            doc.text(label, currentX + cardWidth / 2, yPosition + 35, { align: "center" });
            currentX += cardWidth + cardSpacing;
        };
        drawCard(`${totalWeight} kg`, "Kilos Reciclados");
        drawCard(`${co2Saved} kg`, "CO2 Ahorrado");
        
        yPosition += cardHeight + 20; 
        currentX = startX;
        drawCard(`${treesEquivalent}`, "Árboles Plantados (eq.)");
        drawCard(`${carEquivalent} km`, "Km sin Conducir (eq.)");

        yPosition += cardHeight + 30; 
        yPosition = checkAndAddPage(yPosition, 60);

        const tableTop = yPosition; 
        const tableHeight = 10 + 5 + 5 * 10;
        doc.setFillColor(...colors.paleGreen); 
        doc.rect(M, tableTop, CW, tableHeight, 'F');
        doc.setDrawColor(...colors.accentGreen); 
        doc.rect(M, tableTop, CW, tableHeight, 'S');
        doc.setFont("helvetica", "bold"); 
        doc.setFontSize(14); 
        doc.setTextColor(...colors.greenMain);
        doc.text("Detalles de Reciclaje", M + 5, tableTop + 10); 
        yPosition = tableTop + 25;

        const plastic = parseFloat(document.getElementById('plastic').value) || 0; 
        const paper = parseFloat(document.getElementById('paper').value) || 0; 
        const cans = parseFloat(document.getElementById('cans').value) || 0; 
        const glass = parseFloat(document.getElementById('glass').value) || 0; 
        const other = parseFloat(document.getElementById('other').value) || 0;
        
        const materials = [
            { name: 'Plástico', amount: plastic.toFixed(2) }, 
            { name: 'Papel y Cartón', amount: paper.toFixed(2) }, 
            { name: 'Latas de Aluminio', amount: cans.toFixed(2) }, 
            { name: 'Vidrio', amount: glass.toFixed(2) }, 
            { name: 'Otros', amount: other.toFixed(2) }
        ];
        
        doc.setFont("helvetica", "normal"); 
        doc.setFontSize(12); 
        doc.setTextColor(...colors.textDark);
        materials.forEach(item => { 
            doc.setFont("helvetica", "bold"); 
            doc.text(`▪ ${item.name}:`, M + 5, yPosition); 
            doc.setFont("helvetica", "normal"); 
            doc.text(`${item.amount} kg`, W - M - 5, yPosition, { align: "right" }); 
            yPosition += 10; 
        });

        yPosition += 20; 
        yPosition = checkAndAddPage(yPosition, 60);
        
        doc.setFillColor(...colors.accentGreen); 
        doc.rect(M, yPosition - 5, CW, 10, 'F');
        doc.setFont("helvetica", "bold"); 
        doc.setFontSize(14); 
        doc.setTextColor(...colors.greenMain);
        doc.text("Sigue Reduciendo tu Huella", M + 5, yPosition); 
        yPosition += 15;
        
        doc.setFont("helvetica", "normal"); 
        doc.setFontSize(11); 
        doc.setTextColor(...colors.textDark);
        const tips = [
            "1. Reduce: Compra solo lo necesario y evita productos con exceso de embalaje.", 
            "2. Reutiliza: Dale una segunda vida a los objetos antes de tirarlos.", 
            "3. Recicla: Separa correctamente tus residuos en casa.", 
            "4. Composte: Convierte los residuos orgánicos en abono para tus plantas.", 
            "5. Transporte sostenible: Usa la bicicleta, camina o el transporte público."
        ];
        tips.forEach(tip => { 
            const lines = doc.splitTextToSize(tip, CW - 10); 
            lines.forEach(line => { 
                doc.text(line, M + 5, yPosition); 
                yPosition += 7; 
            }); 
        });

        /* ════════ CONTEXTO INFORMATIVO (Dinámico) ════════ */
        yPosition = checkAndAddPage(yPosition + 10, 60);
        yPosition += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const ctxLine = 'En El Salvador, cada persona genera aproximadamente 1 kg de residuos sólidos al día. Reciclar no solo reduce la cantidad de basura que llega a los vertederos, sino que también ahorra energía, agua y disminuye las emisiones de gases de efecto invernadero. ¡Tu esfuerzo hace la diferencia!';
        
        const splitCtx = doc.splitTextToSize(ctxLine, CW - 16); 
        const ctxLineHeight = 4; 
        const ctxPadTitle = 7;
        const ctxSpaceBetween = 4;
        const ctxPadBottom = 6;
        const ctxBoxHeight = ctxPadTitle + ctxSpaceBetween + (splitCtx.length * ctxLineHeight) + ctxPadBottom;

        doc.setFillColor(249, 250, 251);
        doc.roundedRect(M, yPosition, CW, ctxBoxHeight, 3, 3, 'F');

        doc.setFontSize(8);
        doc.setTextColor(156, 163, 175);
        doc.text('DATO DE CONTEXTO', M + 8, yPosition + ctxPadTitle);

        doc.setFontSize(9);
        doc.setTextColor(75, 85, 99);
        doc.text(splitCtx, M + 8, yPosition + ctxPadTitle + ctxSpaceBetween); 
        
        yPosition += ctxBoxHeight + 6;

        /* ═══════════════════════════════════════
           SECCIÓN INSTITUCIONAL
        ════════════════════════════════════════ */
        yPosition = checkAndAddPage(yPosition + 15, 60);
        
        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.4);
        doc.line(M, yPosition, W - M, yPosition);

        yPosition += 15;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(75, 85, 99);
        doc.text('COMPROMETIDOS CON UN FUTURO SOSTENIBLE', W / 2, yPosition, { align: 'center' });

        yPosition += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(156, 163, 175);
        doc.text('Este reporte forma parte de una iniciativa de educación ambiental.', W / 2, yPosition, { align: 'center' });

        yPosition += 12;

        // --- Logos (3 logos centrados) ---
        const logoWidth = 35; 
        const logoHeight = 25;
        const espacio = 12;   

        const totalLogosWidth = (logoWidth * 3) + (espacio * 2);
        const inicioX = (W - totalLogosWidth) / 2;

        doc.addImage(logoUtec, 'PNG', inicioX, yPosition, logoWidth, logoHeight);
        doc.addImage(logoUtecVerde, 'PNG', inicioX + logoWidth + espacio, yPosition, logoWidth, logoHeight);
        doc.addImage(logoTercero, 'PNG', inicioX + 2 * (logoWidth + espacio), yPosition, logoWidth, logoHeight);

        /* ════════ PIE DE PÁGINA (todas las hojas) ════════ */
        const totalP = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalP; i++) {
            doc.setPage(i);
            doc.setDrawColor(229, 231, 235);
            doc.setLineWidth(0.3);
            doc.line(M, 285, W - M, 285);

            doc.setFontSize(7);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(156, 163, 175);
            doc.text('Calculadora de Reciclaje - UtecVerde', M, 290);
            doc.text('P\u00E1gina ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

            doc.setFillColor(16, 185, 129);
            doc.rect(0, 293, W, 4, 'F');
        }

        doc.save(`informe_ecologico_${userName.replace(/\s+/g, '_')}.pdf`);
        document.body.removeChild(loader);

    } catch (error) {
        console.error("Error al generar el PDF:", error);
        alert("Hubo un error al cargar las imágenes. Asegúrate de que las rutas de los 3 logos en la carpeta '../img/' sean correctas.");
        document.body.removeChild(loader);
    }
}

// Añadir animación 'shake' al estilo
const style = document.createElement('style');
style.textContent = `@keyframes shake { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); } 20%, 40%, 60%, 80% { transform: translateX(5px); } }`;
document.head.appendChild(style);