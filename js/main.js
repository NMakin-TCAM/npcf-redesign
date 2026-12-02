(() => {
  "use strict";

  // The measured and partial readings below are ILLUSTRATIVE ONLY, not NPCF data.
  // Replace them with verified meter readings before presenting the demo as live data.
  // Bracketed text in a note, such as [office], is a template field for F&S to complete;
  // render() shows each one as a gray placeholder chip.
  const STATES = {
    measured: {
      value: 12500, // illustrative
      unit: "kBTU",
      statusLabel: "Measured",
      compareText: "42% of this building's 12-month average (illustrative).",
      rampIndex: 1,
      note: "",
      announce: "Measured state. Illustrative reading of 12,500 kBTU, 42% of this building's 12-month average."
    },
    partial: {
      value: 18400, // illustrative
      unit: "kBTU",
      statusLabel: "Partially metered",
      compareText: "61% of this building's 12-month average; some channels are excluded (illustrative).",
      rampIndex: 2,
      note: "Partial coverage: [missing meters or channels]. Responsible office: [office]. Full reporting is expected by [expected date].",
      announce: "Partially metered state. Illustrative reading of 18,400 kBTU, 61% of this building's 12-month average, with some channels excluded. The note below is a template for F&S to list the missing channels, the responsible office, and the expected date."
    },
    none: {
      value: null,
      unit: "kBTU",
      statusLabel: "Not metered",
      compareText: "Comparison unavailable: no measured value.",
      rampIndex: null,
      note: "Reporting is unavailable because [reason]. Responsible office: [office]. Reporting is expected to resume by [expected date].",
      announce: "Not metered. No measured value is available. The note below is a template for F&S to complete with the reason, the responsible office, and the date reporting is expected to resume."
    }
  };

  const RAMP_STEPS = 5;
  const PLACEHOLDER = /(\[[^\]]+\])/;

  // Direct fix for the NaN bug: anything that is not a finite number becomes "No data".
  function formatValue(v) {
    return Number.isFinite(v) ? v.toLocaleString() : "No data";
  }

  // Builds the note with DOM nodes (no innerHTML), turning [bracketed] fields into chips.
  function renderNote(el, text) {
    el.replaceChildren();
    if (!text) return;

    if (PLACEHOLDER.test(text)) {
      const label = document.createElement("span");
      label.className = "tile-note-label";
      label.textContent = "Template (F&S to complete):";
      el.append(label, " ");
    }

    text.split(PLACEHOLDER).forEach((part) => {
      if (!part) return;
      if (PLACEHOLDER.test(part)) {
        const chip = document.createElement("span");
        chip.className = "placeholder";
        chip.textContent = part;
        el.append(chip);
      } else {
        el.append(part);
      }
    });
  }

  function init() {
    const tile = document.getElementById("tile");
    const value = document.getElementById("tile-value");
    const unit = document.getElementById("tile-unit");
    const status = document.getElementById("status-tag");
    const compare = document.getElementById("tile-compare");
    const note = document.getElementById("tile-note");
    const ramp = document.getElementById("ramp-wrap");
    const marker = document.getElementById("ramp-marker");
    const live = document.getElementById("live");
    const buttons = Array.from(document.querySelectorAll(".toggle-btn"));

    if (!tile || !value || !unit || !status || !compare || !note || !ramp || !marker || !live || buttons.length === 0) {
      console.error("NPCF redesign: required tile elements are missing.");
      return;
    }

    function render(key) {
      const state = STATES[key];
      if (!state) return;

      tile.dataset.state = key;
      value.textContent = formatValue(state.value);
      unit.textContent = state.unit;
      unit.hidden = !Number.isFinite(state.value);
      status.textContent = state.statusLabel;
      compare.textContent = state.compareText;
      renderNote(note, state.note);
      note.hidden = state.note.length === 0;

      if (state.rampIndex !== null) {
        marker.style.left = `${(state.rampIndex + 0.5) * (100 / RAMP_STEPS)}%`;
        ramp.setAttribute("aria-label", `Energy-use scale from lower to higher use. The marker is on step ${state.rampIndex + 1} of ${RAMP_STEPS} (illustrative).`);
      } else {
        marker.style.left = ""; // leave positioning to the CSS; the marker is hidden in this state
        ramp.setAttribute("aria-label", "Energy-use scale from lower to higher use. No position is shown because there is no measured value.");
      }

      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.state === key));
      });
      live.textContent = state.announce;
    }

    buttons.forEach((button, index) => {
      button.addEventListener("click", () => render(button.dataset.state));

      // Optional: left and right arrow keys move between the toggle buttons.
      button.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const next = buttons[(index + direction + buttons.length) % buttons.length];
        next.focus();
        render(next.dataset.state);
      });
    });

    // Default to the honest current state, so the first thing a reader sees matches the real dashboard.
    render("none");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();