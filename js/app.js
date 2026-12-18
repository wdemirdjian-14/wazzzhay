// ============================================================================
// app.js — routeur, écrans et lecteur d'exercices de Wazzzhay.
// Application d'une seule page, sans dépendance : tout tient dans le navigateur.
// ============================================================================
import { UNITS, LESSONS, DIALOGUES, ALL_ITEMS, ALPHABET } from "../data/content.js";
import * as S from "./store.js";
import { makeSession, makeBlitz, makePairs, checkText, shuffle, norm } from "./engine.js";
import { initAudio, speak, stopSpeaking, hasArmenianVoice, hasTurkishVoice,
         audioAvailable, autoMode, toTurkish, voiceNames, onVoicesReady,
         chargerEnregistrements, nombreLivres } from "./audio.js";
import * as N from "./notify.js";
import { initDb, nombreDeSons, tousLesIds } from "./db.js";
import * as Studio from "./studio.js";

const app = document.getElementById("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const vibrate = ms => { try { navigator.vibrate?.(ms); } catch {} };
// Toute lecture passe par ici : le mode de voix choisi dans les réglages s'applique partout.
const dire = (item, opts = {}) => speak(item, { mode: S.settings().voiceMode || "auto", ...opts });
const fmtSecs = s => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}`);

let installEvent = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; });

function toast(msg) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// ---------------------------------------------------------------- icônes SVG
const ICON = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 4h7v16H4z"/><path d="M13 4h7v16h-7z"/></svg>',
  game: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12h2m2 0h2M12 8v2m0 2v2"/></svg>',
  me:   '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/></svg>',
  flame: "🔥", star: "⭐"
};

// ---------------------------------------------------------------- ossature
function chrome(active, body) {
  const st = S.state();
  return `
  <div class="screen">
    <header class="topbar">
      <div class="brand">Wa<span>zzz</span>hay</div>
      <span class="pill" title="Jours d'affilée">${ICON.flame} ${st.streak}</span>
      <span class="pill" title="Points">${ICON.star} ${st.xp}</span>
    </header>
    <div class="content">${body}</div>
    <nav class="tabbar">
      ${[["", "home", "Aujourd'hui"], ["lecons", "book", "Leçons"], ["jeux", "game", "Jeux"], ["moi", "me", "Moi"]]
      .map(([h, i, l]) => `<a href="#/${h}" class="${active === h ? "on" : ""}">${ICON[i]}<span>${l}</span></a>`).join("")}
    </nav>
  </div>`;
}

// ---------------------------------------------------------------- bienvenue
function viewWelcome() {
  app.innerHTML = `
  <div class="screen"><div class="content full stack" style="justify-content:center;padding-top:8vh">
    <div class="center stack">
      <div style="font-size:3.6rem">🇦🇲</div>
      <h1>Wa<span style="color:var(--accent)">zzz</span>hay</h1>
      <p class="muted">Apprendre l'arménien <b>d'Arménie</b> — celui qu'on parle à Erevan — en français, 3 minutes par jour.</p>
    </div>
    <div class="card stack">
      <div class="field">
        <label for="nm">Comment t'appelles-tu ?</label>
        <input id="nm" class="answer" placeholder="Ton prénom" autocomplete="given-name" maxlength="24">
      </div>
      <button class="btn btn-main" id="go">Commencer</button>
      <p class="muted center" style="font-size:.8rem">Ta progression reste sur ton téléphone. Rien n'est envoyé ailleurs.</p>
    </div>
    <div class="card flat stack">
      <h3>Au programme</h3>
      <div class="chips">
        <span class="chip">👋 Saluer</span><span class="chip">🤝 Se présenter</span><span class="chip">🔤 L'alphabet</span>
        <span class="chip">🔢 Compter</span><span class="chip">👨‍👩‍👧 La famille</span><span class="chip">🍽️ À table</span>
        <span class="chip">💬 4 dialogues</span>
      </div>
    </div>
  </div></div>`;
  const input = document.getElementById("nm");
  const start = () => {
    const v = input.value.trim();
    if (!v) { input.focus(); toast("Mets ton prénom pour commencer 🙂"); return; }
    S.setName(v);
    location.hash = "#/";
    route();
  };
  document.getElementById("go").onclick = start;
  input.onkeydown = e => { if (e.key === "Enter") start(); };
  input.focus();
}

// ---------------------------------------------------------------- accueil
function viewHome() {
  const st = S.state(), t = S.todayStats(), due = S.dueItems(), next = S.nextLesson();
  const r = 30, c = 2 * Math.PI * r, off = c * (1 - t.pct / 100);
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Բարի լոյս" : hour < 18 ? "Բարեւ" : "Բարի իրիկուն";
  const helloFr = hour < 12 ? "Bonjour" : hour < 18 ? "Bonjour" : "Bonsoir";

  const body = `
  <div class="stack">
    <div>
      <p class="muted" style="font-size:.86rem"><span class="hy">${hello}</span> · ${helloFr}</p>
      <h1>${esc(st.name)} 👋</h1>
    </div>

    <div class="card hero">
      <div class="row" style="align-items:center;gap:14px">
        <svg class="ring" viewBox="0 0 72 72" aria-hidden="true">
          <circle class="bg" cx="36" cy="36" r="${r}"></circle>
          <circle class="fg" cx="36" cy="36" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 36 36)"></circle>
          <text x="36" y="42">${t.pct}%</text>
        </svg>
        <div style="flex:1;min-width:0">
          <h2>${t.reached ? "Objectif atteint 🎉" : "Leçon du jour"}</h2>
          <p class="muted" style="font-size:.88rem">${t.reached
            ? `${t.xp} points aujourd'hui. Tu peux continuer si tu veux.`
            : `${next.emoji} Unité ${next.unitNum} · ${esc(next.title)}`}</p>
        </div>
      </div>
      <a class="btn btn-main" href="#/play/daily" style="margin-top:14px">
        ${t.sessions ? "Continuer" : "Commencer"} ${t.reached ? "une séance" : "la leçon"} →
      </a>
    </div>

    ${due.length ? `
    <a class="card row" href="#/play/review" style="text-decoration:none;color:inherit">
      <div style="font-size:1.8rem">🔁</div>
      <div style="flex:1;min-width:0">
        <h3>Révisions du jour</h3>
        <p class="muted" style="font-size:.85rem">${due.length} expression${due.length > 1 ? "s" : ""} à revoir avant de les oublier</p>
      </div>
      <span class="muted">›</span>
    </a>` : `
    <div class="card row">
      <div style="font-size:1.8rem">✅</div>
      <div style="flex:1;min-width:0">
        <h3>Pas de révision en attente</h3>
        <p class="muted" style="font-size:.85rem">Les mots reviendront d'eux-mêmes au bon moment.</p>
      </div>
    </div>`}

    <div class="card stats">
      <div><span class="n">${S.knownCount()}</span><span class="l">mots sus</span></div>
      <div><span class="n">${st.streak}</span><span class="l">jours de suite</span></div>
      <div><span class="n">${S.accuracy()}%</span><span class="l">réussite</span></div>
    </div>

    ${!st.settings.reminderOn ? `
    <a class="card row" href="#/moi" style="text-decoration:none;color:inherit">
      <div style="font-size:1.8rem">⏰</div>
      <div style="flex:1;min-width:0">
        <h3>Active ton rappel quotidien</h3>
        <p class="muted" style="font-size:.85rem">Un petit rappel chaque jour, c'est ce qui fait la différence.</p>
      </div>
      <span class="muted">›</span>
    </a>` : ""}

    <div class="card stack flat">
      <h3>Reprendre où tu en étais</h3>
      ${LESSONS.filter(l => S.lessonDone(l.id)).slice(-3).reverse().map(l => `
        <a class="hrow" href="#/play/lesson/${l.id}" style="text-decoration:none;color:inherit">
          <span class="em">${l.emoji}</span>
          <span class="t"><b>${esc(l.title)}</b><small>Unité ${l.unitNum} · ${esc(l.unitTitle)}</small></span>
          <span class="muted">↻</span>
        </a>`).join("") || `<p class="muted" style="font-size:.88rem">Ta première leçon t'attend juste au-dessus ☝️</p>`}
    </div>
  </div>`;
  app.innerHTML = chrome("", body);
}

// ---------------------------------------------------------------- leçons
function viewUnits() {
  const body = `<div class="stack">
    <h1>Leçons</h1>
    <p class="muted" style="font-size:.88rem">12 unités, ${LESSONS.length} leçons, ${ALL_ITEMS.length} expressions. Tout reste accessible : pique ce qui te sert.</p>
    ${UNITS.map(u => {
      const p = S.unitProgress(u);
      return `<details class="unit" ${p.done > 0 && p.done < p.total ? "open" : ""}>
        <summary class="unit-head">
          <span class="em">${u.emoji}</span>
          <span class="t">
            <b>${u.num}. ${esc(u.title)} <span class="hy muted" style="font-weight:600">${u.hy}</span></b>
            <small>${p.done}/${p.total} leçon${p.total > 1 ? "s" : ""} · ${esc(u.intro)}</small>
            <span class="bar" style="margin-top:7px;display:block"><i style="width:${p.pct}%"></i></span>
          </span>
          <span class="chev">›</span>
        </summary>
        ${u.lessons.map((l, i) => {
          const ls = S.lessonState(l.id), meta = LESSONS.find(x => x.id === l.id);
          const n = meta.kind === "dialogue" ? DIALOGUES[l.dialogue].lines.filter(x => x.who === "B").length : meta.items.length;
          const sub = meta.kind === "dialogue" ? `${n} répliques à trouver`
            : meta.kind === "alphabet" ? `${n} lettres` : `${n} expressions`;
          const href = meta.kind === "dialogue" ? `#/play/dialogue/${l.dialogue}` : `#/play/lesson/${l.id}`;
          return `<a class="lesson ${ls.done ? "done" : ""}" href="${href}" style="text-decoration:none;color:inherit">
            <span class="n">${ls.done ? "✓" : i + 1}</span>
            <span class="t"><b>${esc(l.title)}</b><small>${sub}${ls.best ? ` · record ${ls.best}%` : ""}</small></span>
            <span class="muted">›</span>
          </a>`;
        }).join("")}
      </details>`;
    }).join("")}
    <a class="card row" href="#/alphabet" style="text-decoration:none;color:inherit">
      <div style="font-size:1.8rem">🔤</div>
      <div style="flex:1;min-width:0"><h3>Tableau de l'alphabet</h3>
      <p class="muted" style="font-size:.85rem">Les ${ALPHABET.length} lettres avec leur son, à consulter librement</p></div>
      <span class="muted">›</span>
    </a>
  </div>`;
  app.innerHTML = chrome("lecons", body);
}

