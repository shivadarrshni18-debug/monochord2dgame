/**
 * Persistent localStorage helper for Eclipse Monochord.
 * Saves unlocked levels, best score, and user settings across refreshes.
 */
const SAVE_KEY = "eclipse_monochord_save";

const DEFAULTS = {
  unlockedLevel: 1,
  bestScore: 0,
  muted: false,
  glow: true,
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return {
      unlockedLevel:
        Number.isFinite(parsed.unlockedLevel) && parsed.unlockedLevel >= 1
          ? Math.min(3, Math.floor(parsed.unlockedLevel))
          : 1,
      bestScore:
        Number.isFinite(parsed.bestScore) && parsed.bestScore >= 0
          ? Math.floor(parsed.bestScore)
          : 0,
      muted: Boolean(parsed.muted),
      glow: parsed.glow !== false,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveData(patch) {
  try {
    const next = { ...loadSave(), ...patch };
    localStorage.setItem(SAVE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}
