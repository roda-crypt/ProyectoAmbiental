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

        function generarPDF() {
        /* ── Loader visual ── */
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

        /* ── Capturar SOLO la gráfica en alta resolución ── */
        html2canvas(document.getElementById('energyChart'), {
            backgroundColor: '#ffffff',
            scale: 3,
            logging: false
        }).then(chartImg => {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const W = 210, M = 20, CW = W - M * 2;
            let y = 0;

            /* ════════ ENCABEZADO ════════ */
            pdf.setFillColor(16, 185, 129);
            pdf.rect(0, 0, W, 4, 'F');

            y = 16;
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(24);
            pdf.setTextColor(16, 185, 129);
            pdf.text('UtecVerde', M, y);

            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(107, 114, 128);
            pdf.text('Reporte de Huella Energética', M, y + 7);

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
            pdf.text('TOTAL DE CO\u2082 EMITIDO', M + 10, y + 11);

            const totalCO2 = document.getElementById('totalCO2').textContent;
            pdf.setFontSize(30);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(6, 78, 59);
            pdf.text(totalCO2 + ' kg', M + 10, y + 30);

            /* Badge de nivel */
            const levelText = document.getElementById('levelText').textContent;
            let bCol, bBg;
            if (levelText.includes('Bajo'))      { bCol = [22,163,74];  bBg = [220,252,231]; }
            else if (levelText.includes('oderado')) { bCol = [217,119,6]; bBg = [254,243,199]; }
            else                                   { bCol = [220,38,38]; bBg = [254,226,226]; }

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
                { n:'Aire Acondicionado', id:'bv1', c:[66,165,245]  },
                { n:'Pantallas',         id:'bv2', c:[255,167,38]  },
                { n:'Electrodomésticos',  id:'bv3', c:[120,144,156] },
                { n:'Iluminación',       id:'bv4', c:[239,83,80]   },
                { n:'Otros',             id:'bv5', c:[144,164,174] }
            ];

            let maxV = 0;
            cats.forEach(c => { const v = parseFloat(document.getElementById(c.id).textContent)||0; if(v>maxV) maxV=v; });
            if (maxV === 0) maxV = 1;

            cats.forEach(cat => {
                const val = parseFloat(document.getElementById(cat.id).textContent) || 0;
                const barMax = CW - 62;

                /* Etiqueta */
                pdf.setFontSize(9.5);
                pdf.setFont('helvetica', 'normal');
                pdf.setTextColor(55, 65, 81);
                pdf.text(cat.n, M, y + 4);

                /* Valor */
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(31, 41, 55);
                pdf.text(val.toFixed(1) + ' kg', W - M, y + 4, { align: 'right' });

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

            /* ════════ GRÁFICA ════════ */
            if (y > 195) { pdf.addPage(); y = 20; }

            y += 4;
            pdf.setFontSize(8);
            pdf.setTextColor(156, 163, 175);
            pdf.text('DISTRIBUCIÓN DE EMISIONES', M, y);
            y += 6;

            const cSize = 82;
            pdf.addImage(chartImg.toDataURL('image/png'), 'PNG', (W - cSize) / 2, y, cSize, cSize);
            y += cSize + 8;

            /* ════════ COMPARACIÓN ════════ */
            if (y > 228) { pdf.addPage(); y = 20; }

            pdf.setFontSize(8);
            pdf.setTextColor(156, 163, 175);
            pdf.text('COMPARACIÓN CON EL PROMEDIO NACIONAL', M, y);
            y += 7;

            const compTxt = document.getElementById('compMsg').textContent;
            pdf.setFontSize(9.5);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(55, 65, 81);
            pdf.text(pdf.splitTextToSize(compTxt, CW), M, y);
            y += pdf.splitTextToSize(compTxt, CW).length * 4.5 + 10;

            /* ════════ RECOMENDACIONES ════════ */
            if (y > 225) { pdf.addPage(); y = 20; }

            pdf.setFontSize(8);
            pdf.setTextColor(156, 163, 175);
            pdf.text('RECOMENDACIONES PARA REDUCIR TU HUELLA', M, y);
            y += 8;

            const recs = [
                'Ajusta el termostato del A/C a 24–26 °C para reducir hasta un 30 % el consumo energético.',
                'Apaga pantallas y equipos que no estés usando; el consumo en standby puede sumar hasta un 10 % del total.',
                'Reemplaza bombillas incandescentes por LED — consumen hasta un 80 % menos con la misma luminosidad.',
                'Considera paneles solares: cada kWh solar evita aproximadamente 0.4 kg de CO₂ al mes.',
                'Desconecta cargadores y transformadores cuando no estén en uso para evitar el consumo fantasma.',
                'Usa electrodomésticos de alta eficiencia energética (etiqueta A+) y evita abrir innecesariamente el refrigerador.'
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
                pdf.text('Página ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

                pdf.setFillColor(16, 185, 129);
                pdf.rect(0, 293, W, 4, 'F');
            }

            /* ── Cerrar loader y descargar ── */
            document.body.removeChild(loader);
            pdf.save('HuellaEnergetica.pdf');

        }).catch(err => {
            console.error('Error generando PDF:', err);
            const ld = document.getElementById('pdfLoader');
            if (ld) ld.remove();
        });
    }