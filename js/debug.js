export class DebugPanel {
  constructor(onCameraPreset) {
    this.toggleBtn = document.getElementById('debug-toggle');
    this.panel = document.getElementById('debug-panel');
    this.statsEl = document.getElementById('debug-stats');
    this.logsEl = document.getElementById('debug-logs');
    this.clearBtn = document.getElementById('debug-clear');

    this.frames = 0;
    this.lastTime = performance.now();
    this.fps = 60;
    this.hasError = false;

    this._bindUI(onCameraPreset);
    this._hookErrors();
    this.log('Sistem başlatıldı (Faz 1.1)', 'info');
  }

  _bindUI(onCameraPreset) {
    this.toggleBtn.addEventListener('click', () => {
      this.panel.classList.toggle('hidden');
    });

    this.clearBtn.addEventListener('click', () => {
      this.logsEl.innerHTML = '';
      this.hasError = false;
      this.toggleBtn.style.borderColor = 'rgba(0, 240, 255, 0.5)';
    });

    document.querySelectorAll('.debug-cam-btns button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onCameraPreset) onCameraPreset(btn.dataset.cam);
      });
    });
  }

  _hookErrors() {
    window.addEventListener('error', (e) => {
      this.log(`HATA: ${e.message} (${e.filename?.split('/').pop()}:${e.lineno})`, 'error');
    });

    window.addEventListener('unhandledrejection', (e) => {
      this.log(`PROMISE HATA: ${e.reason}`, 'error');
    });

    const origErr = console.error.bind(console);
    console.error = (...args) => {
      origErr(...args);
      this.log(args.join(' '), 'error');
    };

    const origWarn = console.warn.bind(console);
    console.warn = (...args) => {
      origWarn(...args);
      this.log(args.join(' '), 'warn');
    };
  }

  log(message, type = 'info') {
    const item = document.createElement('div');
    item.className = `log-item log-${type}`;
    const time = new Date().toLocaleTimeString('tr-TR', { hour12: false });
    item.textContent = `[${time}] ${message}`;
    this.logsEl.prepend(item);

    // En fazla 30 log tut (bellek dostu)
    while (this.logsEl.children.length > 30) {
      this.logsEl.removeChild(this.logsEl.lastChild);
    }

    if (type === 'error') {
      this.hasError = true;
      this.toggleBtn.style.borderColor = '#ef4444';
    }
  }

  update(renderer, camera) {
    this.frames++;
    const now = performance.now();
    const delta = now - this.lastTime;

    if (delta >= 500) {
      this.fps = Math.round((this.frames * 1000) / delta);
      this.frames = 0;
      this.lastTime = now;

      const errMark = this.hasError ? ' ⚠' : '';
      this.toggleBtn.textContent = `DBG | ${this.fps} FPS${errMark}`;

      if (!this.panel.classList.contains('hidden')) {
        const info = renderer.info.render;
        const p = camera.position;
        this.statsEl.innerHTML =
          `FPS: <b>${this.fps}</b> | DPR: ${renderer.getPixelRatio().toFixed(1)}<br>` +
          `Draw Calls: <b>${info.calls}</b> | Üçgen: <b>${(info.triangles / 1000).toFixed(1)}K</b><br>` +
          `Kamera: X:${p.x.toFixed(1)} Y:${p.y.toFixed(1)} Z:${p.z.toFixed(1)}`;
      }
    }
  }
}