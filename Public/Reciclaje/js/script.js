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

        // Mantenemos la misma función de PDF que la última versión profesional (sin emojis)
        function generatePDF() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            const colors = { greenDark: [13, 126, 13], greenMain: [5, 78, 5], lightGreen: [76, 175, 80], accentGreen: [139, 195, 74], paleGreen: [232, 245, 233], textDark: [38, 50, 56], textLight: [84, 110, 122] };

            function checkAndAddPage(yPosition, margin) {
                if (yPosition > doc.internal.pageSize.height - margin) { doc.addPage(); return 20; }
                return yPosition;
            }

            doc.setFillColor(...colors.greenMain); doc.rect(0, 0, 210, 60, 'F');
            doc.setFont("helvetica", "bold"); doc.setFontSize(28); doc.setTextColor(255, 255, 255);
            doc.text("Informe de Impacto Ecológico", 105, 35, { align: "center" });
            let yPosition = 75;

            doc.setFont("helvetica", "normal"); doc.setFontSize(16); doc.setTextColor(...colors.textDark);
            doc.text(`¡Hola, ${userName}!`, 20, yPosition); yPosition += 10;
            doc.setFontSize(12); doc.setTextColor(...colors.textLight);
            doc.text("Aquí está el resumen de tu contribución al planeta:", 20, yPosition); yPosition += 20;

            const totalWeight = document.getElementById('total-weight').textContent;
            const co2Saved = document.getElementById('co2-saved').textContent;
            const treesEquivalent = document.getElementById('trees-equivalent').textContent;
            const carEquivalent = document.getElementById('car-equivalent').textContent;

            const cardWidth = 85; const cardHeight = 45; const cardSpacing = 10; const startX = 20; let currentX = startX;
            const drawCard = (value, label) => {
                doc.setFillColor(...colors.paleGreen); doc.roundedRect(currentX, yPosition, cardWidth, cardHeight, 3, 3, 'F');
                doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.setTextColor(...colors.lightGreen);
                doc.text(value, currentX + cardWidth / 2, yPosition + 20, { align: "center" });
                doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(...colors.textLight);
                doc.text(label, currentX + cardWidth / 2, yPosition + 35, { align: "center" });
                currentX += cardWidth + cardSpacing;
            };
            drawCard(`${totalWeight} kg`, "Kilos Reciclados");
            drawCard(`${co2Saved} kg`, "CO2 Ahorrado");
            yPosition += cardHeight + 20; currentX = startX;
            drawCard(`${treesEquivalent}`, "Árboles Plantados (eq.)");
            drawCard(`${carEquivalent} km`, "Km sin Conducir (eq.)");

            yPosition += cardHeight + 30; yPosition = checkAndAddPage(yPosition, 60);

            const tableTop = yPosition; const tableHeight = 10 + 5 + 5 * 10;
            doc.setFillColor(...colors.paleGreen); doc.rect(20, tableTop, 170, tableHeight, 'F');
            doc.setDrawColor(...colors.accentGreen); doc.rect(20, tableTop, 170, tableHeight, 'S');
            doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(...colors.greenMain);
            doc.text("Detalles de Reciclaje", 25, tableTop + 10); yPosition = tableTop + 25;

            const plastic = parseFloat(document.getElementById('plastic').value) || 0; const paper = parseFloat(document.getElementById('paper').value) || 0; const cans = parseFloat(document.getElementById('cans').value) || 0; const glass = parseFloat(document.getElementById('glass').value) || 0; const other = parseFloat(document.getElementById('other').value) || 0;
            const materials = [{ name: 'Plástico', amount: plastic.toFixed(2) }, { name: 'Papel y Cartón', amount: paper.toFixed(2) }, { name: 'Latas de Aluminio', amount: cans.toFixed(2) }, { name: 'Vidrio', amount: glass.toFixed(2) }, { name: 'Otros', amount: other.toFixed(2) }];
            doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(...colors.textDark);
            materials.forEach(item => { doc.setFont("helvetica", "bold"); doc.text(`▪ ${item.name}:`, 25, yPosition); doc.setFont("helvetica", "normal"); doc.text(`${item.amount} kg`, 170, yPosition, { align: "right" }); yPosition += 10; });

            yPosition += 20; yPosition = checkAndAddPage(yPosition, 40);
            doc.setFillColor(...colors.accentGreen); doc.rect(20, yPosition - 5, 170, 10, 'F');
            doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(...colors.greenMain);
            doc.text("Sigue Reduciendo tu Huella", 25, yPosition); yPosition += 15;
            doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(...colors.textDark);
            const tips = ["1. Reduce: Compra solo lo necesario y evita productos con exceso de embalaje.", "2. Reutiliza: Dale una segunda vida a los objetos antes de tirarlos.", "3. Recicla: Separa correctamente tus residuos en casa.", "4. Composte: Convierte los residuos orgánicos en abono para tus plantas.", "5. Transporte sostenible: Usa la bicicleta, camina o el transporte público."];
            tips.forEach(tip => { const lines = doc.splitTextToSize(tip, 165); lines.forEach(line => { doc.text(line, 25, yPosition); yPosition += 7; }); });
            yPosition = checkAndAddPage(yPosition + 10, 20);
            doc.setFont("helvetica", "italic"); doc.setFontSize(10); doc.setTextColor(...colors.textLight);
            doc.text(`Gracias por tu esfuerzo, ${userName}. ¡Cada acción cuenta!`, 105, doc.internal.pageSize.height - 20, { align: "center" });
            doc.save(`informe_ecologico_${userName.replace(/\s+/g, '_')}.pdf`);
        }

        // Añadir animación 'shake' al estilo
        const style = document.createElement('style');
        style.textContent = `@keyframes shake { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); } 20%, 40%, 60%, 80% { transform: translateX(5px); } }`;
        document.head.appendChild(style);