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

        window.addEventListener('scroll', () => {
            document.getElementById('navbar')
                .classList.toggle('scrolled', window.scrollY > 30);
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.12 });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

        const FACTORES = {
            m2: 0.02,
            coche: 3.5,
            vuelo: 1.5,
            elec: 0.08,
            prenda: 0.015,
            mueble: 0.3
        };

        function calcular() {

            const nombre = document.getElementById('nombre').value;

            const vivienda =
                parseFloat(document.getElementById('vivienda').value) * FACTORES.m2;

            const movilidad =
                (parseInt(document.getElementById('coche').value) * FACTORES.coche)
                +
                (parseInt(document.getElementById('vuelos').value) * FACTORES.vuelo);

            const electronica =
                parseInt(document.getElementById('electronica').value) * FACTORES.elec;

            const ropa =
                (parseInt(document.getElementById('ropa').value) * 12)
                * FACTORES.prenda;

            const muebles =
                parseInt(document.getElementById('muebles').value) * FACTORES.mueble;

            const total =
                vivienda + movilidad + electronica + ropa + muebles;

            document.getElementById('resultNombre').textContent = nombre;

            animarNumero(document.getElementById('total'), total);

            const indicator = document.getElementById('levelIndicator');
            const levelText = document.getElementById('levelText');
            indicator.className = 'level-indicator';

            if (total <= 5) {
                indicator.classList.add('level-low');
                levelText.textContent = 'Bajo impacto';
            } else if (total <= 12) {
                indicator.classList.add('level-mid');
                levelText.textContent = 'Impacto moderado';
            } else {
                indicator.classList.add('level-high');
                levelText.textContent = 'Alto impacto';
            }

            document.getElementById('r1').textContent = vivienda.toFixed(2) + " Ton";
            document.getElementById('r2').textContent = movilidad.toFixed(2) + " Ton";
            document.getElementById('r3').textContent = electronica.toFixed(2) + " Ton";
            document.getElementById('r4').textContent = ropa.toFixed(2) + " Ton";
            document.getElementById('r5').textContent = muebles.toFixed(2) + " Ton";

            const valores = [vivienda, movilidad, electronica, ropa, muebles];
            const maxVal = Math.max(...valores, 0.01);

            valores.forEach((v, i) => {
                const bar = document.getElementById('bar' + (i + 1));
                const val = document.getElementById('barVal' + (i + 1));
                const pct = Math.max((v / maxVal) * 100, 2);

                bar.style.width = '0%';
                bar.classList.remove('animated');

                val.textContent = v.toFixed(2) + " Ton";

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        bar.style.width = pct + '%';
                        bar.classList.add('animated');
                    });
                });
            });

            try {
                guardarUso(
                    nombre,
                    "Huella de Materiales",
                    total.toFixed(2)
                );
            } catch (e) {
                console.log("guardarUso no disponible:", e.message);
            }

            const resultados = document.getElementById('resultados');
            resultados.classList.remove('show');

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    resultados.classList.add('show');
                    resultados.scrollIntoView({ behavior: 'smooth' });
                });
            });

        }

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

    function generarPDF() {
    /* ── Loader ── */
    const loader = document.createElement('div');
    loader.id = 'pdfLoader';
    loader.innerHTML = '<div class="ld-spin"></div><p>Generando tu reporte PDF…</p>';
    Object.assign(loader.style, {
        position:'fixed', inset:'0', background:'rgba(0,0,0,.55)', display:'flex',
        flexDirection:'column', alignItems:'center', justifyContent:'center',
        zIndex:'9999', color:'#fff', fontFamily:'Inter,sans-serif', gap:'14px'
    });
    const spin = loader.querySelector('.ld-spin');
    Object.assign(spin.style, {
        width:'44px', height:'44px', border:'4px solid rgba(255,255,255,.25)',
        borderTopColor:'#10b981', borderRadius:'50%', animation:'ldSpin .7s linear infinite'
    });
    if (!document.getElementById('ldSpinCSS')) {
        const s = document.createElement('style');
        s.id = 'ldSpinCSS';
        s.textContent = '@keyframes ldSpin{to{transform:rotate(360deg)}}';
        document.head.appendChild(s);
    }
    document.body.appendChild(loader);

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
    pdf.text('Reporte de Huella de Materiales', M, y + 7);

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
    pdf.text('TOTAL DE CO\u2082 EMITIDO (TONELADAS)', M + 10, y + 11);

    const totalCO2 = document.getElementById('total').textContent;
    pdf.setFontSize(30);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(6, 78, 59);
    pdf.text(totalCO2 + ' Ton', M + 10, y + 30);

    /* Badge de nivel */
    const levelText = document.getElementById('levelText').textContent;
    let bCol, bBg;
    if (levelText.includes('Bajo'))        { bCol = [22,163,74];  bBg = [220,252,231]; }
    else if (levelText.includes('oderado')) { bCol = [217,119,6]; bBg = [254,243,199]; }
    else                                    { bCol = [220,38,38]; bBg = [254,226,226]; }

    const bW = 48, bX = W - M - bW - 8;
    pdf.setFillColor(...bBg);
    pdf.roundedRect(bX, y + 12, bW, 16, 8, 8, 'F');
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...bCol);
    pdf.text(levelText, bX + bW / 2, y + 21.5, { align: 'center' });

    y += 52;

    /* ════════ DESGLOSE POR CATEGORÍA ════════ */
    pdf.setFontSize(8);
    pdf.setTextColor(156, 163, 175);
    pdf.text('DESGLOSE POR CATEGORÍA', M, y);
    y += 8;

    const cats = [
        { n:'Vivienda',        id:'r1', c:[20,184,166]  },
        { n:'Movilidad',       id:'r2', c:[59,130,246]  },
        { n:'Electrónica',     id:'r3', c:[245,158,11]  },
        { n:'Ropa',            id:'r4', c:[236,72,153]  },
        { n:'Muebles',         id:'r5', c:[107,114,128] }
    ];

    let maxV = 0;
    cats.forEach(c => {
        const raw = document.getElementById(c.id).textContent.replace(' Ton','');
        const v = parseFloat(raw) || 0;
        if (v > maxV) maxV = v;
    });
    if (maxV === 0) maxV = 1;

    cats.forEach(cat => {
        const raw = document.getElementById(cat.id).textContent.replace(' Ton','');
        const val = parseFloat(raw) || 0;
        const barMax = CW - 58;

        /* Etiqueta */
        pdf.setFontSize(9.5);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(55, 65, 81);
        pdf.text(cat.n, M, y + 4);

        /* Valor */
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(31, 41, 55);
        pdf.text(val.toFixed(2) + ' Ton', W - M, y + 4, { align: 'right' });

        /* Barra fondo */
        y += 7;
        pdf.setFillColor(243, 244, 246);
        pdf.roundedRect(M, y, barMax, 5, 2.5, 2.5, 'F');

        /* Barra valor */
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
    pdf.text('VISUALIZACIÓN COMPARATIVA', M, y);
    y += 10;

    const chartH = 60;
    const chartW = CW;
    const barCount = cats.length;
    const gap = 12;
    const singleBarW = (chartW - gap * (barCount + 1)) / barCount;

    /* Eje base */
    pdf.setDrawColor(229, 231, 235);
    pdf.setLineWidth(0.3);
    pdf.line(M, y + chartH, M + chartW, y + chartH);

    /* Líneas guía */
    for (let g = 1; g <= 3; g++) {
        const gy = y + chartH - (chartH * g / 4);
        pdf.setDrawColor(243, 244, 246);
        pdf.line(M, gy, M + chartW, gy);

        pdf.setFontSize(7);
        pdf.setTextColor(156, 163, 175);
        const label = (maxV * g / 4).toFixed(1);
        pdf.text(label, M - 3, gy + 1, { align: 'right' });
    }

    cats.forEach((cat, i) => {
        const raw = document.getElementById(cat.id).textContent.replace(' Ton','');
        const val = parseFloat(raw) || 0;
        const bx = M + gap + i * (singleBarW + gap);
        const bh = Math.max((val / maxV) * chartH, 2);
        const by = y + chartH - bh;

        pdf.setFillColor(...cat.c);
        pdf.roundedRect(bx, by, singleBarW, bh, 2, 2, 'F');

        /* Valor arriba de la barra */
        if (val > 0) {
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(55, 65, 81);
            pdf.text(val.toFixed(1), bx + singleBarW / 2, by - 2, { align: 'center' });
        }

        /* Etiqueta abajo */
        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(107, 114, 128);
        const shortNames = ['Vivienda', 'Movilidad', 'Electrónica', 'Ropa', 'Muebles'];
        pdf.text(shortNames[i], bx + singleBarW / 2, y + chartH + 5, { align: 'center' });
    });

    y += chartH + 16;

    /* ════════ RECOMENDACIONES ════════ */
    if (y > 210) { pdf.addPage(); y = 20; }

    pdf.setFontSize(8);
    pdf.setTextColor(156, 163, 175);
    pdf.text('RECOMENDACIONES PARA REDUCIR TU HUELLA', M, y);
    y += 8;

    const recs = [
        'Optimiza el espacio de tu vivienda: cada m\u00B2 adicional implica materiales, climatización y mantenimiento que generan emisiones.',
        'Prioriza el transporte público, bicicleta o caminata. Reducir el uso del coche a 3 d\u00EDas por semana puede disminuir hasta 1.5 Ton de CO\u2082 al a\u00F1o.',
        'Alarga la vida útil de tus dispositivos electr\u00F3nicos. Reparar en lugar de reemplazar evita la miner\u00EDa de tierras raras y reduce desechos.',
        'Adopta la moda circular: compra ropa de segunda mano, intercambia o alquila prendas para ocasiones especiales.',
        'Elige muebles de madera certificada (FSC) o materiales reciclados. La fabricación de muebles nuevos emite hasta 0.3 Ton por pieza.',
        'Antes de adquirir algo nuevo, pregúntate: \u00BFrealmente lo necesito? La compra consciente es la reducción más efectiva.'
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

    /* ════════ CONTEXTO INFORMATIVO ════════ */
    if (y > 240) { pdf.addPage(); y = 20; }

    y += 6;
    pdf.setFillColor(249, 250, 251);
    pdf.roundedRect(M, y, CW, 28, 3, 3, 'F');

    pdf.setFontSize(8);
    pdf.setTextColor(156, 163, 175);
    pdf.text('DATO DE CONTEXTO', M + 8, y + 7);

    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(75, 85, 99);
    const ctxLine = 'El promedio mundial de huella de materiales per c\u00E1pita es de aproximadamente 10 Ton de CO\u2082 al a\u00F1o. En El Salvador, el promedio es significativamente menor, pero el consumo de materiales importados incrementa la huella real.';
    pdf.text(pdf.splitTextToSize(ctxLine, CW - 16), M + 8, y + 14);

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
        pdf.text('Huella de Carbono El Salvador', M, 290);
        pdf.text('P\u00E1gina ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

        pdf.setFillColor(16, 185, 129);
        pdf.rect(0, 293, W, 4, 'F');
    }

    /* ── Descargar ── */
    document.body.removeChild(loader);
    pdf.save('HuellaMateriales.pdf');
}
