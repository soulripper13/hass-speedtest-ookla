/**
 * Ookla Speedtest Card - Simplified Version
 * Basic working version to test setup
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
import { cardLanguage, formatNumber, translate } from './ookla-speedtest-card-i18n.js?v=3.2.2';

class OoklaSpeedtestCardSimple extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
    this._hass = null;
  }

  static getConfigElement() {
    return document.createElement("ookla-speedtest-card-simple-editor");
  }

  static getStubConfig() {
    return {
      type: "custom:ookla-speedtest-card-simple",
      entities: {
        download: "sensor.ookla_speedtest_download",
        upload: "sensor.ookla_speedtest_upload",
        ping: "sensor.ookla_speedtest_ping"
      }
    };
  }

  setConfig(config) {
    this._config = { ...OoklaSpeedtestCardSimple.getStubConfig(), ...config };
    this.render();
    this.update();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._language !== cardLanguage(hass)) this.render();
    this.update();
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

  update() {
    if (!this._hass) return;
    
    const e = this._config.entities;
    const download = this._hass.states[e.download];
    const upload = this._hass.states[e.upload];
    const ping = this._hass.states[e.ping];
    
    const dlEl = this.shadowRoot.querySelector('.dl');
    const ulEl = this.shadowRoot.querySelector('.ul');
    const pingEl = this.shadowRoot.querySelector('.ping');
    
    const dlValid = download && download.state !== 'unknown' && download.state !== 'unavailable';
    const ulValid = upload && upload.state !== 'unknown' && upload.state !== 'unavailable';
    const pingValid = ping && ping.state !== 'unknown' && ping.state !== 'unavailable';

    if (dlEl) dlEl.textContent = dlValid ? `${formatNumber(this._hass, download.state)} ${translate(this._hass, 'mbps')}` : '--';
    if (ulEl) ulEl.textContent = ulValid ? `${formatNumber(this._hass, upload.state)} ${translate(this._hass, 'mbps')}` : '--';
    if (pingEl) pingEl.textContent = pingValid ? `${formatNumber(this._hass, ping.state)} ${translate(this._hass, 'ms')}` : '--';
  }

  render() {
    this._language = cardLanguage(this._hass);
    const t = key => translate(this._hass, key);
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
          color: var(--primary-text-color, #f8fafc);
          padding: 16px;
          border-radius: var(--ha-card-border-radius, 12px);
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
        .title { font-size: 18px; margin-bottom: 10px; font-weight: 700; }
        .row { 
          display: flex; 
          justify-content: space-between; 
          margin: 8px 0;
          gap: 10px;
        }
        .btn { 
          background: var(--ookla-accent-color, #0ea5e9);
          background: linear-gradient(135deg, var(--ookla-accent-color, #0ea5e9), color-mix(in srgb, var(--ookla-accent-color, #0ea5e9) 75%, black));
          color: white; 
          border: none; 
          padding: 12px 30px; 
          border-radius: 30px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 10px;
          width: 100%;
          transition: all 0.2s;
        }
        .btn:hover { opacity: 0.9; transform: scale(1.02); }
      </style>
      <div class="card">
        <div class="title">🌐 ${t('title')}</div>
        <div class="row"><span>⬇ ${t('download')}:</span> <span class="dl">--</span></div>
        <div class="row"><span>⬆ ${t('upload')}:</span> <span class="ul">--</span></div>
        <div class="row"><span>⏱ ${t('ping')}:</span> <span class="ping">--</span></div>
        <button class="btn">${t('go')}</button>
      </div>
    `;

    applyCardAppearance(this.shadowRoot, this._config);
    
    const btn = this.shadowRoot.querySelector('.btn');
    if (btn) {
      btn.addEventListener('click', () => {
        if (this._hass) {
          const entityId =
            this._config?.entities?.download ||
            this._config?.entities?.ping ||
            this._config?.entities?.upload;
          this._hass.callService('ookla_speedtest', 'run_speedtest', { entity_id: entityId });
          btn.textContent = translate(this._hass, 'testing');
          setTimeout(() => btn.textContent = translate(this._hass, 'go'), 3000);
        }
      });
    }
  }
}

customElements.define("ookla-speedtest-card-simple", OoklaSpeedtestCardSimple);

class OoklaSpeedtestCardSimpleEditor extends HTMLElement {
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
    
    container.appendChild(entitiesDiv);
    this.appendChild(container);
  }
}
customElements.define("ookla-speedtest-card-simple-editor", OoklaSpeedtestCardSimpleEditor);


window.customCards = window.customCards || [];
window.customCards.push({
  type: "ookla-speedtest-card-simple",
  name: "Ookla Speedtest - Simple Test",
  description: "Simplified test version"
});

console.info("%c OOKLA SPEEDTEST SIMPLE %c v3.0.5 ", "background: #0ea5e9; color: #fff; font-weight: bold;", "background: #1e293b; color: #fff;");
