            window.addEventListener('scroll', () => {
                document.getElementById('topbar').classList.toggle('scrolled', window.scrollY > 10);
            });

            const obs = new IntersectionObserver(e => {
                e.forEach(el => { if (el.isIntersecting) el.target.classList.add('visible'); });
            }, { threshold: 0.1 });
            document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

            let chartInst = null;

            function calcular() {
                const nombre = document.getElementById('nombre').value;
                const factor = parseFloat(document.getElementById('depto').value);
                const kwh = parseFloat(document.getElementById('kwh').value) || 0;
                const acH = parseFloat(document.getElementById('ac').value) || 0;
                const pant = parseFloat(document.getElementById('pantallas').value) || 0;
                const elec = parseInt(document.getElementById('electrodomesticos').value) || 0;
                const ilum = parseFloat(document.getElementById('iluminacion').value) || 0;
                const sol = parseFloat(document.getElementById('paneles').value) || 0;

                const kAC = acH * 1.2 * 30;
                const kPant = pant * 0.12 * 8 * 30;
                const kElec = elec * 45;
                const kIlum = ilum * kwh * 0.15;
                const kOtros = Math.max(0, kwh - kAC - kPant - kElec - kIlum);
                const kReal = Math.max(0, kwh * (1 - sol));

                const cAC = kAC * factor;
                const cPant = kPant * factor;
                const cElec = kElec * factor;
                const cIlum = kIlum * factor;
                const cOtros = kOtros * factor;
                const cTotal = cAC + cPant + cElec + cIlum + cOtros;

                document.getElementById('resNombre').textContent = nombre;
                animarNum(document.getElementById('totalCO2'), cTotal);

                const lvl = document.getElementById('levelBadge');
                const ltxt = document.getElementById('levelText');
                lvl.className = 'level-badge';
                if (cTotal <= 220) { lvl.classList.add('level-low'); ltxt.textContent = 'Bajo impacto'; }
                else if (cTotal <= 440) { lvl.classList.add('level-mid'); ltxt.textContent = 'Impacto moderado'; }
                else { lvl.classList.add('level-high'); ltxt.textContent = 'Alto impacto'; }

                /* Barras */
                const vals = [kReal, kAC, kPant, kElec, kIlum];
                const co2s = [cTotal, cAC, cPant, cElec, cIlum];
                const mx = Math.max(...vals, 0.01);

                vals.forEach((v, i) => {
                    const bar = document.getElementById('bar' + (i + 1));
                    const bv = document.getElementById('bv' + (i + 1));
                    const pct = Math.max((v / mx) * 100, 2);
                    bar.style.width = '0%';
                    bar.classList.remove('on');
                    bv.textContent = co2s[i].toFixed(1) + ' kg';
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            bar.style.width = pct + '%';
                            bar.classList.add('on');
                        });
                    });
                });

                /* Comparación */
                const avg = 220;
                const compPct = Math.min((kReal / 440) * 100, 100);
                const compFill = document.getElementById('compFill');
                compFill.className = 'comp-fill';
                if (kReal <= avg * 0.7) compFill.classList.add('lo');
                else if (kReal <= avg * 1.2) compFill.classList.add('mid');
                else compFill.classList.add('hi');
                compFill.style.width = '0%';
                requestAnimationFrame(() => { compFill.style.width = compPct + '%'; });

                const msg = document.getElementById('compMsg');
                if (kReal === 0) {
                    msg.innerHTML = '<strong>Ingresa tu consumo</strong> para ver cómo te comparas con el promedio nacional.';
                } else if (kReal < avg * 0.7) {
                    msg.innerHTML = `<strong>¡Por debajo del promedio!</strong> Con ${kReal.toFixed(0)} kWh estás consumiendo un ${(100 - (kReal / avg * 100)).toFixed(0)}% menos que el promedio salvadoreño. ¡Bien hecho!`;
                } else if (kReal <= avg * 1.2) {
                    msg.innerHTML = `<strong>Cerca del promedio.</strong> Con ${kReal.toFixed(0)} kWh estás cerca del promedio nacional (220 kWh). Pequeños cambios pueden marcar la diferencia.`;
                } else {
                    msg.innerHTML = `<strong>Por encima del promedio.</strong> Con ${kReal.toFixed(0)} kWh superas el promedio nacional. Revisa tu consumo de A/C y electrodomésticos.`;
                }

                /* Chart */
                const ctx = document.getElementById('energyChart').getContext('2d');
                if (chartInst) chartInst.destroy();
                chartInst = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: ['A/C', 'Pantallas', 'Electrodomésticos', 'Iluminación', 'Otros'],
                        datasets: [{
                            data: co2s.map(c => c.toFixed(1)),
                            backgroundColor: ['rgba(66,165,245,.7)', 'rgba(255,167,38,.7)', 'rgba(120,144,156,.7)', 'rgba(239,83,80,.7)', 'rgba(144,164,174,.7)'],
                            borderColor: ['#42a5f5', '#ffa726', '#78909c', '#ef5350', '#90a4ae'],
                            borderWidth: 2,
                            hoverOffset: 8
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        cutout: '60%',
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    padding: 14,
                                    font: { size: 11, family: 'Inter' },
                                    usePointStyle: true,
                                    pointStyle: 'circle',
                                    color: '#6b7280'
                                }
                            },
                            tooltip: {
                                backgroundColor: '#fff',
                                padding: 10,
                                cornerRadius: 8,
                                titleColor: '#1f2937',
                                bodyColor: '#6b7280',
                                borderColor: '#e5e7eb',
                                borderWidth: 1,
                                titleFont: { size: 12, weight: '600', family: 'Inter' },
                                bodyFont: { size: 11, family: 'Inter' },
                                callbacks: {
                                    label: function (c) { return c.label + ': ' + c.raw + ' kg CO₂'; }
                                }
                            }
                        },
                        animation: { animateScale: true, animateRotate: true, duration: 1000 }
                    }
                });

                /* Guardar en BD */
                guardarUso(
                    nombre, 
                    "Huella Energética", 
                    cTotal.toFixed(2));

                /* Mostrar */
                const res = document.getElementById('resultados');
                res.classList.remove('show');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        res.classList.add('show');
                        res.scrollIntoView({ behavior: 'smooth' });
                    });
                });
            }

            function animarNum(el, target) {
                const dur = 1000;
                const start = performance.now();
                (function tick(now) {
                    const p = Math.min((now - start) / dur, 1);
                    el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(1);
                    if (p < 1) requestAnimationFrame(tick);
                })(start);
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

        async function generarPDF() {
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
        const pdf = new jsPDF('p', 'mm', 'a4');
        const W = 210, M = 20, CW = W - M * 2;
        let y = 0;

        /* ── Recalcular datos para el PDF ── */
        const nombre = document.getElementById('nombre').value || 'Sin nombre';
        const factor = parseFloat(document.getElementById('depto').value) || 0;
        const kwh = parseFloat(document.getElementById('kwh').value) || 0;
        const acH = parseFloat(document.getElementById('ac').value) || 0;
        const pant = parseFloat(document.getElementById('pantallas').value) || 0;
        const elec = parseInt(document.getElementById('electrodomesticos').value) || 0;
        const ilum = parseFloat(document.getElementById('iluminacion').value) || 0;
        const sol = parseFloat(document.getElementById('paneles').value) || 0;

        const kAC = acH * 1.2 * 30;
        const kPant = pant * 0.12 * 8 * 30;
        const kElec = elec * 45;
        const kIlum = ilum * kwh * 0.15;
        const kOtros = Math.max(0, kwh - kAC - kPant - kElec - kIlum);
        const kReal = Math.max(0, kwh * (1 - sol));

        const cAC = kAC * factor;
        const cPant = kPant * factor;
        const cElec = kElec * factor;
        const cIlum = kIlum * factor;
        const cOtros = kOtros * factor;
        const cTotal = cAC + cPant + cElec + cIlum + cOtros;

        /* Determinar nivel */
        const levelText = document.getElementById('levelText').textContent;
        let bCol, bBg;
        if (levelText.includes('Bajo'))           { bCol = [22, 163, 74];  bBg = [220, 252, 231]; }
        else if (levelText.includes('oderado'))   { bCol = [217, 119, 6];  bBg = [254, 243, 199]; }
        else                                      { bCol = [220, 38, 38];  bBg = [254, 226, 226]; }

        /* ════════ BARRA VERDE SUPERIOR ════════ */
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
        pdf.text('Reporte de Huella Energ\u00E9tica', M, y + 7);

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
        pdf.text('TOTAL DE CO\u2082 EMITIDO', M + 10, y + 11);

        pdf.setFontSize(30);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(6, 78, 59);
        pdf.text(cTotal.toFixed(1) + ' kg', M + 10, y + 30);

        /* Badge de nivel */
        const bW = 48, bX = W - M - bW - 8;
        pdf.setFillColor(...bBg);
        pdf.roundedRect(bX, y + 12, bW, 16, 8, 8, 'F');
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...bCol);
        pdf.text(levelText, bX + bW / 2, y + 21.5, { align: 'center' });

        y += 50;

        /* ════════ LÍNEA DE CONSUMO vs PROMEDIO ════════ */
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('CONSUMO vs PROMEDIO NACIONAL', M, y);
        y += 8;

        const avg = 220;
        const compMax = Math.max(kReal * 1.4, 350);
        const compBarW = CW - 10;
        const compBarH = 7;
        const compFillW = Math.min((kReal / compMax) * compBarW, compBarW);
        const compAvgW = (avg / compMax) * compBarW;

        pdf.setFillColor(243, 244, 246);
        pdf.roundedRect(M, y, compBarW, compBarH, 3, 3, 'F');

        if (compFillW > 0) {
            let fCol;
            if (kReal <= avg * 0.7) fCol = [22, 163, 74];
            else if (kReal <= avg * 1.2) fCol = [217, 119, 6];
            else fCol = [220, 38, 38];
            pdf.setFillColor(...fCol);
            pdf.roundedRect(M, y, Math.max(compFillW, 2), compBarH, 3, 3, 'F');
        }

        pdf.setDrawColor(217, 119, 6);
        pdf.setLineWidth(0.8);
        pdf.line(M + compAvgW, y - 3, M + compAvgW, y + compBarH + 3);

        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(217, 119, 6);
        pdf.text('220 kWh (promedio SV)', M + compAvgW, y - 5, { align: 'center' });

        /* Etiqueta del usuario */
        if (kReal > 0) {
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(55, 65, 81);
            const userLabelX = Math.min(compFillW, compBarW - 10);
            pdf.text(kReal.toFixed(0) + ' kWh', M + userLabelX, y + compBarH + 6, { align: 'center' });
        }

        y += compBarH + 16;

        /* ════════ DESGLOSE POR CATEGORÍA ════════ */
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('DESGLOSE POR CATEGOR\u00CDA', M, y);
        y += 8;

        const cats = [
            { n: 'Aire Acondicionado', val: cAC,  c: [66, 165, 245]  },
            { n: 'Pantallas',          val: cPant, c: [255, 167, 38]  },
            { n: 'Electrodom\u00E9sticos', val: cElec, c: [120, 144, 156] },
            { n: 'Iluminaci\u00F3n',   val: cIlum, c: [239, 83, 80]   },
            { n: 'Otros',              val: cOtros, c: [144, 164, 174] }
        ];

        let maxV = 0;
        cats.forEach(c => { if (c.val > maxV) maxV = c.val; });
        if (maxV === 0) maxV = 1;

        cats.forEach(cat => {
            const barMax = CW - 62;

            pdf.setFontSize(9.5);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(55, 65, 81);
            pdf.text(cat.n, M, y + 4);

            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(31, 41, 55);
            pdf.text(cat.val.toFixed(1) + ' kg', W - M, y + 4, { align: 'right' });

            y += 7;
            pdf.setFillColor(243, 244, 246);
            pdf.roundedRect(M, y, barMax, 5, 2.5, 2.5, 'F');

            const bw = Math.max((cat.val / maxV) * barMax, 2);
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
            pdf.text((maxV * g / 4).toFixed(1), M - 3, gy + 1, { align: 'right' });
        }

        const shortNames = ['A/C', 'Pantallas', 'Electro.', 'Ilumin.', 'Otros'];

        cats.forEach((cat, i) => {
            const bx = M + gap + i * (singleBarW + gap);
            const bh = Math.max((cat.val / maxV) * chartH, 2);
            const by = y + chartH - bh;

            pdf.setFillColor(...cat.c);
            pdf.roundedRect(bx, by, singleBarW, bh, 2, 2, 'F');

            if (cat.val > 0) {
                pdf.setFontSize(7);
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(55, 65, 81);
                pdf.text(cat.val.toFixed(1), bx + singleBarW / 2, by - 2, { align: 'center' });
            }

            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(107, 114, 128);
            pdf.text(shortNames[i], bx + singleBarW / 2, y + chartH + 5, { align: 'center' });
        });

        y += chartH + 16;

        /* ════════ DISTRIBUCIÓN PORCENTUAL ════════ */
        if (y > 210) { pdf.addPage(); y = 20; }

        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('DISTRIBUCI\u00D3N PORCENTUAL', M, y);
        y += 8;

        cats.forEach(cat => {
            const pct = cTotal > 0 ? ((cat.val / cTotal) * 100).toFixed(1) : '0.0';

            const pctBarW = CW - 50;
            pdf.setFillColor(243, 244, 246);
            pdf.roundedRect(M + 40, y - 2.5, pctBarW, 5, 2.5, 2.5, 'F');

            const fillW = Math.max((parseFloat(pct) / 100) * pctBarW, 1);
            pdf.setFillColor(...cat.c);
            pdf.roundedRect(M + 40, y - 2.5, fillW, 5, 2.5, 2.5, 'F');

            pdf.setFontSize(9);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(55, 65, 81);
            pdf.text(cat.n, M, y + 1);

            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(31, 41, 55);
            pdf.text(pct + '%', W - M, y + 1, { align: 'right' });

            y += 10;
        });

        y += 6;

        /* ════════ DATOS DE CONSUMO (kWh) ════════ */
        if (y > 225) { pdf.addPage(); y = 20; }

        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('DATOS DE CONSUMO ENERG\u00C9TICO', M, y);
        y += 8;

        const kwhData = [
            { n: 'Consumo declarado',       v: kwh.toFixed(0) + ' kWh/mes' },
            { n: 'Ahorro por paneles solares', v: sol > 0 ? (sol * 100).toFixed(0) + '% (' + (kwh * sol).toFixed(0) + ' kWh)' : 'No aplica' },
            { n: 'Consumo ajustado',         v: kReal.toFixed(0) + ' kWh/mes' },
            { n: 'A/C estimado',             v: kAC.toFixed(0) + ' kWh/mes' },
            { n: 'Pantallas estimado',       v: kPant.toFixed(0) + ' kWh/mes' },
            { n: 'Electrodom\u00E9sticos estimado', v: kElec.toFixed(0) + ' kWh/mes' },
            { n: 'Iluminaci\u00F3n estimada', v: kIlum.toFixed(0) + ' kWh/mes' },
            { n: 'Otros',                    v: kOtros.toFixed(0) + ' kWh/mes' }
        ];

        kwhData.forEach((item, idx) => {
            if (idx % 2 === 0) {
                pdf.setFillColor(249, 250, 251);
                pdf.rect(M, y - 4, CW, 9, 'F');
            }

            pdf.setFontSize(9);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(107, 114, 128);
            pdf.text(item.n, M + 4, y + 1);

            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(31, 41, 55);
            pdf.text(item.v, W - M - 4, y + 1, { align: 'right' });

            y += 9;
        });

        y += 6;

        /* ════════ MENSAJE DE COMPARACIÓN ════════ */
        if (y > 230) { pdf.addPage(); y = 20; }

        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('TU COMPARACI\u00D3N CON EL PROMEDIO', M, y);
        y += 8;

        pdf.setFillColor(249, 250, 251);
        pdf.roundedRect(M, y, CW, 22, 3, 3, 'F');

        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(75, 85, 99);

        let compMsgText;
        if (kReal === 0) {
            compMsgText = 'Ingresa tu consumo para ver c\u00F3mo te comparas con el promedio nacional.';
        } else if (kReal < avg * 0.7) {
            compMsgText = '\u00A1Por debajo del promedio! Con ' + kReal.toFixed(0) + ' kWh est\u00E1s consumiendo un ' + (100 - (kReal / avg * 100)).toFixed(0) + '% menos que el promedio salvadore\u00F1o. \u00A1Bien hecho!';
        } else if (kReal <= avg * 1.2) {
            compMsgText = 'Cerca del promedio. Con ' + kReal.toFixed(0) + ' kWh est\u00E1s cerca del promedio nacional (220 kWh). Peque\u00F1os cambios pueden marcar la diferencia.';
        } else {
            compMsgText = 'Por encima del promedio. Con ' + kReal.toFixed(0) + ' kWh superas el promedio nacional. Revisa tu consumo de A/C y electrodom\u00E9sticos.';
        }

        pdf.text(pdf.splitTextToSize(compMsgText, CW - 16), M + 8, y + 6);

        y += 32;

        /* ════════ RECOMENDACIONES ════════ */
        if (y > 220) { pdf.addPage(); y = 20; }

        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text('RECOMENDACIONES PARA REDUCIR TU HUELLA', M, y);
        y += 8;

        const recs = [
            'Ajusta el termostato del A/C a 24\u201326 \u00B0C para reducir hasta un 30 % el consumo energ\u00E9tico sin sacrificar confort.',
            'Apaga pantallas y equipos que no est\u00E9s usando; el consumo en standby puede sumar hasta un 10 % del total.',
            'Reemplaza bombillas incandescentes por LED \u2014 consumen hasta un 80 % menos con la misma luminosidad.',
            'Considera paneles solares: cada kWh solar evita aproximadamente 0.4 kg de CO\u2082 al mes en El Salvador.',
            'Desconecta cargadores y transformadores cuando no est\u00E9n en uso para evitar el consumo fantasma.',
            'Usa electrodom\u00E9sticos de alta eficiencia energ\u00E9tica (etiqueta A+) y evita abrir innecesariamente el refrigerador.'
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
        const ctxLine = 'El promedio de consumo el\u00E9ctrico residencial en El Salvador es de aproximadamente 220 kWh al mes. Gracias a su matriz energ\u00E9tica renovable (geotermia e hidroel\u00E9ctrica), el factor de emisi\u00F3n es bajo, pero el uso eficiente sigue siendo clave para reducir costos y emisiones.';
        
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
            pdf.text('Huella Energ\u00E9tica - UtecVerde', M, 290);
            pdf.text('P\u00E1gina ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

            pdf.setFillColor(16, 185, 129);
            pdf.rect(0, 293, W, 4, 'F');
        }

        /* ── Cerrar loader y descargar ── */
        document.body.removeChild(loader);
        pdf.save('HuellaEnergetica.pdf');

    } catch (error) {
        console.error("Error al generar el PDF:", error);
        alert("Hubo un error al cargar las imágenes. Asegúrate de que las rutas de los 3 logos en la carpeta '../img/' sean correctas.");
        document.body.removeChild(loader);
    }
}