/**
 * Translations for the Ookla Speedtest cards.
 *
 * To add a language, copy the `en` block, use the language code of Home
 * Assistant as its key (for example `fr` or `pt-BR`) and translate the values.
 * Missing texts fall back to English.
 */

const TRANSLATIONS = {
  en: {
    download: 'Download',
    upload: 'Upload',
    ping: 'Ping',
    jitter: 'Jitter',
    grade: 'Grade',
    mbps: 'Mbps',
    ms: 'ms',
    go: 'GO',
    run_test: 'Run Test',
    run_speed_test: 'Run Speed Test',
    testing: 'Testing...',
    loading: 'Loading...',
    title: 'Speedtest',
    internet_speed: 'Internet Speed',
    unknown_isp: 'Unknown ISP',
    unknown_server: 'Unknown Server',
    never: 'Never',
    never_tested: 'Never tested',
    just_now: 'Just now',
    minutes_ago: '{count} min ago',
    hours_ago: '{count} hours ago',
    view_results: 'View Results',
    no_data: 'No data',
    ping_min: 'Ping Min',
    ping_max: 'Ping Max',
    dl_ping: 'DL Ping',
    dl_jitter: 'DL Jitter',
    dl_plan: 'DL Plan',
    ul_ping: 'UL Ping',
    ul_jitter: 'UL Jitter',
    ul_plan: 'UL Plan'
  },
  de: {
    download: 'Download',
    upload: 'Upload',
    ping: 'Ping',
    jitter: 'Jitter',
    grade: 'Note',
    mbps: 'Mbit/s',
    ms: 'ms',
    go: 'LOS',
    run_test: 'Test starten',
    run_speed_test: 'Geschwindigkeit testen',
    testing: 'Test läuft …',
    loading: 'Wird geladen …',
    title: 'Speedtest',
    internet_speed: 'Internetgeschwindigkeit',
    unknown_isp: 'Unbekannter Anbieter',
    unknown_server: 'Unbekannter Server',
    never: 'Nie',
    never_tested: 'Noch nie getestet',
    just_now: 'Gerade eben',
    minutes_ago: 'Vor {count} Min.',
    hours_ago: 'Vor {count} Std.',
    view_results: 'Ergebnis ansehen',
    no_data: 'Keine Daten',
    ping_min: 'Ping min.',
    ping_max: 'Ping max.',
    dl_ping: 'DL-Ping',
    dl_jitter: 'DL-Jitter',
    dl_plan: 'DL-Tarif',
    ul_ping: 'UL-Ping',
    ul_jitter: 'UL-Jitter',
    ul_plan: 'UL-Tarif'
  }
};

const LABEL_KEYS = ['download', 'upload', 'ping', 'jitter', 'grade'];

/** Language the cards use: the user's Home Assistant language, or English. */
export function cardLanguage(hass) {
  const requested = hass?.locale?.language || hass?.language || 'en';
  if (TRANSLATIONS[requested]) return requested;
  const base = requested.split('-')[0];
  return TRANSLATIONS[base] ? base : 'en';
}

export function translate(hass, key, values = {}) {
  const text = TRANSLATIONS[cardLanguage(hass)][key] ?? TRANSLATIONS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

/**
 * Labels from the card config, with translated defaults.
 * The card picker saves the English default labels in the config, so a label
 * that still has its English default counts as not customized.
 */
export function translateLabels(hass, labels) {
  return Object.fromEntries(LABEL_KEYS.map(key => {
    const label = labels?.[key];
    return [key, label && label !== TRANSLATIONS.en[key] ? label : translate(hass, key)];
  }));
}

/** Use the decimal separator of the card language; other states stay as they are. */
export function formatNumber(hass, value) {
  const number = Number(value);
  if (value === null || value === '' || !Number.isFinite(number)) return value;
  return number.toLocaleString(cardLanguage(hass), { maximumFractionDigits: 20, useGrouping: false });
}