function viewAlphabet() {
  const body = `<div class="stack">
    <div class="row"><a href="#/lecons" class="btn btn-ghost btn-sm">‹ Retour</a></div>
    <h1>Այբուբեն</h1>
    <p class="muted" style="font-size:.88rem">L'alphabet arménien, créé en 405 par Mesrob Machtots. Touche une lettre pour l'entendre.</p>
    <div class="card stack flat">
      ${ALPHABET.map((l, i) => `
        <div class="hrow" data-letter="${i}">
          <span class="em hy" style="min-width:62px;font-size:1.5rem">${l.hy}</span>
          <span class="t"><b>${esc(l.name)} · <span style="color:var(--accent)">${esc(l.ph)}</span></b><small>${esc(l.fr)}</small></span>
          <span>🔊</span>
        </div>`).join("")}
    </div>
  </div>`;
  app.innerHTML = chrome("lecons", body);
  app.querySelectorAll("[data-letter]").forEach(row => {
    row.onclick = () => { const l = ALPHABET[+row.dataset.letter]; dire({ hy: l.hy.split(" ")[1] || l.hy, ph: l.ph }); };
  });
}

// ---------------------------------------------------------------- jeux
function viewGames() {
  const g = S.state().games;
  const card = (href, em, title, desc, best) => `
    <a class="card row" href="${href}" style="text-decoration:none;color:inherit">
      <div style="font-size:2rem">${em}</div>
      <div style="flex:1;min-width:0"><h3>${title}</h3><p class="muted" style="font-size:.85rem">${desc}</p></div>
      <div class="center">${best ? `<span class="score">${best}</span><br><small class="muted">record</small>` : `<span class="muted">›</span>`}</div>
    </a>`;
  const body = `<div class="stack">
    <h1>Jeux</h1>
    <p class="muted" style="font-size:.88rem">Même les jeux font progresser : ils comptent pour tes révisions.</p>
    ${card("#/play/game-chrono", "⏱️", "Chrono 60 secondes", "Le maximum de bonnes réponses en une minute", g.chrono?.best)}
    ${card("#/play/game-pairs", "🃏", "Les paires", "Relie l'arménien au français, le plus vite possible", g.pairs?.best)}
    ${card("#/play/game-order", "🧩", "Construis la phrase", "Remets les mots dans le bon ordre", g.order?.best)}
    ${card("#/play/review", "🔁", "Révisions libres", `${S.dueItems().length} expression(s) en attente`, 0)}
    <div class="card flat stack">
      <h3>Dialogues</h3>
      <p class="muted" style="font-size:.85rem">Tu tiens la conversation : à chaque réplique, choisis quoi répondre.</p>
      ${Object.entries(DIALOGUES).map(([k, d]) => `
        <a class="hrow" href="#/play/dialogue/${k}" style="text-decoration:none;color:inherit">
          <span class="em">${d.emoji}</span>
          <span class="t"><b>${esc(d.title)}</b><small>${d.lines.filter(l => l.who === "B").length} répliques</small></span>
          <span class="muted">›</span>
        </a>`).join("")}
    </div>
  </div>`;
  app.innerHTML = chrome("jeux", body);
}

