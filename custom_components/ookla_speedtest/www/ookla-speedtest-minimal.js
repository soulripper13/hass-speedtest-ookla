/**
 * Ookla Speedtest Card - Minimal Version
 * A clean, simple speedtest card with large typography
 *
 * Version: 3.0.5 - Theme-adaptive background using HA CSS variables
 *
 * Layout Compatibility:
 * - Masonry: Returns card size for proper column distribution
 * - Sections: Uses 4 columns x 3 rows grid by default
 * - Both layouts fully supported with proper height handling
 * - Added cache busting support
 */

import { applyCardAppearance, createAppearanceEditor } from './ookla-speedtest-card-utils.js?v=3.2.2';
import { cardLanguage, translate, translateLabels } from './ookla-speedtest-card-i18n.js?v=3.2.2';

class OoklaSpeedtestMinimal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
    this._hass = null;
  }

  static getConfigElement() {
    return document.createElement("ookla-speedtest-minimal-editor");
  }

  static getStubConfig() {
    return {
      type: "custom:ookla-speedtest-minimal",
      entities: {
        download: "sensor.ookla_speedtest_download",
        upload: "sensor.ookla_speedtest_upload",
        ping: "sensor.ookla_speedtest_ping",
        isp: "sensor.ookla_speedtest_isp"
      },
      labels: {
        download: "Download",
        upload: "Upload",
        ping: "Ping"
      }
    };
  }

  setConfig(config) {
    this._config = { ...OoklaSpeedtestMinimal.getStubConfig(), ...config };
    applyCardAppearance(this.shadowRoot, this._config);
  }

  set hass(hass) {
    this._hass = hass;
    if (this.isConnected && this._language !== cardLanguage(hass)) this.render();
    this.updateCard();
  }

  connectedCallback() {
    this.render();
    this.updateCard();
  }

  /**
   * Card size for Masonry view (1 = 50px)
   * This helps masonry layout calculate proper column distribution
   */
  getCardSize() {
    return 6; // ~300px height
  }

  /**
   * Layout options for Sections view
   * Sections use a 12-column grid system
   * 
   * grid_columns: How many columns the card should occupy (1-12)
   * grid_rows: How many rows the card should occupy (1+), each row is ~56px
   * grid_min/max: Constraints for user resizing
   */
  static getLayoutOptions() {
    return {
      grid_columns: null,     // Automatic width
      grid_rows: null,        // Automatic height
    };
  }

  getLayoutOptions() {
    return {
      grid_columns: null,     // Automatic width
      grid_rows: null,        // Automatic height
    };
  }

  updateCard() {
    if (!this._hass) return;
    
    const e = this._config.entities;
    const download = this._getState(e.download);
    const upload = this._getState(e.upload);
    const ping = this._getState(e.ping);
    const isp = this._getState(e.isp);

    const dlEl = this.shadowRoot.querySelector('.speed-download');
    const ulEl = this.shadowRoot.querySelector('.speed-upload');
    const pingEl = this.shadowRoot.querySelector('.ping-value');
    const ispEl = this.shadowRoot.querySelector('.isp-text');

    const dlValid = typeof download === 'number' && !isNaN(download);
    const ulValid = typeof upload === 'number' && !isNaN(upload);
    const pingValid = typeof ping === 'number' && !isNaN(ping);

    if (dlEl) dlEl.textContent = dlValid ? `${Math.round(download)} ${translate(this._hass, 'mbps')}` : '--';
    if (ulEl) ulEl.textContent = ulValid ? `${Math.round(upload)} ${translate(this._hass, 'mbps')}` : '--';
    if (pingEl) pingEl.textContent = pingValid ? `${Math.round(ping)} ${translate(this._hass, 'ms')}` : '--';
    if (ispEl) ispEl.textContent = (isp && isp !== 'unknown' && isp !== 'unavailable') ? isp : translate(this._hass, 'unknown_isp');

    // Color coding
    if (dlEl && dlValid) {
      dlEl.style.color = download > 100 ? '#38bdf8' : download > 50 ? '#fbbf24' : '#ef4444';
    }
    if (ulEl && ulValid) {
      ulEl.style.color = upload > 50 ? '#a78bfa' : upload > 20 ? '#fbbf24' : '#ef4444';
    }
  }

  _getState(entityId) {
    if (!this._hass || !entityId) return null;
    const state = this._hass.states[entityId];
    if (!state || state.state === 'unknown' || state.state === 'unavailable') return null;
    const num = parseFloat(state.state);
    return !isNaN(num) ? num : state.state;
  }
  
  _showMoreInfo(entityId) {
    if (!entityId) return;
    const event = new CustomEvent('hass-more-info', {
      bubbles: true,
      composed: true,
      detail: { entityId }
    });
    this.dispatchEvent(event);
  }

  _runTest() {
    if (this._hass) {
      const entityId =
        this._config?.entities?.download ||
        this._config?.entities?.ping ||
        this._config?.entities?.upload;
      this._hass.callService(
        'ookla_speedtest',
        'run_speedtest',
        entityId ? { entity_id: entityId } : {}
      );
      const btn = this.shadowRoot.querySelector('.test-btn');
      if (btn) {
        btn.textContent = translate(this._hass, 'testing');
        setTimeout(() => btn.textContent = translate(this._hass, 'run_speed_test'), 3000);
      }
    }
  }

  render() {
    this._language = cardLanguage(this._hass);
    const t = key => translate(this._hass, key);
    const labels = translateLabels(this._hass, this._config.labels);
    
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 100%;
          box-sizing: border-box;
          container-type: inline-size;
        }

        * {
          box-sizing: border-box;
        }

        .card {
          background: var(--ha-card-background, var(--card-background-color, rgba(15, 23, 42, 0.6)));
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-radius: var(--ha-card-border-radius, 12px);
          padding: 20px;
          color: var(--primary-text-color, #f8fafc);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(255, 255, 255, 0.08)));
          box-shadow: var(--ha-card-box-shadow, none);
          width: 100%;
          height: 100%;
          min-height: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          /* Ensure card fills available space in sections view */
          flex: 1;
          direction: ltr;
        }
        .isp-text {
          font-size: 11px;
          color: var(--secondary-text-color, #94a3b8);
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 20px;
          font-weight: 600;
        }
        .speeds {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
        }
        .speed-block {
          flex: 1;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .speed-block:hover {
          transform: translateY(-2px);
        }
        .speed-label {
          font-size: 10px;
          color: var(--secondary-text-color, #94a3b8);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 600;
        }
        .speed-value {
          font-size: 36px;
          font-weight: 800;
          line-height: 1;
          transition: color 0.3s;
          letter-spacing: -1px;
        }
        .arrow-down { color: #38bdf8; }
        .arrow-up { color: #a78bfa; }
        .ping-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: var(--secondary-text-color, #94a3b8);
          margin-bottom: 24px;
          background: var(--secondary-background-color, rgba(255,255,255,0.03));
          padding: 8px 16px;
          border-radius: 12px;
          width: fit-content;
          cursor: pointer;
          transition: background 0.2s;
        }
        .ping-row:hover {
          background: var(--secondary-background-color, rgba(255,255,255,0.08));
        }
        .ping-value {
          color: #fbbf24;
          font-weight: 700;
        }
        .test-btn {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 16px;
          background: var(--ookla-accent-color, #0ea5e9);
          background: linear-gradient(135deg, var(--ookla-accent-color, #0ea5e9), color-mix(in srgb, var(--ookla-accent-color, #0ea5e9) 75%, black));
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.3);
        }
        .test-btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(14, 165, 233, 0.4);
        }
        .test-btn:active {
          transform: translateY(0);
        }
      </style>
      
      <div class="card">
        <div class="isp-text">${t('internet_speed')}</div>
        
        <div class="speeds">
          <div class="speed-block speed-block-dl">
            <div class="speed-label">
              <span class="arrow-down">⬇</span> ${labels.download}
            </div>
            <div class="speed-value speed-download">--</div>
          </div>
          <div class="speed-block speed-block-ul">
            <div class="speed-label">
              <span class="arrow-up">⬆</span> ${labels.upload}
            </div>
            <div class="speed-value speed-upload">--</div>
          </div>
        </div>
        
        <div class="ping-row">
          <span>⚡</span> ${labels.ping}: <span class="ping-value">--</span>
        </div>
        
        <button class="test-btn">${t('run_speed_test')}</button>
      </div>
    `;

    applyCardAppearance(this.shadowRoot, this._config);

    this.shadowRoot.querySelector('.test-btn')?.addEventListener('click', () => this._runTest());
    
    // Interactive elements
    const e = this._config.entities;
    this.shadowRoot.querySelector('.speed-block-dl')?.addEventListener('click', () => this._showMoreInfo(e.download));
    this.shadowRoot.querySelector('.speed-block-ul')?.addEventListener('click', () => this._showMoreInfo(e.upload));
    this.shadowRoot.querySelector('.ping-row')?.addEventListener('click', () => this._showMoreInfo(e.ping));
  }
}

customElements.define("ookla-speedtest-minimal", OoklaSpeedtestMinimal);

class OoklaSpeedtestMinimalEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this.render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._elements && this._language !== cardLanguage(hass)) {
      this._elements = null;
      this.render();
    }
    if (this._elements) {
      this._elements.forEach(el => el.hass = hass);
    }
  }

  configChanged(newConfig) {
    const event = new CustomEvent("config-changed", {
      detail: { config: newConfig },
      bubbles: true,
      composed: true,
    });
    this.dispatchEvent(event);
  }

  render() {
    if (this._elements) return;

    this.innerHTML = '';
    this._elements = [];
    this._language = cardLanguage(this._hass);
    const t = (key, values) => translate(this._hass, key, values);

    const container = document.createElement('div');
    container.style.cssText = "display: flex; flex-direction: column; gap: 12px; padding: 10px;";
    container.appendChild(createAppearanceEditor(this));

    // Labels Section
    const labelsDiv = document.createElement('div');
    labelsDiv.style.cssText = "border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; padding: 10px; background: var(--card-background-color, rgba(0,0,0,0.2));";
    labelsDiv.innerHTML = `<div style="font-weight: 500; margin-bottom: 10px; color: var(--primary-text-color); font-size: 14px;">${t('editor_labels')}</div>`;

    const labelValues = translateLabels(this._hass, this._config.labels);
    const createLabelInput = (key) => {
      const div = document.createElement('div');
      div.style.cssText = "display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;";
      
      const lbl = document.createElement('label');
      lbl.innerText = t(key);
      lbl.style.cssText = "font-size: 13px; color: var(--primary-text-color);";
      div.appendChild(lbl);

      const input = document.createElement('input');
      input.type = "text";
      input.value = labelValues[key];
      input.style.cssText = "padding: 6px; border-radius: 4px; border: 1px solid var(--divider-color, #888); background: var(--card-background-color, #fff); color: var(--primary-text-color, #000); width: 100px;";
      input.addEventListener('change', (e) => {
        const labels = { ...(this._config.labels || {}) };
        labels[key] = e.target.value;
        this.configChanged({ ...this._config, labels });
      });
      
      div.appendChild(input);
      return div;
    };

    labelsDiv.appendChild(createLabelInput('download'));
    labelsDiv.appendChild(createLabelInput('upload'));
    labelsDiv.appendChild(createLabelInput('ping'));
    container.appendChild(labelsDiv);

    const entitiesDiv = document.createElement('div');
    entitiesDiv.style.cssText = "border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; padding: 10px; background: var(--card-background-color, rgba(0,0,0,0.2));";
    entitiesDiv.innerHTML = `<div style="font-weight: 500; margin-bottom: 10px; color: var(--primary-text-color); font-size: 14px;">${t('editor_entities')}</div>`;

    const createPicker = (key, label) => {
      const div = document.createElement('div');
      div.style.marginBottom = "12px";
      
      const lbl = document.createElement('label');
      lbl.innerText = label;
      lbl.style.cssText = "font-size: 12px; color: var(--secondary-text-color); margin-bottom: 4px; display: block;";
      div.appendChild(lbl);

      const picker = document.createElement('ha-entity-picker');
      picker.hass = this._hass;
      picker.value = (this._config.entities && this._config.entities[key]) || '';
      picker.includeDomains = ['sensor'];
      picker.allowCustomEntity = true;
      picker.addEventListener('value-changed', (e) => {
        const entities = { ...(this._config.entities || {}) };
        entities[key] = e.detail.value;
        this.configChanged({ ...this._config, entities });
      });
      
      this._elements.push(picker);
      div.appendChild(picker);
      return div;
    };

    entitiesDiv.appendChild(createPicker('download', t('editor_download_entity')));
    entitiesDiv.appendChild(createPicker('upload', t('editor_upload_entity')));
    entitiesDiv.appendChild(createPicker('ping', t('editor_ping_entity')));
    entitiesDiv.appendChild(createPicker('isp', t('editor_isp_entity')));
    
    container.appendChild(entitiesDiv);
    this.appendChild(container);
  }
}
customElements.define("ookla-speedtest-minimal-editor", OoklaSpeedtestMinimalEditor);


window.customCards = window.customCards || [];
window.customCards.push({
  type: "ookla-speedtest-minimal",
  name: "Ookla Speedtest - Minimal",
  description: "Clean minimal speedtest card with large typography",
  preview: true
});

console.info("%c OOKLA SPEEDTEST MINIMAL %c v3.0.5 ", "background: #00d2ff; color: #fff; font-weight: bold;", "background: #1e293b; color: #fff;");
