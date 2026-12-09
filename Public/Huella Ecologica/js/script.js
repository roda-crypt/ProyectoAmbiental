/* ═══════════════════════════════════════
   PARTÍCULAS FLOTANTES
   ═══════════════════════════════════════ */
(function crearParticulas() {
    const container = document.getElementById('particles');
    const cantidad = 25;
    for (let i = 0; i < cantidad; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDuration = (12 + Math.random() * 20) + 's';
        p.style.animationDelay = (Math.random() * 15) + 's';
        p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
        container.appendChild(p);
    }
})();

/* ═══════════════════════════════════════
   NAVBAR SCROLL
   ═══════════════════════════════════════ */
window.addEventListener('scroll', () => {
    document.getElementById('navbar')
        .classList.toggle('scrolled', window.scrollY > 30);
});

/* ═══════════════════════════════════════
   REVEAL ON SCROLL
   ═══════════════════════════════════════ */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ═══════════════════════════════════════
   FACTORES DE CÁLCULO — HUELLA ECOLÓGICA
   Resultado en hectáreas globales (ghá)
   ═══════════════════════════════════════ */

/* Biocapacidad de la Tierra: 1.6 ghá/persona
   Promedio global: ~2.7 ghá/persona */

function calcular() {

    const nombre = document.getElementById('nombre').value;

    /* ── Vivienda ──
       m² por persona × factor de ocupación de suelo */
    const m2 = parseFloat(document.getElementById('vivienda').value) || 0;
    const personas = Math.max(parseInt(document.getElementById('personas').value) || 1, 1);
    const vivienda = (m2 / personas) * 0.01;

    /* ── Energía ──
       kWh anuales × factor de fuente × intensidad de suelo */
    const kwhMes = parseFloat(document.getElementById('kwh').value) || 0;
    const factorEnergia = parseFloat(document.getElementById('tipoEnergia').value) || 1;
    const energia = (kwhMes * 12) * 0.00035 * factorEnergia;

    /* ── Transporte ──
       km semanales × 52 × factor carretera + vuelos × factor avión */
    const kmSemana = parseFloat(document.getElementById('kmCoche').value) || 0;
    const vuelos = parseInt(document.getElementById('vuelos').value) || 0;
    const transporte = (kmSemana * 52 * 0.00006) + (vuelos * 0.3);

    /* ── Alimentación ──
       Factor base según dieta + penalización por comida importada */
    const factorDieta = parseFloat(document.getElementById('dieta').value) || 0.85;
    const comidaLocal = Math.min(Math.max(parseInt(document.getElementById('comidaLocal').value) || 50, 0), 100);
    const alimentacion = factorDieta + ((100 - comidaLocal) * 0.0015);

    /* ── Residuos ──
       Bolsas por semana × 52 × factor de vertedero × (1 - reciclaje) */
    const basura = parseFloat(document.getElementById('basura').value) || 0;
    const factorReciclaje = parseFloat(document.getElementById('reciclaje').value) || 0;
    const residuos = (basura * 52 * 0.002) * (1 - factorReciclaje);

    /* ── Total ── */
    const total = vivienda + energia + transporte + alimentacion + residuos;

    /* ── Mostrar nombre ── */
    document.getElementById('resultNombre').textContent = nombre;

    /* ── Animar número principal ── */
    animarNumero(document.getElementById('total'), total);

    /* ── Barra de biocapacidad ── */
    const bcMax = 6; // escala visual máxima del gráfico
    const bcPct = Math.min((total / bcMax) * 100, 100);
    const bc1_6Pct = (1.6 / bcMax) * 100;

    const bcFill = document.getElementById('bcBarFill');
    bcFill.style.width = '0%';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            bcFill.style.width = bcPct + '%';
        });
    });

    const bcMarker = document.getElementById('bcMarker');
    bcMarker.style.left = '0%';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            bcMarker.style.left = bcPct + '%';
        });
    });

    document.getElementById('bcMarkerLabel').textContent = total.toFixed(1) + ' ghá';

    /* ── Indicador de nivel ── */
    const indicator = document.getElementById('levelIndicator');
    const levelText = document.getElementById('levelText');
    const levelDesc = document.getElementById('levelDesc');
    indicator.className = 'level-indicator';

    if (total <= 1.6) {
        indicator.classList.add('level-low');
        levelText.textContent = 'Sostenible';
        levelDesc.textContent = 'Tu huella está dentro de la biocapacidad de la Tierra. Sigue así.';
    } else if (total <= 2.7) {
        indicator.classList.add('level-mid');
        levelText.textContent = 'Impacto moderado';
        levelDesc.textContent = 'Estás cerca del promedio global. Pequeños cambios pueden marcar la diferencia.';
    } else {
        indicator.classList.add('level-high');
        levelText.textContent = 'Alto impacto';
        levelDesc.textContent = 'Superas la biocapacidad del planeta. Necesitamos reducir tu huella significativamente.';
    }

    /* ── Valores individuales ── */
    document.getElementById('r1').textContent = vivienda.toFixed(2) + " ghá";
    document.getElementById('r2').textContent = energia.toFixed(2) + " ghá";
    document.getElementById('r3').textContent = transporte.toFixed(2) + " ghá";
    document.getElementById('r4').textContent = alimentacion.toFixed(2) + " ghá";
    document.getElementById('r5').textContent = residuos.toFixed(2) + " ghá";

    /* ── Barras del gráfico ── */
    const valores = [vivienda, energia, transporte, alimentacion, residuos];
    const maxVal = Math.max(...valores, 0.01);

    valores.forEach((v, i) => {
        const bar = document.getElementById('bar' + (i + 1));
        const val = document.getElementById('barVal' + (i + 1));
        const pct = Math.max((v / maxVal) * 100, 2);

        bar.style.width = '0%';
        bar.classList.remove('animated');

        val.textContent = v.toFixed(2) + " ghá";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                bar.style.width = pct + '%';
                bar.classList.add('animated');
            });
        });
    });

    /* ── Guardar en base de datos ── */
    try {
        guardarUso(
            nombre,
            "Huella Ecológica",
            total.toFixed(2)
        );
    } catch (e) {
        console.log("guardarUso no disponible:", e.message);
    } 

    /* ── Mostrar resultados con animación ── */
    const resultados = document.getElementById('resultados');
    resultados.classList.remove('show');

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            resultados.classList.add('show');
            resultados.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