// ---------------------------------------------------------------- profil
function viewMe() {
  const st = S.state(), s = st.settings, heat = S.heatmap();
  const perm = N.notifPermission();
  const body = `<div class="stack">
    <div class="card row">
      <div class="avatar">${esc((st.name[0] || "?").toUpperCase())}</div>
      <div style="flex:1;min-width:0">
        <h2>${esc(st.name)}</h2>
        <p class="muted" style="font-size:.85rem">${st.xp} points · ${S.knownCount()} mots sus · record ${st.bestStreak} jours</p>
      </div>
    </div>

    <div class="card stats">
      <div><span class="n">${S.seenCount()}</span><span class="l">vues</span></div>
      <div><span class="n">${Object.keys(st.days).length}</span><span class="l">jours actifs</span></div>
      <div><span class="n">${S.accuracy()}%</span><span class="l">réussite</span></div>
    </div>

    <div class="card stack flat">
      <h3>Ces 14 dernières semaines</h3>
      <div class="heat">${heat.map(d => `<i class="${d.level ? "l" + d.level : ""}" title="${d.iso} · ${d.xp} pts"></i>`).join("")}</div>
      <p class="muted" style="font-size:.75rem">Une case par jour. Plus c'est orange, plus tu as travaillé.</p>
    </div>

    <div class="card stack flat">
      <h3>Rappels quotidiens</h3>
      <div class="switch">
        <span class="lab"><b>Rappel dans l'app</b><small>${perm === "denied"
          ? "Les notifications sont bloquées dans les réglages du navigateur"
          : perm === "unsupported" ? "Ce navigateur ne gère pas les notifications" : "Une notification si la leçon du jour n'est pas faite"}</small></span>
        <button class="toggle ${s.reminderOn ? "on" : ""}" id="tg-rem" aria-label="Activer les rappels"></button>
      </div>
      <div class="field">
        <label for="hr">Heure du rappel</label>
        <select id="hr">${Array.from({ length: 24 }, (_, i) =>
          `<option value="${i}" ${i === s.reminderHour ? "selected" : ""}>${String(i).padStart(2, "0")}:00</option>`).join("")}</select>
      </div>
      <div class="grid2">
        <button class="btn btn-ghost btn-sm" id="test-notif" style="width:auto">Tester</button>
        <a class="btn btn-ghost btn-sm" id="ics" href="#" download="wazzzhay-rappel.ics" style="width:auto">Mettre dans l'agenda</a>
      </div>
      <p class="muted" style="font-size:.75rem">L'agenda est le rappel le plus fiable : il sonne même app fermée, sur iPhone comme sur Android.</p>
    </div>

    <div class="card stack flat">
      <h3>Réglages</h3>
      <div class="switch">
        <span class="lab"><b>Lire à voix haute</b><small>${audioAvailable() ? "Prononciation automatique des mots" : "Synthèse vocale indisponible sur cet appareil"}</small></span>
        <button class="toggle ${s.audio ? "on" : ""}" id="tg-audio" aria-label="Activer la voix"></button>
      </div>
      <div class="field">
        <label for="vm">Quelle voix</label>
        <select id="vm">
          <option value="auto" ${s.voiceMode === "auto" ? "selected" : ""}>Automatique — ${
            { hy: "voix arménienne", tr: "voix turque", fr: "voix française", none: "aucune voix" }[autoMode()]}</option>
          ${hasArmenianVoice() ? `<option value="hy" ${s.voiceMode === "hy" ? "selected" : ""}>Voix arménienne (${esc(voiceNames().hy)})</option>` : ""}
          ${hasTurkishVoice() ? `<option value="tr" ${s.voiceMode === "tr" ? "selected" : ""}>Voix turque — recommandée (${esc(voiceNames().tr)})</option>` : ""}
          <option value="fr" ${s.voiceMode === "fr" ? "selected" : ""}>Voix française${voiceNames().fr ? ` (${esc(voiceNames().fr)})` : ""}</option>
        </select>
      </div>
      <button class="btn btn-ghost btn-sm" id="test-voix" style="width:auto">▶ Écouter trois phrases</button>
      <p class="muted" style="font-size:.78rem">
        ${hasArmenianVoice() ? "Ton appareil a une voix arménienne : profite." : `Aucun téléphone ne propose de voix arménienne.
        La voix française ne prononce pas le « h », omniprésent en arménien. La <b>voix turque</b> le dit, ainsi que
        ş, ç, ı — presque tous les sons de l'arménien d'Arménie. Elle lit
        « Շնորհակալ եմ » comme <i>${esc(toTurkish("Շնորհակալ եմ"))}</i>. Écoute les trois phrases et garde ce qui sonne le mieux.`}
      </p>
      <div class="switch">
        <span class="lab"><b>Afficher l'écriture arménienne</b><small>Désactive pour ne travailler qu'en phonétique</small></span>
        <button class="toggle ${s.script ? "on" : ""}" id="tg-script" aria-label="Afficher l'écriture"></button>
      </div>
      <div class="field">
        <label for="goal">Objectif quotidien</label>
        <select id="goal">${[20, 30, 50, 80, 120].map(v =>
          `<option value="${v}" ${v === s.goal ? "selected" : ""}>${v} points ${v <= 20 ? "(tranquille)" : v <= 50 ? "(régulier)" : "(intense)"}</option>`).join("")}</select>
      </div>
      <div class="field">
        <label for="nm2">Ton prénom</label>
        <input id="nm2" class="answer" value="${esc(st.name)}" maxlength="24">
      </div>
      ${installEvent ? `<button class="btn btn-ghost" id="install">📲 Installer l'app sur l'écran d'accueil</button>` : ""}
    </div>

    <div class="card stack flat">
      <h3>Historique</h3>
      ${st.history.length ? st.history.slice(0, 25).map(h => `
        <div class="hrow">
          <span class="em">${h.emoji || "📘"}</span>
          <span class="t"><b>${esc(h.label)}</b><small>${new Date(h.ts).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${h.secs ? " · " + fmtSecs(h.secs) : ""}</small></span>
          <span class="score">${h.total ? `${h.correct}/${h.total}` : h.correct}<br><small class="muted">+${h.xp}</small></span>
        </div>`).join("") : `<p class="muted" style="font-size:.88rem">Rien encore. Ta première séance apparaîtra ici.</p>`}
    </div>

    <div class="card stack flat">
      <h3>Studio de prononciation</h3>
      <div class="switch">
        <span class="lab"><b>Mode studio</b><small>Enregistrer de vraies voix et corriger le contenu</small></span>
        <button class="toggle ${s.studio ? "on" : ""}" id="tg-studio" aria-label="Activer le mode studio"></button>
      </div>
      ${s.studio ? `
        <a href="#/studio" class="btn btn-main btn-sm" style="width:auto">🎙️ Ouvrir le Studio</a>
        <p class="muted" style="font-size:.8rem">${nombreDeSons()} son${nombreDeSons() > 1 ? "s" : ""} enregistré${nombreDeSons() > 1 ? "s" : ""} sur cet appareil${nombreLivres() ? `, ${nombreLivres()} livré${nombreLivres() > 1 ? "s" : ""} avec le site` : ""}.
        Un mot enregistré remplace aussitôt la voix de synthèse dans les leçons.</p>
        ${attente() ? `<p style="font-size:.8rem;color:var(--accent)"><b>${attente()} son${attente() > 1 ? "s" : ""}</b>
          ${attente() > 1 ? "ne sont" : "n'est"} pas encore sur le site : ${attente() > 1 ? "ils n'existent" : "il n'existe"}
          que sur ce téléphone. Ouvre le Studio pour ${attente() > 1 ? "les " : "l'"}envoyer.</p>` : ""}`
      : `<p class="muted" style="font-size:.8rem">Si un proche prononce les mots, son enregistrement <i>est</i> la bonne
         prononciation : rien à analyser, il suffit de le garder. Active le mode studio pour t'y mettre.</p>`}
    </div>

    <div class="card stack flat">
      <h3>Tes données</h3>
      <p class="muted" style="font-size:.85rem">Tout est stocké dans ce navigateur. Sauvegarde le fichier si tu changes de téléphone.</p>
      <div class="grid2">
        <button class="btn btn-ghost btn-sm" id="exp" style="width:auto">Exporter</button>
        <button class="btn btn-ghost btn-sm" id="imp" style="width:auto">Importer</button>
      </div>
      <input type="file" id="file" accept="application/json,.json" hidden>
      <button class="btn btn-ghost btn-sm" id="rst" style="width:auto;color:var(--bad)">Tout effacer</button>
    </div>

    <p class="muted center" style="font-size:.78rem;padding-bottom:10px">
      Wazzzhay · arménien d'Arménie (oriental) · contenu et code écrits par <b>Claude</b> (Anthropic) pour ${esc(st.name)}<br>
      <span class="hy">Շնորհակալ եմ 🇦🇲</span>
    </p>
  </div>`;
  app.innerHTML = chrome("moi", body);

  const q = id => document.getElementById(id);
  q("ics").href = N.reminderIcsUrl(s.reminderHour);

  // Si les voix n'étaient pas encore chargées, on redessine une seule fois.
  if (autoMode() === "none") {
    const stop = onVoicesReady(() => { stop(); if (location.hash.startsWith("#/moi")) viewMe(); });
  }

  q("tg-rem").onclick = async () => {
    if (!s.reminderOn) {
      const p = await N.askPermission();
      if (p !== "granted") { toast(p === "denied" ? "Notifications bloquées : autorise-les dans ton navigateur" : "Notifications indisponibles ici"); viewMe(); return; }
      S.setSetting("reminderOn", true);
      N.scheduleWhileOpen(); N.registerPeriodicSync();
      toast("Rappel activé ⏰");
    } else { S.setSetting("reminderOn", false); toast("Rappel désactivé"); }
    viewMe();
  };
  q("hr").onchange = e => { S.setSetting("reminderHour", +e.target.value); N.scheduleWhileOpen(); q("ics").href = N.reminderIcsUrl(+e.target.value); toast("Heure enregistrée"); };
  q("test-notif").onclick = async () => { const r = await N.testNotification(); if (r !== "granted") toast("Autorise les notifications pour tester"); };
  q("tg-audio").onclick = () => { S.setSetting("audio", !s.audio); viewMe(); };
  q("vm").onchange = e => { S.setSetting("voiceMode", e.target.value); toast("Voix enregistrée"); viewMe(); };
  q("test-voix").onclick = async e => {
    const btn = e.currentTarget, avant = btn.textContent;
    btn.disabled = true;
    for (const ex of [{ hy: "Բարև, ինչպես ես", ph: "barev, intchpes es", fr: "Bonjour, comment vas-tu ?" },
                      { hy: "Շնորհակալ եմ", ph: "chnorhakal em", fr: "Merci" },
                      { hy: "Ջուր եմ ուզում", ph: "djour em ouzoum", fr: "Je voudrais de l'eau" }]) {
      btn.textContent = "🔊 " + ex.fr;
      await dire(ex);
      await new Promise(r => setTimeout(r, 350));
    }
    btn.textContent = avant; btn.disabled = false;
  };
  q("tg-script").onclick = () => { S.setSetting("script", !s.script); viewMe(); };
  q("tg-studio").onclick = () => { S.setSetting("studio", !s.studio); viewMe(); };
  q("goal").onchange = e => { S.setSetting("goal", +e.target.value); toast("Objectif mis à jour"); };
  q("nm2").onchange = e => { if (e.target.value.trim()) { S.setName(e.target.value); toast("Prénom enregistré"); } };
  q("install")?.addEventListener("click", async () => { installEvent?.prompt(); installEvent = null; });
  q("exp").onclick = () => {
    // blob plutôt que « data: » : c'est le seul format que Safari iOS accepte d'ouvrir
    const url = URL.createObjectURL(new Blob([S.exportJson()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `wazzzhay-${S.today()}.json`; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  q("imp").onclick = () => q("file").click();
  q("file").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { S.importJson(await f.text()); toast("Progression restaurée ✔"); viewMe(); }
    catch { toast("Fichier illisible"); }
  };
  q("rst").onclick = () => {
    if (!confirm("Effacer ton prénom, ta progression et ton historique ? C'est définitif.")) return;
    S.reset(); location.hash = "#/"; route();
  };
}

// ============================================================================
// LECTEUR D'EXERCICES
// ============================================================================
let session = null;

function startSession(cfg) {
  session = { ...cfg, i: 0, correct: 0, t0: Date.now(), answered: false };
  renderExercise();
}

function playShell(inner, { progress = 0, label = "", right = "" } = {}) {
  app.innerHTML = `
  <div class="play">
    <div class="play-top">
      <button class="xclose" id="quit" aria-label="Quitter">✕</button>
      <span class="bar"><i style="width:${progress}%"></i></span>
      <span class="pill">${right || label}</span>
    </div>
    ${inner}
  </div>`;
  document.getElementById("quit").onclick = () => { stopSpeaking(); session = null; history.back(); };
}

function promptHtml(p) {
  const showScript = S.settings().script;
  const hidden = p.hidden && !session.answered;
  const big = p.isFr ? `<div class="big fr">${esc(p.big)}</div>`
    : hidden ? `<div class="big" style="font-size:2.6rem">🔊</div>`
    : showScript ? `<div class="big hy">${esc(p.big)}</div>` : `<div class="big fr">${esc(p.ph || p.big)}</div>`;
  const ph = !p.isFr && p.ph && !hidden && showScript ? `<div class="ph">${esc(p.ph)}</div>` : "";
  const lit = p.lit ? `<div class="lit">littéralement : « ${esc(p.lit)} »</div>` : "";
  const sp = p.speak && S.settings().audio && audioAvailable()
    ? `<button class="speak" id="speak">🔊 <span>Écouter</span></button>` : "";
  return `<div class="prompt">${big}${ph}${lit}${sp}</div>`;
}

function wireSpeak(ex) {
  const b = document.getElementById("speak");
  if (!b) return;
  const go = async () => { b.classList.add("playing"); await dire(ex.item); b.classList.remove("playing"); };
  b.onclick = go;
  if (ex.prompt.autoplay) setTimeout(go, 250);
}

function feedbackHtml(ok, ex, extra = "") {
  const s = ex.solution;
  return `<div class="feedback ${ok ? "good" : "bad"}">
    <div class="h ${ok ? "good" : "bad"}">${ok ? "✓ Bravo !" : "✕ Pas tout à fait"}${extra ? ` <span style="font-weight:600;font-size:.85rem">${extra}</span>` : ""}</div>
    <div class="sol"><span class="hy">${esc(s.hy)}</span> · <i style="color:var(--accent)">${esc(s.ph)}</i> → <b>${esc(s.fr)}</b></div>
    ${s.tip ? `<div class="sol muted" style="margin-top:6px;font-size:.84rem">💡 ${esc(s.tip)}</div>` : ""}
    <button class="btn btn-main" id="next">Continuer</button>
  </div>`;
}

function answered(ok, ex, extra = "") {
  session.answered = true;
  S.grade(ex.item.id, ok);
  if (ok) session.correct++;
  vibrate(ok ? 18 : [25, 40, 25]);
  const box = document.createElement("div");
  box.innerHTML = feedbackHtml(ok, ex, extra);
  document.querySelector(".play").appendChild(box.firstElementChild);
  const nx = document.getElementById("next");
  nx.onclick = () => { session.i++; session.answered = false; renderExercise(); };
  nx.focus();
  if (S.settings().audio && ok && !ex.prompt.isFr) dire(ex.item);
}

function renderExercise() {
  if (!session) return;
  if (session.i >= session.list.length) return renderDone();
  const ex = session.list[session.i];
  const progress = Math.round((session.i / session.list.length) * 100);
  const right = `${session.i + 1}/${session.list.length}`;

  if (ex.type === "order") return renderOrder(ex, progress, right);
  if (ex.type.startsWith("type")) return renderType(ex, progress, right);
  return renderChoice(ex, progress, right);
}

function renderChoice(ex, progress, right) {
  playShell(`<div class="play-body">
    <div class="prompt-kind">${esc(ex.kind)}</div>
    ${promptHtml(ex.prompt)}
    <div class="opts">${ex.options.map((o, i) => `
      <button class="opt" data-i="${i}">
        <span class="k">${i + 1}</span>
        <span><b class="${o.hy ? "hy" : ""}">${esc(o.text)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</span>
      </button>`).join("")}</div>
  </div>`, { progress, right });
  wireSpeak(ex);
  app.querySelectorAll(".opt").forEach(btn => {
    btn.onclick = () => {
      if (session.answered) return;
      const o = ex.options[+btn.dataset.i];
      app.querySelectorAll(".opt").forEach((b, i) => {
        b.disabled = true;
        if (ex.options[i].correct) b.classList.add("good");
      });
      if (!o.correct) btn.classList.add("bad");
      answered(!!o.correct, ex);
    };
  });
}

function renderType(ex, progress, right) {
  playShell(`<div class="play-body">
    <div class="prompt-kind">${esc(ex.kind)}</div>
    ${promptHtml(ex.prompt)}
    <input class="answer" id="inp" placeholder="${esc(ex.placeholder)}" autocomplete="off"
      autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done">
    ${ex.hintLen ? `<p class="muted" style="font-size:.8rem">${ex.hintLen} mot${ex.hintLen > 1 ? "s" : ""} attendu${ex.hintLen > 1 ? "s" : ""}</p>` : ""}
    <button class="btn btn-main" id="check">Vérifier</button>
    <button class="btn btn-ghost btn-sm" id="skip" style="width:auto;align-self:center">Je ne sais pas</button>
  </div>`, { progress, right });
  wireSpeak(ex);
  const inp = document.getElementById("inp");
  const submit = () => {
    if (session.answered) return;
    const r = checkText(inp.value, ex.accept);
    inp.disabled = true;
    document.getElementById("check").disabled = true;
    document.getElementById("skip").disabled = true;
    answered(r !== "no", ex, r === "close" ? "— presque, à l'orthographe près" : "");
  };
  document.getElementById("check").onclick = submit;
  document.getElementById("skip").onclick = () => {
    if (session.answered) return;
    inp.disabled = true; document.getElementById("check").disabled = true;
    answered(false, ex, "— on la reverra bientôt");
  };
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); submit(); } };
  setTimeout(() => inp.focus(), 60);
}

function renderOrder(ex, progress, right) {
  playShell(`<div class="play-body">
    <div class="prompt-kind">${esc(ex.kind)}</div>
    ${promptHtml(ex.prompt)}
    <div class="tiles" id="built" aria-label="Ta phrase"></div>
    <div class="tiles" id="bank" style="border-style:solid;background:transparent"></div>
    <button class="btn btn-main" id="check" disabled>Vérifier</button>
  </div>`, { progress, right });
  const built = [], bank = ex.words.slice();
  const built$ = document.getElementById("built"), bank$ = document.getElementById("bank"), check = document.getElementById("check");
  const draw = () => {
    built$.innerHTML = built.map((w, i) => `<button class="tile lat pop" data-b="${i}">${esc(w.t)}</button>`).join("");
    bank$.innerHTML = bank.map((w, i) => `<button class="tile lat" data-k="${i}">${esc(w.t)}</button>`).join("") || `<span class="muted" style="font-size:.85rem;padding:6px">Tous les mots sont placés</span>`;
    check.disabled = built.length !== ex.target.length;
    built$.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { if (session.answered) return; bank.push(built.splice(+b.dataset.b, 1)[0]); draw(); });
    bank$.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { if (session.answered) return; built.push(bank.splice(+b.dataset.k, 1)[0]); draw(); });
  };
  draw();
  check.onclick = () => {
    if (session.answered) return;
    const got = built.map(w => w.t).join(" ");
    const ok = norm(got) === norm(ex.target.join(" "));
    check.disabled = true;
    answered(ok, ex);
  };
}

function renderDone() {
  const { correct, list, label, emoji, kind, lessonId } = session;
  const total = list.length;
  const secs = Math.round((Date.now() - session.t0) / 1000);
  const res = S.finishSession({ kind, label, lessonId, correct, total, secs, emoji });
  const best = session.game ? S.gameScore(session.game, correct * 10) : null;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const mood = pct === 100 ? ["🏆", "Sans faute !"] : pct >= 80 ? ["🎉", "Très bien !"] : pct >= 50 ? ["👍", "C'est en route"] : ["💪", "On y retourne bientôt"];
  const again = session.again;
  session = null;
  app.innerHTML = `<div class="play"><div class="play-body">
    <div class="done-hero stack">
      <div class="em">${mood[0]}</div>
      <h1>${mood[1]}</h1>
      <p class="muted">${esc(label)}</p>
    </div>
    <div class="card stats">
      <div><span class="n">${correct}/${total}</span><span class="l">bonnes réponses</span></div>
      <div><span class="n">+${res.xp}</span><span class="l">points</span></div>
      <div><span class="n">${res.streak}</span><span class="l">jours de suite</span></div>
    </div>
    <div class="card flat center stack">
      <p class="muted" style="font-size:.88rem">${S.todayStats().reached
        ? "Objectif du jour atteint 🎯 — à demain pour garder la série !"
        : `Encore ${Math.max(0, S.todayStats().goal - S.todayStats().xp)} points pour l'objectif du jour.`}</p>
    </div>
    ${best ? `<div class="card flat center"><b>Record : ${best.best} points</b></div>` : ""}
    <a class="btn btn-main" href="${again}">Encore une séance</a>
    <a class="btn btn-ghost" href="#/">Retour à l'accueil</a>
  </div></div>`;
  vibrate(30);
}

// ---------------------------------------------------------------- dialogues
function startDialogue(key) {
  const d = DIALOGUES[key];
  if (!d) return (location.hash = "#/jeux");
  const name = S.state().name || "…";
  const fill = s => String(s).replace(/\{NOM\}/g, name);
  const steps = [];
  let shown = [];
  d.lines.forEach(l => {
    if (l.who === "A") shown.push({ ...l, hy: fill(l.hy), ph: fill(l.ph), fr: fill(l.fr) });
    else {
      steps.push({
        before: shown.slice(),
        good: { ...l, hy: fill(l.hy), ph: fill(l.ph), fr: fill(l.fr) },
        options: shuffle([{ ...l, hy: fill(l.hy), ph: fill(l.ph), fr: fill(l.fr), correct: true }, ...l.wrong])
      });
      shown = shown.concat([{ ...l, hy: fill(l.hy), ph: fill(l.ph), fr: fill(l.fr) }]);
    }
  });
  session = { kind: "dialogue", label: `Dialogue · ${d.title}`, emoji: d.emoji, list: steps, i: 0, correct: 0, t0: Date.now(), answered: false, again: `#/play/dialogue/${key}`, steps };
  renderDialogue();
}

