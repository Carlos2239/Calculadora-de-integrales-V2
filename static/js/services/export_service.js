export class ExportService {
    constructor() {
        this.btnExport = document.getElementById('btn-export-pdf');
        if (this.btnExport) {
            this.btnExport.addEventListener('click', () => this.exportToPDF());
        }
    }

    exportToPDF() {
        if (!window.html2pdf) {
            alert('El módulo de exportación PDF está cargando, intenta de nuevo en un momento.');
            return;
        }

        const resultsSection = document.getElementById('results-section');
        if (!resultsSection || resultsSection.style.display === 'none') {
            alert('No hay ninguna solución visible para exportar.');
            return;
        }

        // Desactivamos animaciones y sombras temporalmente para mejor renderizado PDF
        const originalBg = document.documentElement.style.getPropertyValue('--bg-base');
        document.documentElement.style.setProperty('--bg-base', '#ffffff');
        document.documentElement.setAttribute('data-theme', 'light');

        const opt = {
            margin: 10,
            filename: `IntegralPro_Resolucion_${Date.now()}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, letterRendering: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        const restoreTheme = () => {
            const currentTheme = localStorage.getItem('theme') || 'dark';
            document.documentElement.style.setProperty('--bg-base', originalBg);
            document.documentElement.setAttribute('data-theme', currentTheme);
        };

        const originalText = this.btnExport.innerHTML;
        this.btnExport.innerHTML = '<span class="spinner" style="width:14px;height:14px;"></span> Generando...';
        this.btnExport.disabled = true;

        html2pdf().set(opt).from(resultsSection).save().then(() => {
            restoreTheme();
            this.btnExport.innerHTML = '¡Exportado!';
            setTimeout(() => {
                this.btnExport.innerHTML = originalText;
                this.btnExport.disabled = false;
            }, 2000);
        }).catch(err => {
            console.error('Error al exportar PDF:', err);
            restoreTheme();
            this.btnExport.innerHTML = originalText;
            this.btnExport.disabled = false;
            alert('Falló la exportación a PDF. Revisa la consola para más detalles.');
        });
    }
}
