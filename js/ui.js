/**
 * Wires DOM controls, main menu navigation, and modals to application callbacks.
 */
export function bindUI({
  onPluck,
  onRatioChange,
  onToggleMute,
  onSetMuted,
  onEnterGame,
  onReturnToMenu,
}) {
  const mainMenu = document.getElementById("main-menu");
  const gameViews = document.querySelectorAll('[data-view="game"]');
  const backMenuBtn = document.getElementById("back-menu-btn");

  const playBtn = document.getElementById("menu-play-btn");
  const levelsBtn = document.getElementById("menu-levels-btn");
  const guidelinesBtn = document.getElementById("menu-guidelines-btn");
  const settingsBtn = document.getElementById("menu-settings-btn");

  const modalBackdrop = document.getElementById("modal-backdrop");
  const modals = {
    levels: document.getElementById("modal-levels"),
    guidelines: document.getElementById("modal-guidelines"),
    settings: document.getElementById("modal-settings"),
  };

  const pluckBtn = document.getElementById("pluck-btn");
  const ratioSlider = document.getElementById("ratio-slider");
  const ratioValue = document.getElementById("ratio-value");
  const telemetryRatio = document.getElementById("telemetry-ratio");
  const telemetryFreq = document.getElementById("telemetry-freq");
  const muteBtn = document.getElementById("mute-btn");
  const settingSound = document.getElementById("setting-sound");
  const settingGlow = document.getElementById("setting-glow");

  const updateReadouts = (value) => {
    const formatted = value.toFixed(2);
    if (ratioValue) ratioValue.textContent = formatted;
    if (telemetryRatio) telemetryRatio.textContent = formatted;
    if (telemetryFreq) {
      const hz = Math.round(220 / value);
      telemetryFreq.textContent = `${hz} Hz`;
    }
  };

  const syncMuteUI = (muted) => {
    if (muteBtn) {
      muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      muteBtn.setAttribute("aria-pressed", String(muted));
    }
    if (settingSound) {
      settingSound.checked = !muted;
    }
  };

  const closeModals = () => {
    if (modalBackdrop) modalBackdrop.classList.add("hidden");
    Object.values(modals).forEach((el) => el && el.classList.add("hidden"));
  };

  const openModal = (key) => {
    closeModals();
    if (modalBackdrop && modals[key]) {
      modalBackdrop.classList.remove("hidden");
      modals[key].classList.remove("hidden");
    }
  };

  const enterGame = (ratio, levelId) => {
    closeModals();
    if (mainMenu) mainMenu.classList.add("hidden");
    gameViews.forEach((el) => el.classList.remove("hidden"));
    if (typeof ratio === "number" && ratioSlider) {
      ratioSlider.value = String(ratio);
      updateReadouts(ratio);
      onRatioChange(ratio);
    }
    if (onEnterGame) onEnterGame(levelId);
  };

  const returnToMenu = () => {
    closeModals();
    gameViews.forEach((el) => el.classList.add("hidden"));
    if (mainMenu) mainMenu.classList.remove("hidden");
    if (onReturnToMenu) onReturnToMenu();
  };

  if (playBtn) playBtn.addEventListener("click", () => enterGame());
  if (levelsBtn) levelsBtn.addEventListener("click", () => openModal("levels"));
  if (guidelinesBtn) guidelinesBtn.addEventListener("click", () => openModal("guidelines"));
  if (settingsBtn) settingsBtn.addEventListener("click", () => openModal("settings"));
  if (backMenuBtn) backMenuBtn.addEventListener("click", returnToMenu);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModals);
  });

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModals();
    });
  }

  document.querySelectorAll("[data-level]").forEach((card) => {
    card.addEventListener("click", () => {
      const ratio = Number(card.dataset.ratio);
      const levelId = Number(card.dataset.level) || 1;
      enterGame(Number.isFinite(ratio) ? ratio : 0.5, levelId);
    });
  });

  if (pluckBtn) {
    pluckBtn.addEventListener("click", onPluck);
  }

  if (ratioSlider) {
    ratioSlider.addEventListener("input", () => {
      const value = Number(ratioSlider.value);
      updateReadouts(value);
      onRatioChange(value);
    });
    updateReadouts(Number(ratioSlider.value));
  }

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      syncMuteUI(onToggleMute());
    });
  }

  if (settingSound) {
    settingSound.addEventListener("change", () => {
      const muted = !settingSound.checked;
      if (onSetMuted) onSetMuted(muted);
      syncMuteUI(muted);
    });
  }

  if (settingGlow) {
    settingGlow.addEventListener("change", () => {
      document.body.classList.toggle("no-glow", !settingGlow.checked);
    });
  }
}