function renderDialogue() {
  if (!session) return;
  if (session.i >= session.steps.length) return renderDone();
  const st = session.steps[session.i];
  const progress = Math.round((session.i / session.steps.length) * 100);
  const bubbles = st.before.map(l => `
    <div class="card ${l.who === "B" ? "" : "flat"}" style="${l.who === "B" ? "margin-left:28px;background:color-mix(in srgb,var(--accent) 12%,var(--card))" : "margin-right:28px"}">
      <div class="hy" style="font-size:1.15rem">${esc(l.hy)}</div>
      <div style="color:var(--accent);font-style:italic;font-size:.9rem">${esc(l.ph)}</div>
      <div class="muted" style="font-size:.85rem;margin-top:3px">${esc(l.fr)}</div>
    </div>`).join("");

  playShell(`<div class="play-body">
    <div class="prompt-kind">À toi de répondre</div>
    ${bubbles}
    <div class="opts">${st.options.map((o, i) => `
      <button class="opt" data-i="${i}">
        <span class="k">${i + 1}</span>
        <span><b class="hy">${esc(o.hy)}</b><small>${esc(o.ph)} — ${esc(o.fr)}</small></span>
      </button>`).join("")}</div>
  </div>`, { progress, right: `${session.i + 1}/${session.steps.length}` });

  // on lit la dernière réplique de l'interlocuteur
  const last = st.before[st.before.length - 1];
  if (last && S.settings().audio) setTimeout(() => dire(last), 300);

  app.querySelectorAll(".opt").forEach(btn => {
    btn.onclick = () => {
      if (session.answered) return;
      session.answered = true;
      const o = st.options[+btn.dataset.i];
      app.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; if (st.options[i].correct) b.classList.add("good"); });
      if (!o.correct) btn.classList.add("bad");
      if (o.correct) session.correct++;
      vibrate(o.correct ? 18 : [25, 40, 25]);
      const box = document.createElement("div");
      box.innerHTML = `<div class="feedback ${o.correct ? "good" : "bad"}">
        <div class="h ${o.correct ? "good" : "bad"}">${o.correct ? "✓ Exactement !" : "✕ Pas la bonne réponse"}</div>
        <div class="sol"><span class="hy">${esc(st.good.hy)}</span> · <i style="color:var(--accent)">${esc(st.good.ph)}</i> → <b>${esc(st.good.fr)}</b></div>
        <button class="btn btn-main" id="next">Continuer</button>
      </div>`;
      document.querySelector(".play").appendChild(box.firstElementChild);
      if (S.settings().audio) dire(st.good);
      document.getElementById("next").onclick = () => { session.i++; session.answered = false; renderDialogue(); };
    };
  });
}

