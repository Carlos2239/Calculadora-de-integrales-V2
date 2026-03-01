import { ApiService } from '../core/api.js';

export class WorkspaceUI {
    constructor() {
        this.tabs = document.querySelectorAll('.ws-tab');
        this.panes = document.querySelectorAll('.ws-tab-pane');

        // Analysis Elements
        this.btnAnalyze = document.getElementById('btn-analyze-func');
        this.funcInput = document.getElementById('function-input');

        if (this.tabs.length > 0) this.bindTabs();
        if (this.btnAnalyze) this.bindAnalysis();
    }

    bindTabs() {
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.getAttribute('data-target');

                this.tabs.forEach(t => t.classList.remove('active'));
                this.panes.forEach(p => {
                    p.classList.remove('active');
                    p.style.display = 'none';
                    p.style.animation = 'none';
                });

                tab.classList.add('active');
                const targetPane = document.getElementById(target);
                if (targetPane) {
                    targetPane.classList.add('active');
                    targetPane.style.display = 'block';
                    targetPane.style.animation = 'fadeIn 0.4s ease-out';
                }
            });
        });
    }

    bindAnalysis() {
        this.btnAnalyze.addEventListener('click', async () => {
            const funcStr = this.funcInput.value.trim();
            if (!funcStr) {
                alert("Primero debes ingresar una función en la pestaña Principal.");
                this.tabs[0].click(); // Regresar
                return;
            }

            document.getElementById('analysis-spinner').classList.remove('hidden');
            document.getElementById('analysis-results').style.display = 'none';
            this.btnAnalyze.disabled = true;

            try {
                const response = await fetch('/api/analyze', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ function: funcStr })
                });

                const data = await response.json();

                if (data.success) {
                    this.renderAnalysis(data);
                } else {
                    alert("Error en análisis: " + data.error);
                }
            } catch (err) {
                console.error(err);
                alert("Error de conexión al motor analítico.");
            } finally {
                document.getElementById('analysis-spinner').classList.add('hidden');
                this.btnAnalyze.disabled = false;
            }
        });
    }

    renderAnalysis(data) {
        document.getElementById('analysis-results').style.display = 'block';

        document.getElementById('an-tipo').textContent = data.analysis.tipo;
        document.getElementById('an-paridad').textContent = data.analysis.paridad;
        document.getElementById('an-complejidad').textContent = data.analysis.complejidad;

        const formatRoots = (rootsList) => rootsList && rootsList.length > 0 ? rootsList.map(r => `\\( ${r} \\)`).join(', ') : 'Ninguna real';

        document.getElementById('an-criticos').innerHTML = formatRoots(data.analysis.puntos_criticos);
        document.getElementById('an-raices').innerHTML = formatRoots(data.analysis.intersecciones.x);
        document.getElementById('an-yint').innerHTML = data.analysis.intersecciones.y ? `\\( ${data.analysis.intersecciones.y} \\)` : 'Ninguna';

        document.getElementById('an-df').innerHTML = `\\( ${data.derivatives.f_prime} \\)`;
        document.getElementById('an-ddf').innerHTML = `\\( ${data.derivatives.f_double_prime} \\)`;

        if (window.MathJax) {
            window.MathJax.typesetPromise([
                document.getElementById('an-criticos'),
                document.getElementById('an-raices'),
                document.getElementById('an-yint'),
                document.getElementById('an-df'),
                document.getElementById('an-ddf')
            ]);
        }
    }
}
