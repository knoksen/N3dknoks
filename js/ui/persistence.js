// Lagrer notater og innstillinger lokalt (localStorage) mellom økter.
// Dokumentene selv (PDF-er og bilder) lagres ikke, bare tekst og innstillinger.

const STORAGE_KEY = 'norge-i-3d:state:v1';
const SAVE_DELAY_MS = 400;

const defaults = () => ({
  version: 1,
  notes: {},
  settings: {}
});

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults();
    return {
      version: 1,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}
    };
  } catch {
    return defaults();
  }
}

export function createPersistence() {
  const state = readStorage();
  let timer = null;

  function flush() {
    if (timer) { clearTimeout(timer); timer = null; }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Kunne ikke lagre lokale data:', error);
    }
  }

  function scheduleSave() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, SAVE_DELAY_MS);
  }

  window.addEventListener('beforeunload', flush);
  window.addEventListener('pagehide', flush);

  return {
    getNotes(projectKey) {
      const value = state.notes[projectKey];
      return typeof value === 'string' ? value : '';
    },
    setNotes(projectKey, text) {
      if (text) state.notes[projectKey] = text;
      else delete state.notes[projectKey];
      scheduleSave();
    },
    getSetting(name, fallback) {
      return Object.prototype.hasOwnProperty.call(state.settings, name) ? state.settings[name] : fallback;
    },
    setSetting(name, value) {
      state.settings[name] = value;
      scheduleSave();
    },
    clearAll() {
      state.notes = {};
      state.settings = {};
      flush();
    },
    flush
  };
}