// ---------------------------------------------------------------- jeu chrono
function startChrono() {
  const known = ALL_ITEMS.filter(i => S.itemState(i.id).box >= 0);
  const list = makeBlitz(known.length >= 8 ? known : ALL_ITEMS, 60);
  session = { kind: "game", label: "Chrono 60 secondes", emoji: "⏱️", list, i: 0, correct: 0, wrong: 0, t0: Date.now(), game: "chrono" };
  session.deadline = Date.now() + 60000;
  renderChrono();
}

function renderChrono() {
  if (!session) return;
  const left = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
  if (left <= 0 || session.i >= session.list.length) return endGame("chrono", session.correct, `${session.correct} bonne(s) réponse(s) en 60 s`);
  const ex = session.list[session.i];
  playShell(`<div class="play-body">
    <div class="prompt-kind">Vite ! ${ex.kind}</div>
    ${promptHtml({ ...ex.prompt, speak: false })}
    <div class="opts">${ex.options.map((o, i) => `
      <button class="opt" data-i="${i}"><span class="k">${i + 1}</span>
      <span><b class="${o.hy ? "hy" : ""}">${esc(o.text)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</span></button>`).join("")}</div>
  </div>`, { progress: (left / 60) * 100, right: `⏱️ <span class="clock">${left}</span>s · ${session.correct}` });

  clearInterval(session.tick);
  session.tick = setInterval(() => {
    const l = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
    const c = document.querySelector(".clock");
    if (c) c.textContent = l;
    const bar = document.querySelector(".bar i");
    if (bar) bar.style.width = (l / 60) * 100 + "%";
    if (l <= 0) { clearInterval(session.tick); renderChrono(); }
  }, 250);

  app.querySelectorAll(".opt").forEach(btn => {
    btn.onclick = () => {
      const o = ex.options[+btn.dataset.i];
      S.grade(ex.item.id, !!o.correct);
      if (o.correct) { session.correct++; btn.classList.add("good"); vibrate(12); }
      else { btn.classList.add("bad"); vibrate([20, 30, 20]); }
      session.i++;
      setTimeout(() => { clearInterval(session.tick); renderChrono(); }, o.correct ? 160 : 520);
    };
  });
}

// ---------------------------------------------------------------- jeu paires
function startPairs() {
  const known = ALL_ITEMS.filter(i => S.itemState(i.id).box >= 0 && !i.letter);
  const items = makePairs(known.length >= 6 ? known : ALL_ITEMS, 6);
  session = {
    kind: "game", label: "Les paires", emoji: "🃏", game: "pairs", t0: Date.now(),
    items, left: shuffle(items.map(i => ({ id: i.id, txt: i.hy, ph: i.ph, hy: true }))),
    right: shuffle(items.map(i => ({ id: i.id, txt: i.fr }))),
    found: new Set(), sel: null, tries: 0, list: items, i: 0, correct: 0
  };
  renderPairs();
}

function renderPairs() {
  if (!session) return;
  const s = session;
  if (s.found.size === s.items.length) {
    const secs = Math.max(1, Math.round((Date.now() - s.t0) / 1000));
    const score = Math.max(10, Math.round(1200 / secs) * 10 - (s.tries - s.items.length) * 5);
    return endGame("pairs", score, `6 paires en ${fmtSecs(secs)} · ${s.tries} essais`);
  }
  const cell = (c, side, i) => `<button class="pair ${c.hy ? "hy" : ""} ${s.found.has(c.id) ? "done" : ""} ${s.sel && s.sel.side === side && s.sel.i === i ? "sel" : ""}"
     data-side="${side}" data-i="${i}"><span>${esc(c.txt)}${c.ph
       ? `<small style="display:block;font-family:system-ui;font-style:italic;color:var(--accent);font-size:.75rem;font-weight:600">${esc(c.ph)}</small>` : ""}</span></button>`;
  playShell(`<div class="play-body">
    <div class="prompt-kind">Relie l'arménien au français</div>
    <div class="pairs">
      <div class="stack" style="gap:9px">${s.left.map((c, i) => cell(c, "l", i)).join("")}</div>
      <div class="stack" style="gap:9px">${s.right.map((c, i) => cell(c, "r", i)).join("")}</div>
    </div>
    <p class="muted center" style="font-size:.82rem">${s.found.size}/${s.items.length} trouvées · ${s.tries} essai${s.tries > 1 ? "s" : ""}</p>
  </div>`, { progress: (s.found.size / s.items.length) * 100, right: `🃏 ${s.found.size}/${s.items.length}` });

  app.querySelectorAll(".pair").forEach(btn => {
    btn.onclick = () => {
      const side = btn.dataset.side, i = +btn.dataset.i;
      const card = (side === "l" ? s.left : s.right)[i];
      if (s.found.has(card.id)) return;
      if (!s.sel) { s.sel = { side, i, id: card.id }; return renderPairs(); }
      if (s.sel.side === side) { s.sel = { side, i, id: card.id }; return renderPairs(); }
      s.tries++;
      if (s.sel.id === card.id) {
        s.found.add(card.id); s.sel = null; s.correct++;
        S.grade(card.id, true); vibrate(15);
        const it = s.items.find(x => x.id === card.id);
        if (it && S.settings().audio) dire(it);
        renderPairs();
      } else {
        S.grade(card.id, false);
        btn.classList.add("nope"); vibrate([20, 40, 20]);
        const prev = app.querySelector(`.pair[data-side="${s.sel.side}"][data-i="${s.sel.i}"]`);
        prev?.classList.add("nope");
        s.sel = null;
        setTimeout(renderPairs, 480);
      }
    };
  });
}

// ---------------------------------------------------------------- jeu phrases
function startOrderGame() {
  const phrases = ALL_ITEMS.filter(i => !i.letter && i.ph.trim().split(/\s+/).length >= 3);
  const list = shuffle(phrases).slice(0, 8).map(it => {
    const w = it.ph.replace(/[,.;!?։]/g, "").split(/\s+/);
    return {
      type: "order", item: it, solution: { hy: it.hy, ph: it.ph, fr: it.fr, tip: it.tip },
      kind: "Remets la phrase dans l'ordre", prompt: { big: it.fr, isFr: true },
      words: shuffle(w.map((t, i) => ({ t, i }))), target: w
    };
  });
  session = { kind: "game", label: "Construis la phrase", emoji: "🧩", game: "order", list, i: 0, correct: 0, t0: Date.now(), answered: false, again: "#/play/game-order", gameMode: true };
  renderExercise();
}

function endGame(game, score, detail) {
  clearInterval(session?.tick);
  const g = S.gameScore(game, score);
  const secs = Math.round((Date.now() - session.t0) / 1000);
  const posees = game === "pairs" ? session.items.length : Math.max(session.i, session.correct);
  S.finishSession({ kind: "game", label: session.label, correct: session.correct, total: posees, secs, emoji: session.emoji });
  const record = score >= g.best && g.plays > 1 ? "Nouveau record 🏆" : `Record : ${g.best}`;
  session = null;
  app.innerHTML = `<div class="play"><div class="play-body">
    <div class="done-hero stack"><div class="em">🎯</div><h1>${score} points</h1><p class="muted">${esc(detail)}</p></div>
    <div class="card flat center"><b>${record}</b></div>
    <a class="btn btn-main" href="#/play/game-${game}">Rejouer</a>
    <a class="btn btn-ghost" href="#/jeux">Retour aux jeux</a>
  </div></div>`;
  vibrate(30);
}

// ---------------------------------------------------------------- lancement
function startLesson(id) {
  const l = LESSONS.find(x => x.id === id);
  if (!l) return (location.hash = "#/lecons");
  if (l.kind === "dialogue") return startDialogue(l.dialogue);
  const list = makeSession(l.items, Math.min(12, Math.max(8, l.items.length + 2)));
  startSession({ kind: "lesson", lessonId: l.id, label: `${l.unitTitle} · ${l.title}`, emoji: l.emoji, list, again: `#/play/lesson/${id}` });
}

function startReview() {
  let due = S.dueItems();
  if (!due.length) {
    const seen = ALL_ITEMS.filter(i => S.itemState(i.id).box >= 0);
    due = shuffle(seen).slice(0, 12);
  }
  if (!due.length) { toast("Fais d'abord une leçon 🙂"); location.hash = "#/"; return; }
  const list = makeSession(due.slice(0, 15), Math.min(15, Math.max(6, due.length)), { hard: true });
  startSession({ kind: "review", label: "Révisions", emoji: "🔁", list, again: "#/play/review" });
}

function startDaily() {
  const due = S.dueItems();
  // La leçon du jour : la prochaine leçon non faite, enrichie des révisions dues.
  const l = S.nextLesson();
  if (l.kind === "dialogue") return startDialogue(l.dialogue);
  const base = l.items.slice();
  const mix = base.concat(shuffle(due).slice(0, 4));
  const list = makeSession(mix, 12);
  startSession({ kind: "daily", lessonId: l.id, label: `Leçon du jour · ${l.title}`, emoji: l.emoji, list, again: "#/play/daily" });
}

// ---------------------------------------------------------------- Studio
/** Combien de sons de cet appareil le site n'a pas encore. */
const attente = () => S.sonsEnAttente(tousLesIds()).length;

function viewStudio() {
  if (!S.settings().studio) { location.hash = "#/moi"; return; }
  app.innerHTML = chrome("moi", Studio.studioHtml());
  Studio.brancherStudio(app);
}

// ---------------------------------------------------------------- routeur
let etaitAuStudio = false;

function route() {
  stopSpeaking();
  if (session?.tick) clearInterval(session.tick);
  const raw = (location.hash || "#/").slice(2);
  const parts = raw.split("/").filter(Boolean);

  // en quittant le Studio, on relâche le micro : pas de pastille rouge qui traîne
  if (etaitAuStudio && parts[0] !== "studio") { Studio.fermerStudio(); etaitAuStudio = false; }
  if (parts[0] === "studio") etaitAuStudio = true;

  if (!S.hasProfile()) return viewWelcome();

  if (parts[0] === "play") {
    const what = parts[1];
    if (what === "daily") return startDaily();
    if (what === "review") return startReview();
    if (what === "lesson") return startLesson(parts[2]);
    if (what === "dialogue") return startDialogue(parts[2]);
    if (what === "game-chrono") return startChrono();
    if (what === "game-pairs") return startPairs();
    if (what === "game-order") return startOrderGame();
    return viewHome();
  }
  session = null;
  scrollTo(0, 0);
  switch (parts[0]) {
    case "lecons": return viewUnits();
    case "alphabet": return viewAlphabet();
    case "jeux": return viewGames();
    case "moi": return viewMe();
    case "studio": return viewStudio();
    default: return viewHome();
  }
}

addEventListener("hashchange", route);

// ---------------------------------------------------------------- démarrage
initAudio();
Studio.setRenderer(viewStudio);
S.appliquerCorrections();            // les corrections du Studio passent avant le contenu livré
route();

// Les enregistrements réels arrivent en tâche de fond ; dès qu'ils sont là,
// on redessine si l'écran affiché en dépend.
(async () => {
  await Promise.all([initDb(), chargerEnregistrements()]);
  const h = location.hash || "#/";
  if (h.startsWith("#/studio") || h.startsWith("#/moi")) route();
})();

if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
N.checkReminder();
N.scheduleWhileOpen();
document.addEventListener("visibilitychange", () => { if (!document.hidden) { N.checkReminder(); N.scheduleWhileOpen(); } });

// Démonstration : rendre quelques fonctions accessibles pour les tests manuels.
window.__wazzzhay = { S, route, Studio };