/* ═══════════════════════════════════════
   ANIMACIÓN DE NÚMERO
   ═══════════════════════════════════════ */
function animarNumero(el, target) {
    const duracion = 1200;
    const inicio = performance.now();
    const startVal = 0;

    function tick(now) {
        const elapsed = now - inicio;
        const progress = Math.min(elapsed / duracion, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = startVal + (target - startVal) * ease;
        el.textContent = current.toFixed(2);
        if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
}

/* ═══════════════════════════════════════
   GENERACIÓN DE PDF
   ═══════════════════════════════════════ */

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

async function generarPDF() {
    /* ── Loader ── */
    const loader = document.createElement('div');
    loader.id = 'pdfLoader';
    loader.innerHTML = '<div class="ld-spin"></div><p>Generando tu reporte PDF...</p>';
    Object.assign(loader.style, {
        position: 'fixed', inset: '0', background: 'rgba(0,0,0,.55)', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        zIndex: '9999', color: '#fff', fontFamily: 'Inter,sans-serif', gap: '14px'
    });
    const spin = loader.querySelector('.ld-spin');
    Object.assign(spin.style, {
        width: '44px', height: '44px', border: '4px solid rgba(255,255,255,.25)',
        borderTopColor: '#10b981', borderRadius: '50%', animation: 'ldSpin .7s linear infinite'
    });
    if (!document.getElementById('ldSpinCSS')) {
        const s = document.createElement('style');
        s.id = 'ldSpinCSS';
        s.textContent = '@keyframes ldSpin{to{transform:rotate(360deg)}}';
        document.head.appendChild(s);
    }
    document.body.appendChild(loader);

    try {
        // Cargar logos 
        const logoUtec = await cargarImagen('../img/LOGO comercial horizontal color.png');
        const logoUtecVerde = await cargarImagen('../img/utecverde.png');
        const logoTercero = await cargarImagen('../img/UTEC con ciencia.png'); 

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const W = 210, M = 20, CW = W - M * 2;
        let y = 0;

        /* ════════ BARRA SUPERIOR ════════ */
        pdf.setFillColor(16, 185, 129);
        pdf.rect(0, 0, W, 4, 'F');

        /* ════════ ENCABEZADO ════════ */
        y = 16;
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(24);
        pdf.setTextColor(16, 185, 129);
        pdf.text('UtecVerde', M, y);

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(107, 114, 128);
        pdf.text('Reporte de Huella Ecol\u00F3gica', M, y + 7);

        y += 16;
        pdf.setDrawColor(229, 231, 235);
        pdf.setLineWidth(0.5);
        pdf.line(M, y, W - M, y);

        /* ════════ DATOS DEL USUARIO ════════ */
        y += 10;
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('USUARIO', M, y);

        y += 6;
        const nombre = document.getElementById('nombre').value || 'Sin nombre';
        const fecha = new Date().toLocaleDateString('es-SV', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(31, 41, 55);
        pdf.text(nombre, M, y);

        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(107, 114, 128);
        pdf.text(fecha, W - M, y, { align: 'right' });

        /* ════════ TARJETA PRINCIPAL ════════ */
        y += 14;
        pdf.setFillColor(240, 253, 244);
        pdf.roundedRect(M, y, CW, 40, 4, 4, 'F');

        pdf.setFontSize(8);
        pdf.setTextColor(16, 185, 129);
        pdf.text('HUELLA ECOL\u00D3GICA TOTAL (HECT\u00C1REAS GLOBALES)', M + 10, y + 11);

        const totalGHA = document.getElementById('total').textContent;
        pdf.setFontSize(30);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(6, 78, 59);
        pdf.text(totalGHA + ' gh\u00E1', M + 10, y + 30);

        /* Badge de nivel */
        const levelText = document.getElementById('levelText').textContent;
        let bCol, bBg;
        if (levelText.includes('ostenible'))      { bCol = [22, 163, 74];  bBg = [220, 252, 231]; }
        else if (levelText.includes('oderado'))    { bCol = [217, 119, 6];  bBg = [254, 243, 199]; }
        else                                       { bCol = [220, 38, 38];  bBg = [254, 226, 226]; }

        const bW = 48, bX = W - M - bW - 8;
        pdf.setFillColor(...bBg);
        pdf.roundedRect(bX, y + 12, bW, 16, 8, 8, 'F');
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...bCol);
        pdf.text(levelText, bX + bW / 2, y + 21.5, { align: 'center' });

        y += 52;

        /* ════════ LÍNEA DE BIOCAPACIDAD ════════ */
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('COMPARACI\u00D3N CON BIOCAPACIDAD DE LA TIERRA', M, y);
        y += 8;

        const bcMaxPDF = 6;
        const bcBarW = CW - 10;
        const bcBarH = 7;
        const bcTotalVal = parseFloat(totalGHA) || 0;
        const bcFillW = Math.min((bcTotalVal / bcMaxPDF) * bcBarW, bcBarW);
        const bc1_6W = (1.6 / bcMaxPDF) * bcBarW;

        /* Fondo de barra */
        pdf.setFillColor(243, 244, 246);
        pdf.roundedRect(M, y, bcBarW, bcBarH, 3, 3, 'F');

        /* Relleno */
        if (bcFillW > 0) {
            pdf.setFillColor(16, 185, 129);
            pdf.roundedRect(M, y, Math.max(bcFillW, 2), bcBarH, 3, 3, 'F');
        }

        /* Línea de biocapacidad 1.6 */
        pdf.setDrawColor(220, 38, 38);
        pdf.setLineWidth(0.8);
        pdf.line(M + bc1_6W, y - 3, M + bc1_6W, y + bcBarH + 3);

        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(220, 38, 38);
        pdf.text('1.6 gh\u00E1', M + bc1_6W, y - 5, { align: 'center' });

        y += bcBarH + 12;

        /* ════════ DESGLOSE POR CATEGORÍA ════════ */
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('DESGLOSE POR CATEGOR\u00CDA', M, y);
        y += 8;

        const cats = [
            { n: 'Vivienda',        id: 'r1', c: [13, 148, 136] },
            { n: 'Energ\u00EDa',    id: 'r2', c: [217, 119, 6]  },
            { n: 'Transporte',      id: 'r3', c: [37, 99, 235]  },
            { n: 'Alimentaci\u00F3n', id: 'r4', c: [22, 163, 74]  },
            { n: 'Residuos',        id: 'r5', c: [220, 38, 38]  }
        ];

        let maxV = 0;
        cats.forEach(c => {
            const raw = document.getElementById(c.id).textContent.replace(' gh\u00E1', '');
            const v = parseFloat(raw) || 0;
            if (v > maxV) maxV = v;
        });
        if (maxV === 0) maxV = 1;

        cats.forEach(cat => {
            const raw = document.getElementById(cat.id).textContent.replace(' gh\u00E1', '');
            const val = parseFloat(raw) || 0;
            const barMax = CW - 58;

            pdf.setFontSize(9.5);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(55, 65, 81);
            pdf.text(cat.n, M, y + 4);

            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(31, 41, 55);
            pdf.text(val.toFixed(2) + ' gh\u00E1', W - M, y + 4, { align: 'right' });

            y += 7;
            pdf.setFillColor(243, 244, 246);
            pdf.roundedRect(M, y, barMax, 5, 2.5, 2.5, 'F');

            const bw = Math.max((val / maxV) * barMax, 2);
            pdf.setFillColor(...cat.c);
            pdf.roundedRect(M, y, bw, 5, 2.5, 2.5, 'F');

            y += 12;
        });

        /* ════════ GRÁFICA DE BARRAS VERTICALES ════════ */
        if (y > 175) { pdf.addPage(); y = 20; }

        y += 4;
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('VISUALIZACI\u00D3N COMPARATIVA', M, y);
        y += 10;

        const chartH = 60;
        const chartW = CW;
        const barCount = cats.length;
        const gap = 12;
        const singleBarW = (chartW - gap * (barCount + 1)) / barCount;

        pdf.setDrawColor(229, 231, 235);
        pdf.setLineWidth(0.3);
        pdf.line(M, y + chartH, M + chartW, y + chartH);

        for (let g = 1; g <= 3; g++) {
            const gy = y + chartH - (chartH * g / 4);
            pdf.setDrawColor(243, 244, 246);
            pdf.line(M, gy, M + chartW, gy);

            pdf.setFontSize(7);
            pdf.setTextColor(156, 163, 175);
            const label = (maxV * g / 4).toFixed(1);
            pdf.text(label, M - 3, gy + 1, { align: 'right' });
        }

        const shortNames = ['Vivienda', 'Energ\u00EDa', 'Transporte', 'Alimentos', 'Residuos'];

        cats.forEach((cat, i) => {
            const raw = document.getElementById(cat.id).textContent.replace(' gh\u00E1', '');
            const val = parseFloat(raw) || 0;
            const bx = M + gap + i * (singleBarW + gap);
            const bh = Math.max((val / maxV) * chartH, 2);
            const by = y + chartH - bh;

            pdf.setFillColor(...cat.c);
            pdf.roundedRect(bx, by, singleBarW, bh, 2, 2, 'F');

            if (val > 0) {
                pdf.setFontSize(7);
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(55, 65, 81);
                pdf.text(val.toFixed(2), bx + singleBarW / 2, by - 2, { align: 'center' });
            }

            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(107, 114, 128);
            pdf.text(shortNames[i], bx + singleBarW / 2, y + chartH + 5, { align: 'center' });
        });

        y += chartH + 16;

        /* ════════ RECOMENDACIONES ════════ */
        if (y > 210) { pdf.addPage(); y = 20; }

        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('RECOMENDACIONES PARA REDUCIR TU HUELLA ECOL\u00D3GICA', M, y);
        y += 8;

        const recs = [
            'Reduce tu consumo energ\u00E9tico: usa electrodom\u00E9sticos eficientes (clase A+), apaga luces y desconecta equipos en standby. Cada kWh ahorrado reduce tu huella.',
            'Cambia a energ\u00EDa renovable si est\u00E1 disponible en tu zona. La diferencia entre fuente convencional y renovable puede reducir hasta un 65% tu componente energ\u00E9tico.',
            'Prioriza el transporte sostenible: camina, usa bicicleta o transporte p\u00FAblico. Reducir el coche de 50 a 20 km semanales puede ahorrar 0.15 gh\u00E1 al a\u00F1o.',
            'Modifica tu dieta: reducir el consumo de carne roja a 1-2 veces por semana y aumentar vegetales puede reducir tu huella alimentaria hasta 0.5 gh\u00E1.',
            'Consume alimentos locales y de temporada: reduce las emisiones de transporte y almacenamiento. Cada 10% adicional de comida local cuenta.',
            'Minimiza residuos y recicla: reduce envases, compra a granel y separa tus residuos. Pasar de reciclaje bajo a alto puede reducir 0.12 gh\u00E1 al a\u00F1o.',
            'Comparte tu vivienda: vivir con m\u00E1s personas distribuye el impacto de la vivienda entre m\u00E1s habitantes, reduciendo tu componente per c\u00E1pita.'
        ];

        recs.forEach(rec => {
            pdf.setFillColor(16, 185, 129);
            pdf.circle(M + 2.5, y - 0.8, 1.4, 'F');

            pdf.setFontSize(9);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(75, 85, 99);
            const rl = pdf.splitTextToSize(rec, CW - 14);
            pdf.text(rl, M + 9, y);
            y += rl.length * 4.2 + 5.5;
        });

        /* ════════ CONTEXTO INFORMATIVO (Dinámico) ════════ */
        if (y > 240) { pdf.addPage(); y = 20; }

        y += 6;
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        const ctxLine = 'La biocapacidad de la Tierra es de aproximadamente 1.6 gh\u00E1 por persona al a\u00F1o. El promedio global de huella ecol\u00F3gica es de 2.7 gh\u00E1, lo que significa que la humanidad necesita 1.7 planetas para sostener su consumo actual. En El Salvador, el promedio es cercano a 1.3 gh\u00E1, pero el consumo de productos importados incrementa la huella real.';
        
        const splitCtx = pdf.splitTextToSize(ctxLine, CW - 16); 
        const ctxLineHeight = 4; 
        const ctxPadTitle = 7;
        const ctxSpaceBetween = 4;
        const ctxPadBottom = 6;
        const ctxBoxHeight = ctxPadTitle + ctxSpaceBetween + (splitCtx.length * ctxLineHeight) + ctxPadBottom;

        pdf.setFillColor(249, 250, 251);
        pdf.roundedRect(M, y, CW, ctxBoxHeight, 3, 3, 'F');

        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('DATO DE CONTEXTO', M + 8, y + ctxPadTitle);

        pdf.setFontSize(9);
        pdf.setTextColor(75, 85, 99);
        pdf.text(splitCtx, M + 8, y + ctxPadTitle + ctxSpaceBetween); 
        
        y += ctxBoxHeight + 6;

        /* ═══════════════════════════════════════
           SECCIÓN INSTITUCIONAL
        ════════════════════════════════════════ */
        if (y > 235) {
            pdf.addPage();
            y = 30;
        } else {
            y += 15;
        }

        pdf.setDrawColor(229, 231, 235);
        pdf.setLineWidth(0.4);
        pdf.line(M, y, W - M, y);

        y += 15;

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(75, 85, 99);
        pdf.text('COMPROMETIDOS CON UN FUTURO SOSTENIBLE', W / 2, y, { align: 'center' });

        y += 10;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.5);
        pdf.setTextColor(156, 163, 175);
        pdf.text('Este reporte forma parte de una iniciativa de educación ambiental.', W / 2, y, { align: 'center' });

        y += 12;

        // --- Logos (3 logos centrados) ---
        const logoWidth = 35; 
        const logoHeight = 25;
        const espacio = 12;   

        const totalLogosWidth = (logoWidth * 3) + (espacio * 2);
        const inicioX = (W - totalLogosWidth) / 2;

        pdf.addImage(logoUtec, 'PNG', inicioX, y, logoWidth, logoHeight);
        pdf.addImage(logoUtecVerde, 'PNG', inicioX + logoWidth + espacio, y, logoWidth, logoHeight);
        pdf.addImage(logoTercero, 'PNG', inicioX + 2 * (logoWidth + espacio), y, logoWidth, logoHeight);

        /* ════════ PIE DE PÁGINA (todas las hojas) ════════ */
        const totalP = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= totalP; i++) {
            pdf.setPage(i);
            pdf.setDrawColor(229, 231, 235);
            pdf.setLineWidth(0.3);
            pdf.line(M, 285, W - M, 285);

            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(156, 163, 175);
            pdf.text('Huella Ecol\u00F3gica - UtecVerde', M, 290);
            pdf.text('P\u00E1gina ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

            pdf.setFillColor(16, 185, 129);
            pdf.rect(0, 293, W, 4, 'F');
        }

        /* ── Descargar ── */
        document.body.removeChild(loader);
        pdf.save('HuellaEcologica.pdf');

    } catch (error) {
        console.error("Error al generar el PDF:", error);
        alert("Hubo un error al cargar las imágenes. Asegúrate de que las rutas de los 3 logos en la carpeta '../img/' sean correctas.");
        document.body.removeChild(loader);
    }
}