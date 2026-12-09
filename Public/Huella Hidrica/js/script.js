// DOM Elements
const form = document.getElementById('waterForm');
const steps = document.querySelectorAll('.step');
const stepIndicators = document.querySelectorAll('.step-indicator');
const progressBar = document.getElementById('progressBar');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const calculateBtn = document.getElementById('calculateBtn');
const resultsSection = document.getElementById('resultados');
const calculatorSection = document.getElementById('calculadora');
const downloadBtn = document.getElementById('downloadBtn');
const restartBtn = document.getElementById('restartBtn');
const shareBtn = document.getElementById('shareBtn');

// Current step tracking
let currentStep = 0;
let waterChart = null;
let userName = "";

// Range Inputs con actualización en tiempo real
document.addEventListener('DOMContentLoaded', function() {
    const rangeInputs = document.querySelectorAll('input[type="range"]');
    
    rangeInputs.forEach(input => {
        const valueDisplay = document.getElementById(input.id + 'Value');
        const rangeContainer = input.closest('.range-container');
        
        // Crear barra de llenado si no existe
        let fillBar = rangeContainer.querySelector('.range-fill');
        
        // Función para actualizar el rango
        function updateRange() {
            const value = parseInt(input.value);
            const min = parseInt(input.min);
            const max = parseInt(input.max);
            const percentage = ((value - min) / (max - min)) * 100;
            
            // Actualizar el valor con animación
            if (valueDisplay) {
                // Añadir clase para animación
                valueDisplay.classList.add('changing');
                
                // Actualizar el valor
                valueDisplay.textContent = value;
                
                // Quitar clase después de la animación
                setTimeout(() => {
                    valueDisplay.classList.remove('changing');
                }, 300);
            }
            
            // Actualizar la barra de llenado
            if (fillBar) fillBar.style.width = percentage + '%';
            
            // Cambiar color basado en el valor
            if (fillBar) {
                if (percentage < 33) {
                    fillBar.style.background = 'linear-gradient(90deg, #4caf50, #66bb6a)';
                } else if (percentage < 66) {
                    fillBar.style.background = 'linear-gradient(90deg, #ff9800, #ffa726)';
                } else {
                    fillBar.style.background = 'linear-gradient(90deg, #f44336, #ef5350)';
                }
            }
        }
        
        // Event listeners
        input.addEventListener('input', updateRange);
        input.addEventListener('change', updateRange);
        
        // Inicializar
        updateRange();
    });
});

// Update step indicators
function updateStepIndicators() {
    stepIndicators.forEach((indicator, index) => {
        indicator.classList.remove('active', 'completed');
        if (index === currentStep) {
            indicator.classList.add('active');
        } else if (index < currentStep) {
            indicator.classList.add('completed');
        }
    });
}

// Update steps function
function updateSteps() {
    steps.forEach((step, index) => {
        step.classList.remove('active');
        if (index === currentStep) {
            step.classList.add('active');
        }
    });

    // Update progress bar
    const progressPercentage = ((currentStep + 1) / steps.length) * 100;
    progressBar.style.width = progressPercentage + "%";

    // Update step indicators
    updateStepIndicators();

    // Update buttons
    prevBtn.style.display = currentStep === 0 ? 'none' : 'inline-flex';
    
    if (currentStep === steps.length - 1) {
        nextBtn.innerHTML = 'Finalizar <i class="fas fa-check"></i>';
        nextBtn.classList.add('btn-success');
    } else {
        nextBtn.innerHTML = 'Siguiente <i class="fas fa-arrow-right"></i>';
        nextBtn.classList.remove('btn-success');
    }
}

// Next button
nextBtn.addEventListener('click', () => {
    if (currentStep < steps.length - 1) {
        currentStep++;
        updateSteps();
    } else {
        calculateBtn.click();
    }
});

