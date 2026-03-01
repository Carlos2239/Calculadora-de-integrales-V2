export class SettingsUI {
    constructor() {
        this.btnSettings = document.getElementById('btn-settings');
        this.modal = document.getElementById('settings-modal');
        this.btnClose = document.getElementById('btn-close-settings');

        this.investigatorCtrl = document.getElementById('setting-investigator');
        this.animationsCtrl = document.getElementById('setting-animations');
        this.precisionCtrl = document.getElementById('setting-precision');

        this.loadSettings();
        this.bindEvents();
    }

    loadSettings() {
        const investigator = localStorage.getItem('mode_investigator') === 'true';
        const noAnimations = localStorage.getItem('no_animations') === 'true';
        const precision = localStorage.getItem('precision') || '4';

        if (this.investigatorCtrl) this.investigatorCtrl.checked = investigator;
        if (this.animationsCtrl) this.animationsCtrl.checked = noAnimations;
        if (this.precisionCtrl) this.precisionCtrl.value = precision;

        this.applySettings();
    }

    bindEvents() {
        if (this.btnSettings) {
            this.btnSettings.addEventListener('click', () => {
                this.modal.classList.add('open');
            });
        }

        if (this.btnClose) {
            this.btnClose.addEventListener('click', () => {
                this.modal.classList.remove('open');
            });
        }

        if (this.investigatorCtrl) {
            this.investigatorCtrl.addEventListener('change', (e) => {
                localStorage.setItem('mode_investigator', e.target.checked);
                this.applySettings();
            });
        }

        if (this.animationsCtrl) {
            this.animationsCtrl.addEventListener('change', (e) => {
                localStorage.setItem('no_animations', e.target.checked);
                this.applySettings();
            });
        }
    }

    applySettings() {
        // Modo Investigador revela detalles de analisis
        const invData = document.getElementById('investigator-data');
        if (invData) {
            invData.style.display = this.investigatorCtrl && this.investigatorCtrl.checked ? 'block' : 'none';
        }

        // Animaciones reducidadas en el CSS via variable o data attribute
        if (this.animationsCtrl && this.animationsCtrl.checked) {
            document.documentElement.setAttribute('data-reduce-animations', 'true');
        } else {
            document.documentElement.removeAttribute('data-reduce-animations');
        }
    }
}
