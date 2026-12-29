/**
 * Wires DOM controls to application callbacks.
 */
export function bindUI({ onPluck, onRatioChange, onToggleMute }) {
  const pluckBtn = document.getElementById("pluck-btn");
  const ratioSlider = document.getElementById("ratio-slider");
  const ratioValue = document.getElementById("ratio-value");
  const muteBtn = document.getElementById("mute-btn");

  if (pluckBtn) {
    pluckBtn.addEventListener("click", onPluck);
  }

  if (ratioSlider && ratioValue) {
    ratioSlider.addEventListener("input", () => {
      const value = Number(ratioSlider.value);
      ratioValue.textContent = value.toFixed(2);
      onRatioChange(value);
    });
    ratioValue.textContent = Number(ratioSlider.value).toFixed(2);
  }

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      const muted = onToggleMute();
      muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      muteBtn.setAttribute("aria-pressed", String(muted));
    });
  }
}