// Previous button
prevBtn.addEventListener('click', () => {
    if (currentStep > 0) {
        currentStep--;
        updateSteps();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

// Step indicator clicks
stepIndicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
        if (index < currentStep || index === currentStep + 1) {
            currentStep = index;
            updateSteps();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
});

// Calculate water footprint
calculateBtn.addEventListener('click', function() {

    userName = document.getElementById('userNameInput').value.trim();
    if (userName === '') {
        alert('Por favor ingresa tu nombre');
        this.disabled = false;
        this.innerHTML = '<i class="fas fa-calculator"></i> Calcular mi Huella Hídrica';
        return;
    }
    
    // Show loading state
    this.innerHTML = '<span class="loading"></span> Calculando...';
    this.disabled = true;
    
    setTimeout(() => {
        // Get form values
        const meat = parseInt(document.getElementById('meat').value);
        const dairy = parseInt(document.getElementById('dairy').value);
        const vegetables = parseInt(document.getElementById('vegetables').value);
        const fruits = parseInt(document.getElementById('fruits').value);
        
        const showers = parseInt(document.getElementById('showers').value);
        const toilet = parseInt(document.getElementById('toilet').value);
        const laundry = parseInt(document.getElementById('laundry').value);
        const dishwasher = parseInt(document.getElementById('dishwasher').value);
        
        const car = parseInt(document.getElementById('car').value);
        const publicTransport = parseInt(document.getElementById('publicTransport').value);
        const flights = parseInt(document.getElementById('flights').value);
        
        const clothing = parseInt(document.getElementById('clothing').value);
        const electronics = parseInt(document.getElementById('electronics').value);
        const paper = parseInt(document.getElementById('paper').value);
        
        // Calculate water usage (simplified calculations)
        const foodWater = (meat * 2400 + dairy * 1000 + vegetables * 300 + fruits * 300) / 7;
        const homeWater = (showers * 12 + toilet * 10 + laundry * 100 + dishwasher * 20) / 7;
        const transportWater = (car * 2.5 + publicTransport * 0.5 + flights * 15000 / 365);
        const consumptionWater = (clothing * 2700 + electronics * 15000 / 365 + paper * 10);
        
        const totalWater = Math.round(foodWater + homeWater + transportWater + consumptionWater);
        
        // Update results
        document.getElementById('totalWaterAmount').textContent = totalWater.toLocaleString();
        document.getElementById('foodWater').textContent = Math.round(foodWater).toLocaleString() + ' L/día';
        document.getElementById('homeWater').textContent = Math.round(homeWater).toLocaleString() + ' L/día';
        document.getElementById('transportWater').textContent = Math.round(transportWater).toLocaleString() + ' L/día';
        document.getElementById('consumptionWater').textContent = Math.round(consumptionWater).toLocaleString() + ' L/día';
        
        // Update comparison text
        const averageWater = 3800;
        const comparison = document.getElementById('waterComparison');
        if (totalWater < averageWater * 0.8) {
            comparison.textContent = `¡Excelente! Tu consumo es ${Math.round((1 - totalWater/averageWater) * 100)}% menor que el promedio mundial.`;
            comparison.style.color = '#4caf50';
        } else if (totalWater < averageWater * 1.2) {
            comparison.textContent = `Tu consumo está cerca del promedio mundial de ${averageWater.toLocaleString()} litros/día.`;
            comparison.style.color = '#ff9800';
        } else {
            comparison.textContent = `Tu consumo es ${Math.round((totalWater/averageWater - 1) * 100)}% mayor que el promedio mundial.`;
            comparison.style.color = '#f44336';
        }
        
        // Create or update chart
        createChart(Math.round(foodWater), Math.round(homeWater), Math.round(transportWater), Math.round(consumptionWater));
        
        // Show results section
        calculatorSection.style.display = 'none';
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });

        // ===============================
        // GUARDAR EN BASE DE DATOS
        // ===============================
        guardarUso(
            userName,
            "Huella Hídrica",
            totalWater.toString()
        );
        
        // Reset button
        this.innerHTML = '<i class="fas fa-calculator"></i> Calcular mi Huella Hídrica';
        this.disabled = false;
    }, 1500);
});
        
// Create chart
function createChart(food, home, transport, consumption) {
    const ctx = document.getElementById('waterChart').getContext('2d');
    
    if (waterChart) {
        waterChart.destroy();
    }
    
    waterChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Alimentación', 'Hogar', 'Transporte', 'Consumo'],
            datasets: [{
                data: [food, home, transport, consumption],
                backgroundColor: [
                    'rgba(255, 107, 107, 0.8)',
                    'rgba(78, 205, 196, 0.8)',
                    'rgba(247, 183, 49, 0.8)',
                    'rgba(95, 39, 205, 0.8)'
                ],
                borderColor: [
                    'rgba(255, 107, 107, 1)',
                    'rgba(78, 205, 196, 1)',
                    'rgba(247, 183, 49, 1)',
                    'rgba(95, 39, 205, 1)'
                ],
                borderWidth: 2,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14,
                            family: "'Poppins', sans-serif"
                        },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    cornerRadius: 8,
                    titleFont: {
                        size: 14,
                        weight: '600',
                        family: "'Poppins', sans-serif"
                    },
                    bodyFont: {
                        size: 13,
                        family: "'Poppins', sans-serif"
                    },
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            const value = Math.round(context.raw);
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            label += `${value} L/día (${percentage}%)`;
                            return label;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 1500,
                easing: 'easeInOutQuart'
            }
        }
    });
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

