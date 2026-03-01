import { ApiService } from './core/api.js';
import { GraphEngine } from './core/graph_engine.js';
import { DashboardUI } from './ui/dashboard.js';
import { HistoryService } from './services/history_service.js';
import { KeyboardUI } from './ui/keyboard.js';
import { WorkspaceUI } from './ui/workspace.js';
import { SettingsUI } from './ui/settings.js';
import { ExportService } from './services/export_service.js';

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar Componentes Core
    const ui = new DashboardUI();
    const graphEngine = new GraphEngine('plot-container');
    const historyService = new HistoryService('history-list');

    const workspaceUI = new WorkspaceUI();
    const settingsUI = new SettingsUI();
    const exportService = new ExportService();

    // Estado local
    let currentGraphData = null;
    let currentIsDefinite = false;
    let currentResultLatex = "";

    // Toggle de la Gráfica Dual F(x) y f(x)
    const dualGraphSwitch = document.getElementById('dual-graph-switch');
    if (dualGraphSwitch) {
        dualGraphSwitch.addEventListener('change', () => {
            if (currentGraphData) {
                graphEngine.renderGraph(currentGraphData, currentIsDefinite, dualGraphSwitch.checked);
            }
        });
    }

    // Listener para re-render de gráficos cuando cambia el tema Dark/Light Mode
    window.addEventListener('themeChanged', () => {
        if (currentGraphData) {
            graphEngine.renderGraph(currentGraphData, currentIsDefinite, dualGraphSwitch.checked);
        }
    });

    // Lógica On-Screen Keyboard Premium
    const keyboardUI = new KeyboardUI(ui.functionInput, ui.lowerLimit, ui.upperLimit);

    // Botón Copiar Resultado
    const btnCopy = document.getElementById('btn-copy');
    if (btnCopy) {
        btnCopy.addEventListener('click', () => {
            if (!currentResultLatex) return;
            navigator.clipboard.writeText(currentResultLatex).then(() => {
                const originalText = btnCopy.textContent;
                btnCopy.textContent = '¡Copiado!';
                setTimeout(() => { btnCopy.textContent = originalText; }, 2000);
            });
        });
    }

    // Historial Sidebar
    const btnHistoryToggle = document.getElementById('btn-history-toggle');
    const historyPanel = document.getElementById('history-panel');
    const btnCloseHistory = document.getElementById('btn-close-history');

    if (btnHistoryToggle && historyPanel) {
        btnHistoryToggle.addEventListener('click', () => {
            historyService.renderHistory((item) => {
                ui.functionInput.value = item.funcStr;
                ui.integralType.value = item.type;
                ui.boundsGroup.style.display = item.type === 'definite' ? 'block' : 'none';
                if (item.type === 'definite') {
                    ui.lowerLimit.value = item.lowerStr;
                    ui.upperLimit.value = item.upperStr;
                }
                historyPanel.classList.remove('open');
            });
            historyPanel.classList.toggle('open');

            // Si estmos en móvil forzar overlay
            if (window.innerWidth < 1024) {
                const overlay = document.getElementById('sidebar-overlay');
                if (overlay) {
                    overlay.classList.toggle('active');
                }
            }
        });
    }

    if (btnCloseHistory && historyPanel) {
        btnCloseHistory.addEventListener('click', () => {
            historyPanel.classList.remove('open');
            const overlay = document.getElementById('sidebar-overlay');
            if (overlay) overlay.classList.remove('active');
        });
    }

    // Overlay click para cerrar sidebar en móvil
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
        overlay.addEventListener('click', () => {
            historyPanel.classList.remove('open');
            overlay.classList.remove('active');
        });
    }

    // Lógica Resover Integral
    if (ui.btnSolve) {
        ui.btnSolve.addEventListener('click', async () => {
            const funcStr = ui.functionInput.value.trim();
            const type = ui.integralType.value;
            const lowerStr = ui.lowerLimit.value.trim();
            const upperStr = ui.upperLimit.value.trim();
            const range = document.getElementById('graph-range')?.value || '-10,10';

            if (!funcStr || funcStr === '') {
                ui.showError("Por favor, ingresa una función matemática válida.");
                return;
            }

            if (type === 'definite' && (!lowerStr || !upperStr)) {
                ui.showError("Por favor, ingresa los límites inferior y superior para la integral definida.");
                return;
            }

            ui.showLoading();

            const payload = {
                function: funcStr,
                type: type,
                lower_limit: lowerStr,
                upper_limit: upperStr,
                graph_range: range
            };

            const data = await ApiService.calculateIntegral(payload);

            if (!data.success) {
                ui.showError(data.error);
                ui.hideLoading();
            } else {
                currentGraphData = data.graph;
                currentIsDefinite = (type === 'definite');
                currentResultLatex = data.result_latex;

                historyService.saveToHistory(funcStr, type, lowerStr, upperStr);
                ui.renderResultsData(data, currentIsDefinite, data.verified);
                graphEngine.renderGraph(data.graph, currentIsDefinite, dualGraphSwitch.checked);
                ui.hideLoading();
            }
        });
    }
});
