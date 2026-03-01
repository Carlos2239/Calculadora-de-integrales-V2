export class DashboardUI {
    constructor() {
        this.cacheDOM();
        this.bindEvents();
        this.initTheme();
    }

    cacheDOM() {
        this.functionInput = document.getElementById('function-input');
        this.integralType = document.getElementById('integral-type');
        this.boundsGroup = document.getElementById('bounds-group');
        this.lowerLimit = document.getElementById('lower-limit');
        this.upperLimit = document.getElementById('upper-limit');
        this.btnSolve = document.getElementById('btn-solve');
        this.btnClear = document.getElementById('btn-clear');
        this.errorAlert = document.getElementById('error-alert');
        this.resultsSection = document.getElementById('results-section');
        this.solveSpinner = document.getElementById('solve-spinner');
        this.solveText = document.getElementById('solve-text');
        this.themeToggle = document.getElementById('theme-toggle');
    }

    bindEvents() {
        this.integralType.addEventListener('change', (e) => {
            if (e.target.value === 'definite') {
                this.boundsGroup.style.display = 'block';
                // Trigger reflow for animation
                this.boundsGroup.style.animation = 'none';
                this.boundsGroup.offsetHeight;
                this.boundsGroup.style.animation = 'slideDown 0.3s ease-out forwards';
            } else {
                this.boundsGroup.style.animation = 'slideUp 0.3s ease-out forwards';
                setTimeout(() => {
                    this.boundsGroup.style.display = 'none';
                }, 280);
            }
        });

        this.btnClear.addEventListener('click', () => {
            this.functionInput.value = '';
            this.lowerLimit.value = '';
            this.upperLimit.value = '';
            this.hideResults();
        });

        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateThemeIcon(newTheme);

        // Disparar evento global para que las gráficas se actualicen
        window.dispatchEvent(new Event('themeChanged'));
    }

    updateThemeIcon(theme) {
        if (!this.themeToggle) return;
        if (theme === 'dark') {
            this.themeToggle.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>';
        } else {
            this.themeToggle.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
        }
    }

    showLoading() {
        this.btnSolve.disabled = true;
        this.solveText.textContent = 'Calculando...';
        this.solveSpinner.classList.remove('hidden');
        this.hideResults();
    }

    hideLoading() {
        this.btnSolve.disabled = false;
        this.solveText.textContent = 'Resolver Integral';
        this.solveSpinner.classList.add('hidden');
    }

    showError(msg) {
        this.errorAlert.textContent = msg;
        this.errorAlert.style.display = 'flex';
        this.errorAlert.style.animation = 'shake 0.5s ease-in-out';
        this.resultsSection.style.display = 'flex';
        document.querySelectorAll('.result-card').forEach(c => c.style.display = 'none');
    }

    hideResults() {
        this.resultsSection.style.display = 'none';
        this.errorAlert.style.display = 'none';
    }

    renderResultsData(data, isDefinite, verified) {
        this.errorAlert.style.display = 'none';
        document.querySelectorAll('.glass-card').forEach(c => c.style.display = 'block');
        this.resultsSection.style.display = 'flex';

        // Add verification badge status
        const headerFlex = document.querySelector('.result-summary .card-header-flex');
        let badge = document.getElementById('verification-badge');
        if (!badge) {
            badge = document.createElement('span');
            badge.id = 'verification-badge';
            badge.className = 'badge';
            headerFlex.insertBefore(badge, headerFlex.childNodes[1]);
        }

        if (verified) {
            badge.className = 'badge badge-success';
            badge.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><polyline points="20 6 9 17 4 12"></polyline></svg> Verificado';
        } else {
            badge.className = 'badge badge-warning';
            badge.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Aprox/No verificado';
        }

        const finalResult = document.getElementById('final-result');
        const stepsList = document.getElementById('steps-list');

        finalResult.style.opacity = '0';
        stepsList.style.opacity = '0';

        finalResult.innerHTML = `\\[ ${data.result_latex} \\]`;

        const stepsHtml = data.steps.map(step => {
            // Apply some rich styling to step highlighting
            let formattedStep = step.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            return `<div class="step-item"><div class="step-content">${formattedStep}</div></div>`;
        }).join('');

        stepsList.innerHTML = stepsHtml;

        if (window.MathJax) {
            window.MathJax.typesetPromise([finalResult, stepsList]).then(() => {
                finalResult.style.transition = 'opacity 0.5s';
                finalResult.style.opacity = '1';

                stepsList.style.transition = 'opacity 0.5s';
                stepsList.style.opacity = '1';
            }).catch(err => console.error(err));
        }
    }
}