// Generate PDF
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
        let y = 0;
        
        const totalWater = document.getElementById('totalWaterAmount').textContent;
        const foodWater = document.getElementById('foodWater').textContent;
        const homeWater = document.getElementById('homeWater').textContent;
        const transportWater = document.getElementById('transportWater').textContent;
        const consumptionWater = document.getElementById('consumptionWater').textContent;
        
        // HEADER WITH GRADIENT EFFECT
        doc.setFillColor(2, 136, 209);
        doc.rect(0, 0, W, 35, 'F');
        
        // Logo and Title
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.text('Calculadora de Huella Hídrica', W / 2, 18, { align: 'center' });
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text('Reporte de Huella Hídrica', W / 2, 27, { align: 'center' });
        
        // USER INFO SECTION
        y = 45;
        doc.setFillColor(245, 250, 255);
        doc.roundedRect(M, y, CW, 20, 4, 4, 'F');
        
        doc.setTextColor(66, 66, 66);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text(`Nombre: ${userName}`, M + 5, y + 8);
        doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, M + 5, y + 15);
        
        // MAIN RESULT WITH DESIGN
        y += 28;
        doc.setFillColor(2, 136, 209);
        doc.roundedRect(M, y, CW, 40, 6, 6, 'F');
        
        // Add water drop icon (simulated with circles)
        doc.setFillColor(255, 255, 255);
        doc.circle(M + 20, y + 20, 10, 'F');
        doc.setFillColor(2, 136, 209);
        doc.circle(M + 20, y + 23, 7, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(28);
        doc.setFont('helvetica', 'bold');
        doc.text(`${totalWater} L`, W / 2, y + 18, { align: 'center' });
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('litros por día', W / 2, y + 28, { align: 'center' });

        // COMPARISON SECTION
        y += 50;
        doc.setTextColor(66, 66, 66);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'italic');
        const comparisonText = document.getElementById('waterComparison').textContent;
        const lines = doc.splitTextToSize(comparisonText, CW - 10);
        doc.text(lines, W / 2, y, { align: 'center' });
        y += lines.length * 5 + 5;
        
        // DETAILED BREAKDOWN SECTION
        y += 5;
        doc.setFillColor(0, 188, 212);
        doc.roundedRect(M, y, CW, 8, 2, 2, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Desglose por Categoría', W / 2, y + 5.5, { align: 'center' });
        
        // Category boxes with colors
        const categories = [
            { name: 'Alimentación', value: foodWater, color: [255, 107, 107] },
            { name: 'Hogar', value: homeWater, color: [78, 205, 196] },
            { name: 'Transporte', value: transportWater, color: [247, 183, 49] },
            { name: 'Consumo', value: consumptionWater, color: [95, 39, 205] }
        ];
        
        y += 14;
        categories.forEach((cat) => {
            // Background box
            doc.setFillColor(248, 252, 255);
            doc.rect(M, y - 4, CW, 12, 'F');
            
            // Category name
            doc.setTextColor(66, 66, 66);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text(cat.name, M + 5, y + 3);
            
            // Value
            doc.setTextColor(...cat.color);
            doc.text(cat.value, W - M - 5, y + 3, { align: 'right' });
            
            y += 14;
        });
        
        // TIPS SECTION
        y += 2;
        doc.setFillColor(245, 245, 245);
        doc.roundedRect(M, y, CW, 22, 4, 4, 'F');
        
        doc.setFillColor(3, 169, 244);
        doc.circle(M + 8, y + 8, 3, 'F');
        
        doc.setTextColor(66, 66, 66);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Consejo Principal:', M + 15, y + 9);
        
        doc.setFont('helvetica', 'normal');
        const tip = 'Reduce el tiempo de ducha y aumenta el consumo de vegetales locales para disminuir tu huella hídrica.';
        const tipLines = doc.splitTextToSize(tip, CW - 20);
        doc.text(tipLines, M + 8, y + 15);
        
        y += 30;

        /* ════════ CONTEXTO INFORMATIVO (Dinámico) ════════ */
        if (y > 240) { doc.addPage(); y = 20; }

        y += 2;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const ctxLine = 'El promedio mundial de consumo de agua dulce por persona es de aproximadamente 3,800 litros diarios. En El Salvador, aunque el recurso hídrico es abundante, la distribución y contaminación afectan su disponibilidad. El uso eficiente en el hogar es clave para asegurar este recurso para futuras generaciones.';
        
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
            y += 10;
        }

        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.4);
        doc.line(M, y, W - M, y);

        y += 12;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(75, 85, 99);
        doc.text('COMPROMETIDOS CON UN FUTURO SOSTENIBLE', W / 2, y, { align: 'center' });

        y += 8;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(156, 163, 175);
        doc.text('Este reporte forma parte de una iniciativa de educación ambiental.', W / 2, y, { align: 'center' });

        y += 10;

        // --- Logos (3 logos centrados) ---
        const logoWidth = 35; 
        const logoHeight = 25;
        const espacio = 12;   

        const totalLogosWidth = (logoWidth * 3) + (espacio * 2);
        const inicioX = (W - totalLogosWidth) / 2;

        doc.addImage(logoUtec, 'PNG', inicioX, y, logoWidth, logoHeight);
        doc.addImage(logoUtecVerde, 'PNG', inicioX + logoWidth + espacio, y, logoWidth, logoHeight);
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
            doc.text('Huella Hídrica - UtecVerde', M, 290);
            doc.text('P\u00E1gina ' + i + ' de ' + totalP, W - M, 290, { align: 'right' });

            doc.setFillColor(16, 185, 129);
            doc.rect(0, 293, W, 4, 'F');
        }

        // Save the PDF
        doc.save(`huella_hidrica_${Date.now()}.pdf`);
        document.body.removeChild(loader);

    } catch (error) {
        console.error("Error al generar el PDF:", error);
        alert("Hubo un error al cargar las imágenes. Asegúrate de que las rutas de los 3 logos en la carpeta '../img/' sean correctas.");
        document.body.removeChild(loader);
    }
}

