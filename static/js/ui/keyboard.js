export class KeyboardUI {
    constructor(inputElement, lowerLimitElement, upperLimitElement) {
        this.keyboardPanel = document.getElementById('math-keyboard');
        this.btnToggle = document.getElementById('btn-toggle-keyboard');
        this.btnClose = document.getElementById('btn-close-keyboard');
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.kb-tab-content');
        this.keys = document.querySelectorAll('.key[data-val]');
        this.actionKeys = {
            backspace: document.getElementById('kb-backspace'),
            clear: document.getElementById('kb-clear'),
            space: document.getElementById('kb-space'),
            left: document.getElementById('kb-left'),
            right: document.getElementById('kb-right')
        };

        // El input activo por defecto
        this.activeField = inputElement;

        // Escuchar focus global para cambiar destino del teclado
        [inputElement, lowerLimitElement, upperLimitElement].forEach(el => {
            if (el) {
                el.addEventListener('focus', () => { this.activeField = el; });
            }
        });

        this.bindEvents();
    }

    bindEvents() {
        if (this.btnToggle && this.keyboardPanel) {
            this.btnToggle.addEventListener('click', () => {
                this.keyboardPanel.classList.toggle('collapsed');
            });
        }

        if (this.btnClose && this.keyboardPanel) {
            this.btnClose.addEventListener('click', () => {
                this.keyboardPanel.classList.add('collapsed');
            });
        }

        // Tabs Logic
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetTab = e.target.getAttribute('data-tab');
                this.tabBtns.forEach(b => b.classList.remove('active'));
                this.tabContents.forEach(c => c.classList.remove('active'));

                e.target.classList.add('active');
                document.getElementById(`kb-${targetTab}`).classList.add('active');
            });
        });

        // Valores regulares
        this.keys.forEach(key => {
            key.addEventListener('click', () => {
                const val = key.getAttribute('data-val');
                this.insertText(val);
            });
        });

        // Action keys
        if (this.actionKeys.backspace) {
            this.actionKeys.backspace.addEventListener('click', () => this.handleBackspace());
        }
        if (this.actionKeys.clear) {
            this.actionKeys.clear.addEventListener('click', () => {
                if (this.activeField) {
                    this.activeField.value = '';
                    this.activeField.focus();
                }
            });
        }
        if (this.actionKeys.space) {
            this.actionKeys.space.addEventListener('click', () => this.insertText(' '));
        }
        if (this.actionKeys.left) {
            this.actionKeys.left.addEventListener('click', () => this.moveCursor(-1));
        }
        if (this.actionKeys.right) {
            this.actionKeys.right.addEventListener('click', () => this.moveCursor(1));
        }
    }

    insertText(val) {
        if (!this.activeField) return;

        const start = this.activeField.selectionStart || 0;
        const end = this.activeField.selectionEnd || 0;
        const currentText = this.activeField.value || "";

        this.activeField.value = currentText.substring(0, start) + val + currentText.substring(end);

        // Focus the field and restore cursor position
        this.activeField.focus();
        const cursorPosition = start + val.length;
        this.activeField.setSelectionRange(cursorPosition, cursorPosition);

        // Trigger input event para cualquier validación
        this.activeField.dispatchEvent(new Event('input'));
    }

    handleBackspace() {
        if (!this.activeField) return;

        const start = this.activeField.selectionStart || 0;
        const end = this.activeField.selectionEnd || 0;
        const text = this.activeField.value || "";

        if (start === end && start > 0) {
            this.activeField.value = text.substring(0, start - 1) + text.substring(end);
            this.activeField.setSelectionRange(start - 1, start - 1);
        } else if (start !== end) {
            this.activeField.value = text.substring(0, start) + text.substring(end);
            this.activeField.setSelectionRange(start, start);
        }
        this.activeField.focus();
        this.activeField.dispatchEvent(new Event('input'));
    }

    moveCursor(offset) {
        if (!this.activeField) return;
        const pos = (this.activeField.selectionStart || 0) + offset;
        const targetPos = Math.max(0, Math.min(pos, this.activeField.value.length));
        this.activeField.focus();
        this.activeField.setSelectionRange(targetPos, targetPos);
    }
}
