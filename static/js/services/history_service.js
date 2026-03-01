export class HistoryService {
    constructor(listId) {
        this.listElement = document.getElementById(listId);
        this.statsElement = document.getElementById('history-stats');
        this.searchInput = document.getElementById('history-search-input');

        this.storageKey = 'integralHistoryPro';
        this.maxItems = 30; // Aumentar max items para SaaS
        this.currentSearchTerm = '';

        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => {
                this.currentSearchTerm = e.target.value.toLowerCase();
                if (this.onSelectCallback) {
                    this.renderHistory(this.onSelectCallback);
                }
            });
        }
    }

    getHistory() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        } catch {
            return [];
        }
    }

    saveToHistory(funcStr, type, lowerStr, upperStr) {
        let history = this.getHistory();

        // Evitar duplicados consecutivos exactos
        if (history.length > 0 && history[0].funcStr === funcStr && history[0].type === type) {
            return;
        }

        history.unshift({
            id: Date.now().toString(),
            funcStr,
            type,
            lowerStr,
            upperStr,
            date: new Date().toISOString()
        });

        if (history.length > this.maxItems) {
            history.pop();
        }

        localStorage.setItem(this.storageKey, JSON.stringify(history));
    }

    renderHistory(onSelectCallback) {
        if (!this.listElement) return;
        this.onSelectCallback = onSelectCallback;

        let history = this.getHistory();

        if (this.statsElement) {
            this.statsElement.textContent = `${history.length} integrales almacenadas`;
        }

        if (this.currentSearchTerm) {
            history = history.filter(h => h.funcStr.toLowerCase().includes(this.currentSearchTerm));
        }

        this.listElement.innerHTML = '';

        if (history.length === 0) {
            this.listElement.innerHTML = '<div class="history-empty"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><p>No hay coincidencias.</p></div>';
            return;
        }

        history.forEach((item) => {
            const div = document.createElement('div');
            div.className = 'history-item timeline-item';

            let visual = `\\int \\text{${item.funcStr}} \\, dx`;
            if (item.type === 'definite') {
                visual = `\\int_{${item.lowerStr}}^{${item.upperStr}} \\text{${item.funcStr}} \\, dx`;
            }

            const dateStr = new Date(item.date).toLocaleDateString() + ' ' + new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            div.innerHTML = `
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                    <div class="history-item-meta">${dateStr}</div>
                    <div class="history-item-math">\\[ ${visual} \\]</div>
                    <div class="history-item-badge">${item.type === 'definite' ? 'Definida' : 'Antiderivada'}</div>
                </div>
            `;

            div.addEventListener('click', () => {
                if (this.searchInput) this.searchInput.value = '';
                this.currentSearchTerm = '';
                onSelectCallback(item);
            });

            this.listElement.appendChild(div);
        });

        if (window.MathJax) {
            window.MathJax.typesetPromise([this.listElement]).catch(err => console.error(err));
        }
    }
}
