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
            // Usamos un alert más amigable o podríamos poner un error en el DOM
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
                         public: 0.04 }, // El transporte público (busetas) es eficiente
            energy: { electricity: 0.18 }, // Factor bajo gracias a la matriz energética renovable (geotermia, hidroeléctrica)
            food: { carnivoro: 1.2, 
                    ocasional: 0.9,
                    vegetariano: 0.6,
                    vegano: 0.5 }, // Dieta típica centroamericana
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
                        'rgba(231, 111, 81, 0.8)', // Transporte - Naranja/rojo
                        'rgba(42, 157, 143, 0.8)', // Energía - Verde (bueno)
                        'rgba(38, 70, 83, 0.8)',   // Alimentación - Azul oscuro
                        'rgba(244, 162, 97, 0.8)'  // Consumo - Amarillo/naranja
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
        
        userResults.tips = tips; // Guardar consejos para el PDF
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
    downloadPdfBtn.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');

        let pdfHTML = `
            <header>
                <h1>Reporte de Huella de Carbono</h1>
                <div class="subtitle">Generado para: <strong>${userResults.name}</strong> | Fecha: ${new Date().toLocaleDateString('es-ES')}</div>
            </header>
            
            <section class="report-section">
                <h2>Resultado Principal</h2>
                <div class="result-summary">
                    <p>Tu huella de carbono anual es de</p>
                    <div class="main-result">${userResults.total} t CO₂e</div>
                    <p class="comparison">El promedio en El Salvador es de 1.27 t CO₂e por persona al año.</p>
                </div>
            </section>

            <section class="report-section">
                <h2>Resumen de tus Respuestas</h2>
                <table class="summary-table">
        `;
        for (const key in userResults.answers) {
            pdfHTML += `<tr><td>${key}</td><td>${userResults.answers[key]}</td></tr>`;
        }
        pdfHTML += `
                </table>
            </section>
<br><br><br><br><br><br><br><br><br><br><br><br><br><br>
            <section class="report-section">
                <h2>Desglose de tu Huella</h2>
                <div class="chart-and-percentage-container">
                    <div class="chart-placeholder">
                        <img src="${document.getElementById('resultsChart').toDataURL()}" alt="Gráfico de huella de carbono">
                    </div>
                    <div class="percentage-list">
                        <h3>Distribución Porcentual</h3>
                        <ul>
                            <li><span class="label">${userResults.chartData.labels[0]}:</span> <span class="value">${userResults.chartData.percentages[0]}%</span></li>
                            <li><span class="label">${userResults.chartData.labels[1]}:</span> <span class="value">${userResults.chartData.percentages[1]}%</span></li>
                            <li><span class="label">${userResults.chartData.labels[2]}:</span> <span class="value">${userResults.chartData.percentages[2]}%</span></li>
                            <li><span class="label">${userResults.chartData.labels[3]}:</span> <span class="value">${userResults.chartData.percentages[3]}%</span></li>
                        </ul>
                    </div>
                </div>
            </section>
            
            <section class="report-section">
                <h2>Consejos Personalizados para Ti</h2>
                <ul class="tips-list-pdf">
        `;
        userResults.tips.forEach(tip => {
            pdfHTML += `<li>${tip}</li>`;
        });
        pdfHTML += `
                </ul>
            </section>

            <footer>
                <p>© 2025 Un Planeta Mejor - Trabajando juntos por un El Salvador sostenible.</p>
            </footer>
            <div class="page-number">Página 1 de 1</div>
        `;

        pdfContent.innerHTML = pdfHTML;

        html2canvas(pdfContent, {
            scale: 2,
            useCORS: true,
            logging: false,
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 210;
            const pageHeight = 295;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                doc.addPage();
                doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            doc.save(`Huella_de_Carbono_${userResults.name.replace(/\s+/g, '_')}.pdf`);
        });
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