import { Application } from "@hotwired/stimulus";
import "./styles/main.css";

// Import Web Components
import "./components/providers/game-provider.js";
import "./components/providers/game-list-provider.js";

import "./components/game/gameboard.js";
import "./components/game/elements/score-popover.js";
import "./components/game/elements/header.js";
import "./components/game/elements/game-timer.js";
import "./components/game/elements/time-expiry-modal.js";
import "./components/game/elements/scores.js";

import "./components/modal/modal.js";
import "./components/game/elements/score.js";
import "./components/game/elements/player-name.js";
import "./components/game/elements/current-score.js";

import "./components/game-detail/form.js";
import "./components/game-detail/header.js";
import "./components/game-detail/player-list.js";
import "./components/game-detail/save-template-modal.js";
import "./components/game-detail/template-select.js";

import "./components/games-list.js";
import "./components/game-list/game.js";

import "./components/auth/auth-controls.js";

import { initBarba } from "./barba-init.js";
import { initAnalytics } from "./services/analytics.js";

const application = Application.start();
window.Stimulus = application;

initBarba();
initAnalytics();

if (import.meta.env.VITE_FIREBASE_API_KEY) {
  import("./services/firebase.js").then(({ tryResumeSession, activateSync }) => {
    tryResumeSession().then(async (userId) => {
      if (!userId) return;
      await activateSync(userId);
    }).catch(err => {
      console.error("Firebase initialization failed, using local-only storage:", err);
    });
  });
}
