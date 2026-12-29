/**
 * Wires DOM controls to application callbacks.
 */
export function bindUI({ onPluck, onRatioChange, onToggleMute }) {
  const pluckBtn = document.getElementById("pluck-btn");
  const ratioSlider = document.getElementById("ratio-slider");
  const ratioValue = document.getElementById("ratio-value");
  const telemetryRatio = document.getElementById("telemetry-ratio");
  const telemetryFreq = document.getElementById("telemetry-freq");
  const muteBtn = document.getElementById("mute-btn");

  const updateReadouts = (value) => {
    const formatted = value.toFixed(2);
    if (ratioValue) ratioValue.textContent = formatted;
    if (telemetryRatio) telemetryRatio.textContent = formatted;
    if (telemetryFreq) {
      const hz = Math.round(220 / value);
      telemetryFreq.textContent = `${hz} Hz`;
    }
  };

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
      const muted = onToggleMute();
      muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      muteBtn.setAttribute("aria-pressed", String(muted));
    });
  }
}
