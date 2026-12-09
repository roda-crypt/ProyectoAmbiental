document.addEventListener('DOMContentLoaded', function () {
    // --- Variables Globales ---
    let userName = '';
    let userResults = {}; // Para almacenar los datos del usuario
    let myChart = null; // Para almacenar la instancia del gráfico

    // --- Elementos del DOM ---
    const welcomeScreen = document.getElementById('welcomeScreen');
    const welcomeForm = document.getElementById('welcomeForm');
    const calculatorWrapper = document.getElementById('calculatorWrapper');
    const greetingMessage = document.getElementById('greetingMessage');
    const form = document.getElementById('carbon-form');
    const resultsPanel = document.getElementById('results-panel');
    const panels = document.querySelectorAll('.form-panel');
    const stepIndicators = document.querySelectorAll('.step');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const resetBtn = document.getElementById('resetBtn');
    const pdfContent = document.getElementById('pdf-content');
    
    let currentStep = 0;

    // --- Lógica de la Pantalla de Bienvenida ---
    welcomeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('userName');
        if (nameInput.value.trim() === '') {
            nameInput.style.borderColor = 'var(--accent)';
            return;
        }
        userName = nameInput.value.trim();
        welcomeScreen.style.display = 'none';
        calculatorWrapper.classList.add('active');
        greetingMessage.textContent = `¡Hola, ${userName}! Vamos a calcular tu huella de carbono en El Salvador.`;
    });

    // --- Navegación de Pasos ---
    function showStep(n) {
        panels[currentStep].classList.remove('active');
        stepIndicators[currentStep].classList.remove('active');
        stepIndicators[currentStep].classList.add('completed');

        currentStep = n;

        panels[currentStep].classList.add('active');
        stepIndicators[currentStep].classList.add('active');

        prevBtn.style.display = currentStep === 0 ? 'none' : 'inline-block';
        nextBtn.textContent = currentStep === panels.length - 1 ? 'Calcular mi Huella' : 'Siguiente';
    }

    function nextPrev(n) {
        if (n === 1 && !validateForm()) return false;
        
        if (currentStep + n >= panels.length) {
            calculateAndShowResults();
            return;
        }
        
        showStep(currentStep + n);
    }

    function validateForm() {
        const currentPanel = panels[currentStep];
        const numberInputs = currentPanel.querySelectorAll('input[type="number"]');
        const radioInputs = currentPanel.querySelectorAll('input[type="radio"]');
        let isValid = true;
        
        numberInputs.forEach(input => {
            if (input.value === '' || isNaN(input.value) || input.value < 0) {
                input.style.borderColor = 'var(--accent)';
                isValid = false;
            } else {
                input.style.borderColor = '#e0e0e0';
            }
        });
        
        const radioGroups = {};
        radioInputs.forEach(input => {
            if (!radioGroups[input.name]) radioGroups[input.name] = false;
            if (input.checked) radioGroups[input.name] = true;
        });
        
        for (const groupName in radioGroups) {
            if (!radioGroups[groupName]) {
                isValid = false;
                const groupLabel = currentPanel.querySelector(`input[name="${groupName}"]`).closest('.form-group').querySelector('label');
                if (groupLabel) groupLabel.style.color = 'var(--accent)';
            } else {
                const groupLabel = currentPanel.querySelector(`input[name="${groupName}"]`).closest('.form-group').querySelector('label');
                if (groupLabel) groupLabel.style.color = 'var(--secondary)';
            }
        }
        
        if (!isValid) {
            alert('Por favor, completa todos los campos correctamente.');
        }
        
        return isValid;
    }

    // --- Cálculo y Resultados ---
    function calculateAndShowResults() {
        form.style.display = 'none';
        document.querySelector('.progress-stepper').style.display = 'none';
        greetingMessage.style.display = 'none';
        resultsPanel.classList.add('active');

        // Obtener valores
        const carKm = parseFloat(document.getElementById('car-km').value) || 0;
        const carType = document.querySelector('input[name="car-type"]:checked')?.value || 'ninguno';
        const publicKm = parseFloat(document.getElementById('public-transport').value) || 0;
        const electricity = parseFloat(document.getElementById('electricity').value) || 0;
        const peopleHome = parseFloat(document.getElementById('people-home').value) || 1;
        const solar = document.querySelector('input[name="solar"]:checked')?.value || 'no';
        const diet = document.querySelector('input[name="diet"]:checked')?.value || 'carnivoro';
        const localFood = document.querySelector('input[name="local-food"]:checked')?.value || 'a-veces';
        const clothes = document.querySelector('input[name="clothes"]:checked')?.value || 'trimestral';
        const recycle = document.querySelector('input[name="recycle"]:checked')?.value || 'a-veces';

        // Factores de emisión AJUSTADOS PARA EL SALVADOR (kg CO2e / unidad)
        const factors = {
            transport: { gasolina: 0.21,
                         diesel: 0.17,
                         hibrido: 0.10, 
                         public: 0.04 }, 
            energy: { electricity: 0.18 }, 
            food: { carnivoro: 1.2, 
                    ocasional: 0.9,
                    vegetariano: 0.6,
                    vegano: 0.5 }, 
            consumption: {
                clothes: { mensual: 0.5, trimestral: 0.3, anual: 0.2, 'casi-nunca': 0.1 },
                recycle: { siempre: -0.3, 'a-veces': -0.1, nunca: 0 }
            }
        };
        
        // Cálculos
        let transportEmissions = (carType !== 'ninguno' ? (carKm * 52) * factors.transport[carType] : 0) + (publicKm * 52) * factors.transport.public;
        let energyEmissions = ((electricity * 12) / peopleHome) * factors.energy.electricity * (solar === 'si' ? 0.3 : 1);
        let foodEmissions = factors.food[diet] * 1000 * (localFood === 'nunca' ? 1.2 : 1);
        let consumptionEmissions = (factors.consumption.clothes[clothes] * 1000) + (factors.consumption.recycle[recycle] * 1000);

        const totalKg = transportEmissions + energyEmissions + foodEmissions + consumptionEmissions;
        const totalTonnes = totalKg / 1000;

        // --- Calcular los porcentajes ---
        const transportPercent = totalTonnes > 0 ? ((transportEmissions / 1000) / totalTonnes * 100).toFixed(1) : 0;
        const energyPercent = totalTonnes > 0 ? ((energyEmissions / 1000) / totalTonnes * 100).toFixed(1) : 0;
        const foodPercent = totalTonnes > 0 ? ((foodEmissions / 1000) / totalTonnes * 100).toFixed(1) : 0;
        const consumptionPercent = totalTonnes > 0 ? ((consumptionEmissions / 1000) / totalTonnes * 100).toFixed(1) : 0;

        // Guardar todos los datos para el PDF
        userResults = {
            name: userName,
            total: totalTonnes.toFixed(2),
            answers: {
                'Vehículo': carType === 'ninguno' ? 'No conduce' : `${carKm} km/semana (${carType})`,
                'Transporte Público': `${publicKm} km/semana`,
                'Electricidad': `${electricity} kWh/mes (${peopleHome} personas en casa)`,
                'Energía Solar': solar === 'si' ? 'Sí' : 'No',
                'Dieta': diet,
                'Productos Locales': localFood,
                'Frecuencia de Compra de Ropa': clothes,
                'Reciclaje': recycle
            },
            chartData: {
                labels: ['Transporte', 'Energía', 'Alimentación', 'Consumo'],
                data: [
                    (transportEmissions / 1000).toFixed(2),
                    (energyEmissions / 1000).toFixed(2),
                    (foodEmissions / 1000).toFixed(2),
                    (consumptionEmissions / 1000).toFixed(2)
                ],
                percentages: [transportPercent, energyPercent, foodPercent, consumptionPercent]
            }
        };

        // Animar el número del resultado
        animateValue('total-co2', 0, totalTonnes, 2000);

        // Crear gráfico
        const ctx = document.getElementById('resultsChart').getContext('2d');
        if (myChart) myChart.destroy();
        myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: userResults.chartData.labels,
                datasets: [{
                    data: userResults.chartData.data,
                    backgroundColor: [
                        'rgba(231, 111, 81, 0.8)', 
                        'rgba(42, 157, 143, 0.8)', 
                        'rgba(38, 70, 83, 0.8)',   
                        'rgba(244, 162, 97, 0.8)'  
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom', labels: { padding: 20 } },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + ' t CO₂e/año';
                            }
                        }
                    }
                }
            }
        });

        // --- Generar consejos PERSONALIZADOS PARA EL SALVADOR ---
        const tipsList = document.getElementById('tips-list');
        let tips = [];
        if (transportEmissions > 1000) tips.push('Considera usar más la red de transporte público (busetas) o caminar para trayectos cortos. ¡Es económico y bueno para el planeta!');
        if (energyEmissions > 800) tips.push('¡Cambia tus focos a LED! Aunque en El Salvador la electricidad es más limpia, ahorrar energía siempre ayuda a tu bolsillo y al país.');
        if (energyEmissions <= 800) tips.push('¡Felicidades! Tu consumo de energía es bajo. Aprovecha la matriz energética limpia de El Salvador, pero sigue buscando maneras de ser más eficiente.');
        if (diet === 'carnivoro') tips.push('La producción de carne tiene un alto impacto. Intenta incluir más platos tradicionales a base de frijoles, lentejas o pollo para reducir tu huella.');
        if (clothes === 'mensual') tips.push('Explora los mercados de ropa de segunda mano. La moda rápida genera una enorme cantidad de emisiones y residuos.');
        if (recycle === 'nunca' || recycle === 'a-veces') tips.push('¡Infórmate sobre los programas de reciclaje de tu municipio! Separar tus residuos es uno de los pasos más fáciles y efectivos que puedes dar.');
        if(tips.length === 0) tips.push('¡Estás haciendo un gran trabajo! Sigue buscando formas de reducir tu impacto y comparte tus conocimientos con amigos y familia.');
        
        userResults.tips = tips; 
        tipsList.innerHTML = tips.map(tip => `<li>${tip}</li>`).join('');

        // ===============================
        // GUARDAR EN BASE DE DATOS
        // ===============================
        if (typeof guardarUso === "function") {
            guardarUso(userName, "Huella de Carbono", totalTonnes.toFixed(2));
        } else {
            console.error("guardarUso no está disponible");
        }
    }
    
    // --- Lógica de Generación de PDF ---

    // Función mejorada para cargar imágenes (las convierte a Base64 para evitar errores en jsPDF)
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

    downloadPdfBtn.addEventListener('click', async () => {

        /* ── Loader ── */
        const loader = document.createElement('div');
        loader.id = 'pdfLoader';
        loader.innerHTML = '<div class="ld-spin"></div><p>Generando tu reporte PDF...</p>';
        Object.assign(loader.style, {
            position: 'fixed', inset: '0', background: 'rgba(0,0,0,.6)', display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            zIndex: '9999', color: '#fff', fontFamily: 'Inter, sans-serif', gap: '14px'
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

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        // Cargar los 3 logos  
        try {
            const logoUtec = await cargarImagen('../img/LOGO comercial horizontal color.png');
            const logoUtecVerde = await cargarImagen('../img/utecverde.png');
            const logoTercero = await cargarImagen('../img/UTEC con ciencia.png'); 

            const W = 210, M = 20, CW = W - M * 2;
            let y = 0;

            const totalVal = parseFloat(userResults.total) || 0;

            /* Determinar nivel */
            let levelLabel, levelDesc, bCol, bBg;
            if (totalVal <= 1.0) {
                levelLabel = 'Bajo impacto';
                levelDesc = 'Por debajo del promedio salvadore\u00F1o. \u00A1Excelente!';
                bCol = [22, 163, 74]; bBg = [220, 252, 231];
            } else if (totalVal <= 2.0) {
                levelLabel = 'Impacto moderado';
                levelDesc = 'Cerca del promedio. Hay margen de mejora.';
                bCol = [217, 119, 6]; bBg = [254, 243, 199];
            } else {
                levelLabel = 'Alto impacto';
                levelDesc = 'Significativamente arriba del promedio nacional.';
                bCol = [220, 38, 38]; bBg = [254, 226, 226];
            }

            /* ════════ BARRA VERDE SUPERIOR ════════ */
            doc.setFillColor(16, 185, 129);
            doc.rect(0, 0, W, 4, 'F');

            /* ════════ ENCABEZADO ════════ */
            y = 16;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(24);
            doc.setTextColor(16, 185, 129);
            doc.text('UtecVerde', M, y);

            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(107, 114, 128);
            doc.text('Reporte de Huella de Carbono', M, y + 7);

            y += 16;
            doc.setDrawColor(229, 231, 235);
            doc.setLineWidth(0.5);
            doc.line(M, y, W - M, y);

            /* ════════ DATOS DEL USUARIO ════════ */
            y += 10;
            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('USUARIO', M, y);

            y += 6;
            const fecha = new Date().toLocaleDateString('es-SV', {
                year: 'numeric', month: 'long', day: 'numeric'
            });

            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(31, 41, 55);
            doc.text(userResults.name, M, y);

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(107, 114, 128);
            doc.text(fecha, W - M, y, { align: 'right' });

            /* ════════ TARJETA PRINCIPAL ════════ */
            y += 14;
            doc.setFillColor(240, 253, 244);
            doc.roundedRect(M, y, CW, 40, 4, 4, 'F');

            doc.setFontSize(8);
            doc.setTextColor(16, 185, 129);
            doc.text('TOTAL DE CO\u2082 EMITIDO (TONELADAS)', M + 10, y + 11);

            doc.setFontSize(30);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(6, 78, 59);
            doc.text(userResults.total + ' Ton', M + 10, y + 30);

            /* Badge de nivel */
            const bW = 48, bX = W - M - bW - 8;
            doc.setFillColor(...bBg);
            doc.roundedRect(bX, y + 12, bW, 16, 8, 8, 'F');
            doc.setFontSize(8);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...bCol);
            doc.text(levelLabel, bX + bW / 2, y + 21.5, { align: 'center' });

            y += 50;

            /* ════════ LÍNEA DE COMPARACIÓN ════════ */
            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('COMPARACI\u00D3N CON PROMEDIO NACIONAL', M, y);
            y += 8;

            const compMax = Math.max(totalVal * 1.4, 2.5);
            const compBarW = CW - 10;
            const compBarH = 7;
            const compFillW = Math.min((totalVal / compMax) * compBarW, compBarW);
            const compAvgW = (1.27 / compMax) * compBarW;

            doc.setFillColor(243, 244, 246);
            doc.roundedRect(M, y, compBarW, compBarH, 3, 3, 'F');

            if (compFillW > 0) {
                doc.setFillColor(16, 185, 129);
                doc.roundedRect(M, y, Math.max(compFillW, 2), compBarH, 3, 3, 'F');
            }

            doc.setDrawColor(217, 119, 6);
            doc.setLineWidth(0.8);
            doc.line(M + compAvgW, y - 3, M + compAvgW, y + compBarH + 3);

            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(217, 119, 6);
            doc.text('1.27 Ton (promedio SV)', M + compAvgW, y - 5, { align: 'center' });

            y += compBarH + 14;

            /* ════════ DESGLOSE POR CATEGORÍA ════════ */
            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('DESGLOSE POR CATEGOR\u00CDA', M, y);
            y += 8;

            const cats = [
                { n: 'Transporte',    val: parseFloat(userResults.chartData.data[0]) || 0, c: [231, 111, 81]  },
                { n: 'Energ\u00EDa',  val: parseFloat(userResults.chartData.data[1]) || 0, c: [42, 157, 143]  },
                { n: 'Alimentaci\u00F3n', val: parseFloat(userResults.chartData.data[2]) || 0, c: [38, 70, 83]   },
                { n: 'Consumo',       val: parseFloat(userResults.chartData.data[3]) || 0, c: [244, 162, 97]  }
            ];

            let maxV = 0;
            cats.forEach(c => { if (c.val > maxV) maxV = c.val; });
            if (maxV === 0) maxV = 1;

            cats.forEach(cat => {
                const barMax = CW - 58;

                doc.setFontSize(9.5);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(55, 65, 81);
                doc.text(cat.n, M, y + 4);

                doc.setFont('helvetica', 'bold');
                doc.setTextColor(31, 41, 55);
                doc.text(cat.val.toFixed(2) + ' Ton', W - M, y + 4, { align: 'right' });

                y += 7;
                doc.setFillColor(243, 244, 246);
                doc.roundedRect(M, y, barMax, 5, 2.5, 2.5, 'F');

                const bw = Math.max((cat.val / maxV) * barMax, 2);
                doc.setFillColor(...cat.c);
                doc.roundedRect(M, y, bw, 5, 2.5, 2.5, 'F');

                y += 12;
            });

            /* ════════ GRÁFICA DE BARRAS VERTICALES ════════ */
            if (y > 175) { doc.addPage(); y = 20; }

            y += 4;
            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('VISUALIZACI\u00D3N COMPARATIVA', M, y);
            y += 10;

            const chartH = 60;
            const chartW = CW;
            const barCount = cats.length;
            const gap = 14;
            const singleBarW = (chartW - gap * (barCount + 1)) / barCount;

            doc.setDrawColor(229, 231, 235);
            doc.setLineWidth(0.3);
            doc.line(M, y + chartH, M + chartW, y + chartH);

            for (let g = 1; g <= 3; g++) {
                const gy = y + chartH - (chartH * g / 4);
                doc.setDrawColor(243, 244, 246);
                doc.line(M, gy, M + chartW, gy);
                doc.setFontSize(7);
                doc.setTextColor(156, 163, 175);
                doc.text((maxV * g / 4).toFixed(2), M - 3, gy + 1, { align: 'right' });
            }

            const shortNames = ['Transporte', 'Energ\u00EDa', 'Alimentos', 'Consumo'];

            cats.forEach((cat, i) => {
                const bx = M + gap + i * (singleBarW + gap);
                const bh = Math.max((cat.val / maxV) * chartH, 2);
                const by = y + chartH - bh;

                doc.setFillColor(...cat.c);
                doc.roundedRect(bx, by, singleBarW, bh, 2, 2, 'F');

                if (cat.val > 0) {
                    doc.setFontSize(7);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(55, 65, 81);
                    doc.text(cat.val.toFixed(2), bx + singleBarW / 2, by - 2, { align: 'center' });
                }

                doc.setFontSize(7);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(107, 114, 128);
                doc.text(shortNames[i], bx + singleBarW / 2, y + chartH + 5, { align: 'center' });
            });

            y += chartH + 16;

            /* ════════ RESUMEN DE RESPUESTAS ════════ */
            if (y > 210) { doc.addPage(); y = 20; }

            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('TUS RESPUESTAS', M, y);
            y += 8;

            const answers = userResults.answers;
            const answerKeys = Object.keys(answers);

            answerKeys.forEach((key, idx) => {
                if (idx % 2 === 0) {
                    doc.setFillColor(249, 250, 251);
                    doc.rect(M, y - 4, CW, 9, 'F');
                }

                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(107, 114, 128);
                doc.text(key, M + 4, y + 1);

                doc.setFont('helvetica', 'bold');
                doc.setTextColor(31, 41, 55);
                doc.text(String(answers[key]), W - M - 4, y + 1, { align: 'right' });

                y += 9;
            });

            y += 6;

            /* ════════ DISTRIBUCIÓN PORCENTUAL ════════ */
            if (y > 240) { doc.addPage(); y = 20; }

            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('DISTRIBUCI\u00D3N PORCENTUAL', M, y);
            y += 8;

            cats.forEach((cat, i) => {
                const pct = userResults.chartData.percentages[i];

                const pctBarW = CW - 50;
                doc.setFillColor(243, 244, 246);
                doc.roundedRect(M + 40, y - 2.5, pctBarW, 5, 2.5, 2.5, 'F');

                const fillW = Math.max((pct / 100) * pctBarW, 1);
                doc.setFillColor(...cat.c);
                doc.roundedRect(M + 40, y - 2.5, fillW, 5, 2.5, 2.5, 'F');

                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(55, 65, 81);
                doc.text(cat.n, M, y + 1);

                doc.setFont('helvetica', 'bold');
                doc.setTextColor(31, 41, 55);
                doc.text(pct + '%', W - M, y + 1, { align: 'right' });

                y += 10;
            });

            y += 6;

            /* ════════ CONSEJOS PERSONALIZADOS ════════ */
            if (y > 220) { doc.addPage(); y = 20; }

            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('CONSEJOS PERSONALIZADOS PARA TI', M, y);
            y += 8;

            userResults.tips.forEach(tip => {
                doc.setFillColor(16, 185, 129);
                doc.circle(M + 2.5, y - 0.8, 1.4, 'F');

                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(75, 85, 99);
                const rl = doc.splitTextToSize(tip, CW - 14);
                doc.text(rl, M + 9, y);
                y += rl.length * 4.2 + 5.5;
            });

            /* ════════ CONTEXTO INFORMATIVO (Arreglado y Dinámico) ════════ */
            if (y > 240) { doc.addPage(); y = 20; }

            y += 6;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const ctxLine = 'El promedio de huella de carbono en El Salvador es de aproximadamente 1.27 toneladas de CO\u2082e por persona al a\u00F1o, gracias en parte a su matriz energ\u00E9tica basada en fuentes renovables (geotermia e hidroel\u00E9ctrica). El promedio mundial es de 4.7 toneladas.';
            
            const splitCtx = doc.splitTextToSize(ctxLine, CW - 16); 
            const ctxLineHeight = 4; 
            const ctxPadTitle = 7;
            const ctxSpaceBetween = 4;
            const ctxPadBottom = 6;
            const ctxBoxHeight = ctxPadTitle + ctxSpaceBetween + (splitCtx.length * ctxLineHeight) + ctxPadBottom;

            doc.setFillColor(249, 250, 251);
            doc.roundedRect(M, y, CW, ctxBoxHeight, 3, 3, 'F');

            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('DATO DE CONTEXTO', M + 8, y + ctxPadTitle);

            doc.setFontSize(9);
            doc.setTextColor(75, 85, 99);
            doc.text(splitCtx, M + 8, y + ctxPadTitle + ctxSpaceBetween); 
            
            y += ctxBoxHeight + 6;

            /* ═══════════════════════════════════════
               SECCIÓN INSTITUCIONAL
            ════════════════════════════════════════ */
            if (y > 235) {
                doc.addPage();
                y = 30;
            } else {
                y += 15;
            }

            doc.setDrawColor(229, 231, 235);
            doc.setLineWidth(0.4);
            doc.line(M, y, W - M, y);

            y += 15;

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(75, 85, 99);
            doc.text('COMPROMETIDOS CON UN FUTURO SOSTENIBLE', W / 2, y, { align: 'center' });

            y += 10;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(156, 163, 175);
            doc.text('Este reporte forma parte de una iniciativa de educación ambiental.', W / 2, y, { align: 'center' });

            y += 12;

            // --- Logos (Ajustado para 3 logos) ---
            const logoWidth = 35; // Reducido un poco para que 3 quepan cómodamente
            const logoHeight = 25;
            const espacio = 12;   // Espacio entre cada logo

            // Calcular ancho total: 3 logos + 2 espacios intermedios
            const totalLogosWidth = (logoWidth * 3) + (espacio * 2);
            const inicioX = (W - totalLogosWidth) / 2;

            // Logo 1
            doc.addImage(logoUtec, 'PNG', inicioX, y, logoWidth, logoHeight);
            
            // Logo 2
            doc.addImage(logoUtecVerde, 'PNG', inicioX + logoWidth + espacio, y, logoWidth, logoHeight);
            
            // Logo 3
            doc.addImage(logoTercero, 'PNG', inicioX + 2 * (logoWidth + espacio), y, logoWidth, logoHeight);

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
                doc.text('Huella de Carbono - UtecVerde', M, 290);
                doc.text('P\u00E1gina ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

                doc.setFillColor(16, 185, 129);
                doc.rect(0, 293, W, 4, 'F');
            }

            document.body.removeChild(loader);
            doc.save(`Huella_de_Carbono_${userResults.name.replace(/\s+/g, '_')}.pdf`);

        } catch (error) {
            console.error("Error al generar el PDF:", error);
            alert("Hubo un error al cargar las imágenes. Asegúrate de que las rutas de los 3 logos en la carpeta '../img/' sean correctas.");
            document.body.removeChild(loader);
        }
    });

    // --- Funciones Auxiliares ---
    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        const range = end - start;
        const minTimer = 50;
        let stepTime = Math.abs(Math.floor(duration / range));
        stepTime = Math.max(stepTime, minTimer);
        const startTime = new Date().getTime();
        const endTime = startTime + duration;
        let timer;

        function run() {
            const now = new Date().getTime();
            const remaining = Math.max((endTime - now) / duration, 0);
            const value = Math.round(end - (remaining * range));
            obj.innerHTML = value.toFixed(2) + ' t';
            if (value == end) {
                clearInterval(timer);
            }
        }

        timer = setInterval(run, stepTime);
        run();
    }

    function resetApp() {
        resultsPanel.classList.remove('active');
        form.style.display = 'block';
        document.querySelector('.progress-stepper').style.display = 'flex';
        greetingMessage.style.display = 'block';
        
        currentStep = 0;
        userResults = {};
        
        form.reset();
        
        stepIndicators.forEach((indicator, index) => {
            indicator.classList.remove('active', 'completed');
            if (index === 0) indicator.classList.add('active');
        });
        
        panels.forEach((panel, index) => {
            panel.classList.remove('active');
            if (index === 0) panel.classList.add('active');
        });
        
        prevBtn.style.display = 'none';
        nextBtn.textContent = 'Siguiente';
        
        if (myChart) {
            myChart.destroy();
            myChart = null;
        }
    }

    // --- Inicialización y Event Listeners ---
    nextBtn.addEventListener('click', () => nextPrev(1));
    prevBtn.addEventListener('click', () => nextPrev(-1));
    resetBtn.addEventListener('click', resetApp);
});