// Download PDF Button
downloadBtn.addEventListener('click', async function() {
    // Show loading state
    this.innerHTML = '<span class="loading"></span> Generando PDF...';
    this.disabled = true;
    
    await generatePDF();
        
    // Reset button state
    this.innerHTML = '<i class="fas fa-file-pdf"></i> Descargar PDF';
    this.disabled = false;
});

// Restart Button
restartBtn.addEventListener('click', function() {
    // Reset form
    form.reset();
    currentStep = 0;
    updateSteps();
    
    // Hide results, show calculator
    resultsSection.style.display = 'none';
    calculatorSection.style.display = 'block';
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Reset all range displays
    const rangeInputs = document.querySelectorAll('input[type="range"]');
    rangeInputs.forEach(input => {
        const valueDisplay = document.getElementById(input.id + 'Value');
        if (valueDisplay) {
            valueDisplay.textContent = input.value;
        }
    });
});

// Share Button
shareBtn.addEventListener('click', function() {
    const totalWater = document.getElementById('totalWaterAmount').textContent;
    const shareText = `¡Mi huella hídrica diaria es de ${totalWater} litros! Calcula la tuya en Calculadora de Huella Hídrica y ayuda a salvar el agua.`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Mi Huella Hídrica - Calculadora de Huella Hídrica',
            text: shareText,
            url: window.location.href
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(shareText + ' ' + window.location.href).then(() => {
            // Show success message
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> ¡Copiado!';
            this.classList.add('btn-success');
            
            setTimeout(() => {
                this.innerHTML = originalText;
                this.classList.remove('btn-success');
            }, 2000);
        });
    }
});

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const nav = document.querySelector('.nav');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', function() {
        nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
        nav.style.position = 'absolute';
        nav.style.top = '100%';
        nav.style.left = '0';
        nav.style.right = '0';
        nav.style.background = 'white';
        nav.style.flexDirection = 'column';
        nav.style.padding = '1rem';
        nav.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    });
}

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            nav.style.display = 'none';
        }
    });
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Newsletter form
const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input[type="email"]').value;
        
        // Show success message
        const originalButton = this.querySelector('button');
        const originalHTML = originalButton.innerHTML;
        originalButton.innerHTML = '<i class="fas fa-check"></i>';
        originalButton.disabled = true;
        
        setTimeout(() => {
            originalButton.innerHTML = originalHTML;
            originalButton.disabled = false;
            this.querySelector('input[type="email"]').value = '';
        }, 2000);
        
        console.log('Newsletter subscription:', email);
    });
}

// Initialize
updateSteps();

// Add scroll effect to header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (header) {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
        }
    }
});

const userNameInput = document.getElementById('userNameInput');
const badge = document.getElementById('userBadge');
const badgeName = document.getElementById('badgeUserName');

if (userNameInput && badge && badgeName) {
    userNameInput.addEventListener('input', function() {
        const name = this.value.trim();
        
        if (name !== '') {
            badge.style.display = 'flex';
            badgeName.textContent = name;
        } else {
            badge.style.display = 'none';
        }
    });
}