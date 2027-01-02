const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "").replace(/s$/, "");

const cfg = Object.assign({ title: "", names: ["", "", ""], impostors: 1, cats: ["Animales", "Comida"], level: 1, clueTime: 0, debateTime: 180, lastChance: true, volume: 0.5 }, load("imp-cfg"));
const custom = load("imp-custom") || {};       // categoría -> palabras propias
const used = new Set();                        // palabras ya usadas en esta sesión
let game = null, tick = null;

/* ---------- Sonido (igual para todos los roles, para no delatar a nadie) ---------- */
let audio;
function beep(freq = 520, dur = 0.12) {
  if (!cfg.volume) return;
  try {
    audio ||= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; g.gain.value = cfg.volume * 0.25;
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch {}
}

/* ---------- Utilidades de pantalla ---------- */
function screen(html) {
  clearInterval(tick);
  app.innerHTML = `<div class="screen">${html}</div>`;   // reemplaza todo: no queda nada de la anterior
  // evita que un doble toque atraviese dos pantallas
  const btns = [...$$("#app button")].filter(b => !b.disabled);
  btns.forEach(b => b.disabled = true);
  setTimeout(() => btns.forEach(b => b.disabled = false), 350);
  window.scrollTo?.(0, 0);
}
const on = (sel, fn) => $$(sel).forEach(el => el.onclick = () => { beep(); fn(el); });
const clock = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
function timer(seconds) {
  const el = $("#timer");
  if (!el) return;
  const end = Date.now() + seconds * 1000;
  tick = setInterval(() => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    el.textContent = left ? clock(left) : "⏰ ¡Tiempo!";
    if (!left) { clearInterval(tick); beep(880, 0.6); }
  }, 250);
}

/* ---------- Palabras ---------- */
const categories = () => [...new Set([...Object.keys(BANCO), ...Object.keys(custom)])];
const wordsOf = (cat, level) => [...(BANCO[cat]?.[level].split(",") || []), ...(custom[cat] || [])];
function pickWord() {
  const all = cfg.cats.flatMap(cat => wordsOf(cat, cfg.level).map(word => ({ cat, word })));
  let free = all.filter(w => !used.has(norm(w.word)));
  if (!free.length) { all.forEach(w => used.delete(norm(w.word))); free = all; }
  const w = free[Math.floor(Math.random() * free.length)];
  used.add(norm(w.word));
  return w;
}

/* ---------- Configuración ---------- */
const maxImpostors = () => Math.min(3, cfg.names.length - 2);   // en la última votación deben quedar 3
const seg = (key, options) => `<div class="seg">${options.map(([v, t]) =>
  `<button data-set="${key}" data-v="${v}" class="${cfg[key] === v ? "on" : ""}">${t}</button>`).join("")}</div>`;

function setup(error = "") {
  game = null;
  cfg.impostors = Math.min(cfg.impostors, maxImpostors());
  save("imp-cfg", cfg);
  screen(`
    <div class="card"><h2>👥 Jugadores (${cfg.names.length})</h2>
      ${cfg.names.map((n, i) => `<input class="pname" data-i="${i}" maxlength="20" placeholder="Jugador ${i + 1}" value="${esc(n)}">`).join("")}
      <div class="seg"><button id="less" ${cfg.names.length <= 3 ? "disabled" : ""}>− Quitar</button><button id="more" ${cfg.names.length >= 20 ? "disabled" : ""}>+ Agregar</button></div>
    </div>
    <div class="card"><h2>🎭 Partida</h2>
      <input id="title" maxlength="30" placeholder="Nombre de la partida (opcional)" value="${esc(cfg.title)}">
      <label>Impostores</label>${seg("impostors", [1, 2, 3].filter(n => n <= maxImpostors()).map(n => [n, n]))}
      <label>Categorías</label>
      <div class="chips">${categories().map(c => `<button data-cat="${esc(c)}" class="${cfg.cats.includes(c) ? "on" : ""}">${esc(c)}</button>`).join("")}</div>
      <label>Dificultad</label>${seg("level", [[0, "Fácil"], [1, "Normal"], [2, "Difícil"]])}
      <label>Tiempo de pistas</label>${seg("clueTime", [[0, "Sin límite"], [60, "1 min"], [120, "2 min"]])}
      <label>Tiempo de debate</label>${seg("debateTime", [[0, "Sin límite"], [60, "1 min"], [180, "3 min"], [300, "5 min"]])}
      <label>Última oportunidad del impostor</label>${seg("lastChance", [[true, "Sí"], [false, "No"]])}
      <label>🔊 Volumen (0 = sin sonido)</label><input id="vol" type="range" min="0" max="1" step="0.1" value="${cfg.volume}">
    </div>
    <details class="card"><summary><b>➕ Palabras y categorías propias</b></summary>
      <input id="newcat" maxlength="25" list="cats" placeholder="Categoría (nueva o existente)">
      <datalist id="cats">${categories().map(c => `<option value="${esc(c)}">`).join("")}</datalist>
      <textarea id="newwords" rows="3" placeholder="Palabras separadas por coma"></textarea>
      <button class="sec" id="add">Guardar palabras</button>
      ${Object.keys(custom).map(c => `<button class="sec" data-del="${esc(c)}">🗑️ Borrar lo propio de ${esc(c)} (${custom[c].length})</button>`).join("")}
    </details>
    ${error ? `<div class="card" style="border-color:#ff4d6d">⚠️ ${esc(error)}</div>` : ""}
    <button id="start">🎬 COMENZAR</button>`);

  $$(".pname").forEach(i => i.oninput = () => { cfg.names[i.dataset.i] = i.value; save("imp-cfg", cfg); });
  $("#title").oninput = e => { cfg.title = e.target.value; save("imp-cfg", cfg); };
  $("#vol").onchange = e => { cfg.volume = +e.target.value; save("imp-cfg", cfg); beep(); };
  const redraw = () => { const y = window.scrollY, open = $("details").open; setup(); $("details").open = open; window.scrollTo?.(0, y); };
  on("#more", () => { cfg.names.push(""); redraw(); });
  on("#less", () => { cfg.names.pop(); redraw(); });
  on("[data-set]", b => { cfg[b.dataset.set] = JSON.parse(b.dataset.v); redraw(); });
  on("[data-cat]", b => {
    const c = b.dataset.cat;
    cfg.cats = cfg.cats.includes(c) ? cfg.cats.filter(x => x !== c) : [...cfg.cats, c];
    redraw();
  });
  on("#add", () => {
    const typed = $("#newcat").value.trim();
    const cat = categories().find(c => norm(c) === norm(typed)) || typed;
    const words = $("#newwords").value.split(/[,\n]/).map(w => w.trim().slice(0, 40)).filter(w => norm(w));
    if (!norm(cat) || !words.length) return alert("Escribe la categoría y al menos una palabra");
    custom[cat] = [...new Set([...(custom[cat] || []), ...words])];
    if (!cfg.cats.includes(cat)) cfg.cats.push(cat);
    save("imp-custom", custom);
    redraw();
  });
  on("[data-del]", b => {
    delete custom[b.dataset.del];
    save("imp-custom", custom);
    cfg.cats = cfg.cats.filter(c => categories().includes(c));
    redraw();
  });
  on("#start", () => {
    const names = cfg.names.map(n => n.trim());
    cfg.cats = cfg.cats.filter(c => categories().includes(c));
    const problem = names.some(n => !n) ? "Falta el nombre de algún jugador"
      : new Set(names.map(n => n.toLowerCase())).size !== names.length ? "Hay nombres repetidos"
      : !cfg.cats.length ? "Elige al menos una categoría" : "";
    if (problem) return setup(problem);
    cfg.names = names;
    save("imp-cfg", cfg);
    start();
  });
}

/* ---------- Reparto de roles ---------- */
function start() {
  const impostors = new Set(shuffle(cfg.names.map((_, i) => i)).slice(0, cfg.impostors));
  game = { ...pickWord(), round: 1, history: [], players: cfg.names.map((name, i) => ({ name, imp: impostors.has(i), out: false })) };
  deal(0);
}
function deal(i) {
  if (i === game.players.length) return clues();
  const p = game.players[i];
  screen(`<div class="card center"><small>Jugador ${i + 1} de ${game.players.length}</small><div class="big">📱 ${esc(p.name)}</div>
    <p>Toma el celular y que nadie más mire</p></div><button id="see">👁️ VER MI ROL</button>`);
  on("#see", () => {
    screen(p.imp
      ? `<div class="card role imp"><div class="emoji">🕶️</div><div class="big">ERES EL IMPOSTOR</div><p>No conoces la palabra. Disimula y trata de descubrirla.</p></div><button id="hide">OCULTAR Y CONTINUAR</button>`
      : `<div class="card role ok"><div class="emoji">🔑</div><p>La palabra secreta es</p><div class="big">${esc(game.word)}</div><p>Descubre quién no la sabe.</p></div><button id="hide">OCULTAR Y CONTINUAR</button>`);
    on("#hide", () => deal(i + 1));
  });
}

/* ---------- Pistas y debate ---------- */
const alive = () => game.players.filter(p => !p.out);
const head = phase => `<div class="card center">${cfg.title ? `<small>${esc(cfg.title)}</small>` : ""}<h2>Ronda ${game.round} · ${phase}</h2></div>`;
function clues() {
  const order = alive();
  const first = order[Math.floor(Math.random() * order.length)];
  screen(`${head("Pistas")}
    ${cfg.clueTime ? `<div class="timer" id="timer">${clock(cfg.clueTime)}</div>` : ""}
    <div class="card"><p>Cada uno dice <b>una palabra o pista</b> sobre la palabra secreta. Ni tan obvia, para que el impostor no la cache.</p>
    <p>Empieza: <b>${esc(first.name)}</b></p><div class="chips">${order.map(p => `<button disabled>${esc(p.name)}</button>`).join("")}</div></div>
    <button id="next">💬 Ir al debate</button>`);
  timer(cfg.clueTime);
  if (!cfg.clueTime) clearInterval(tick);
  on("#next", debate);
}
function debate() {
  screen(`${head("Debate")}
    ${cfg.debateTime ? `<div class="timer" id="timer">${clock(cfg.debateTime)}</div>` : ""}
    <div class="card center"><div class="big">🤔 ¿Quién es?</div><p>Conversen y decidan quién creen que es el impostor.</p></div>
    <button id="vote">🗳️ Comenzar votación</button><button class="sec" id="again">Otra ronda de pistas</button>`);
  timer(cfg.debateTime);
  if (!cfg.debateTime) clearInterval(tick);
  on("#vote", () => vote(alive(), false));
  on("#again", () => { game.round++; clues(); });
}

/* ---------- Votación ---------- */
function vote(candidates, second) {
  const voters = alive(), votes = new Map(candidates.map(c => [c, 0]));
  const turn = i => {
    if (i === voters.length) return results(votes, second);
    const voter = voters[i];
    screen(`<div class="card center"><small>${second ? "Desempate · " : ""}Voto ${i + 1} de ${voters.length}</small><div class="big">📱 ${esc(voter.name)}</div>
      <p>Toma el celular y vota en secreto</p></div><button id="go">Votar</button>`);
    on("#go", () => {
      let choice = null;
      screen(`<div class="card"><h2>${esc(voter.name)}, ¿quién es el impostor?</h2>
        ${candidates.filter(c => c !== voter).map(c => `<button class="vote" data-n="${game.players.indexOf(c)}">${esc(c.name)}</button>`).join("")}</div>
        <button id="ok" disabled>Confirmar voto</button>`);
      on(".vote", b => {
        choice = game.players[b.dataset.n];
        $$(".vote").forEach(x => x.classList.toggle("on", x === b));
        $("#ok").disabled = false;
      });
      on("#ok", () => { if (!choice) return; votes.set(choice, votes.get(choice) + 1); turn(i + 1); });
    });
  };
  turn(0);
}
const bars = votes => {
  const max = Math.max(1, ...votes.map(v => v[1]));
  return votes.map(([name, n]) => `<div><b>${esc(name)}</b> · ${n} voto${n === 1 ? "" : "s"}<div class="bar" style="width:${n / max * 100}%"></div></div>`).join("");
};
function results(votes, second) {
  const table = [...votes].sort((a, b) => b[1] - a[1]);
  const rows = table.map(([p, n]) => [p.name, n]);
  game.history.push({ label: `Ronda ${game.round}${second ? " (desempate)" : ""}`, rows });
  const top = table.filter(v => v[1] === table[0][1]).map(v => v[0]);
  const tie = top.length > 1;
  screen(`${head("Resultados")}<div class="card">${bars(rows)}</div>
    <div class="card center">${tie ? (second ? "Empate otra vez: el impostor se salva." : "¡Hay empate!") : `El más votado es <div class="big">${esc(top[0].name)}</div>`}</div>
    <button id="next">${tie && !second ? "Desempatar" : tie ? "Ver resultado" : "🥁 Revelar"}</button>`);
  on("#next", () => {
    if (tie) return second ? finish(true, "La votación quedó empatada.") : vote(top, true);
    reveal(top[0]);
  });
}

/* ---------- Revelación y final ---------- */
function reveal(p) {
  p.out = true;
  const left = alive().filter(x => x.imp).length;
  beep(p.imp ? 700 : 200, 0.5);
  screen(`<div class="card role ${p.imp ? "imp" : "ok"}"><div class="emoji">${p.imp ? "🕶️" : "😇"}</div><div class="big">${esc(p.name)}</div>
    <p>${p.imp ? "¡ERA IMPOSTOR!" : "NO era impostor"}</p>${p.imp && left ? `<p>Todavía queda${left > 1 ? "n " + left : " 1"} impostor${left > 1 ? "es" : ""}.</p>` : ""}</div>
    <button id="next">Continuar</button>`);
  on("#next", () => {
    if (!p.imp) return finish(true, "Expulsaron a alguien inocente.");
    if (left) { game.round++; return clues(); }
    cfg.lastChance ? lastChance() : finish(false, "Descubrieron a todos los impostores.");
  });
}
function lastChance() {
  const names = game.players.filter(p => p.imp).map(p => p.name).join(", ");
  screen(`<div class="card center"><h2>🎯 Última oportunidad</h2><p>Pásenle el celular a <b>${esc(names)}</b>.<br>Si adivina la palabra, gana igual.</p>
    <input id="guess" maxlength="40" placeholder="¿Cuál era la palabra?" autocomplete="off"></div><button id="try">Adivinar</button>`);
  on("#try", () => {
    const guess = $("#guess").value.trim();
    if (!guess) return;
    const ok = norm(guess) === norm(game.word);
    finish(ok, ok ? "El impostor adivinó la palabra." : `El impostor dijo “${guess}” y falló.`, ok ? "" : guess);
  });
}
function finish(impostorsWin, reason, guess = "") {
  const imps = game.players.filter(p => p.imp);
  const winners = game.players.filter(p => p.imp === impostorsWin).map(p => p.name).join(", ");
  beep(880, 0.3);
  screen(`<div class="card role ${impostorsWin ? "imp" : "ok"}"><div class="emoji">${impostorsWin ? "🕶️" : "🏆"}</div>
      <div class="big">${impostorsWin ? (imps.length > 1 ? "Ganan los impostores" : "Gana el impostor") : "Ganan los jugadores"}</div>
      <p><b>${esc(winners)}</b></p><p>${esc(reason)}</p></div>
    <div class="card center"><p>Impostor${imps.length > 1 ? "es" : ""}: <b>${esc(imps.map(p => p.name).join(", "))}</b></p>
      <p>Palabra secreta</p><div class="big">${esc(game.word)}</div><small>${esc(game.cat)}</small></div>
    ${game.history.map(h => `<div class="card"><h2>📊 ${esc(h.label)}</h2>${bars(h.rows)}</div>`).join("")}
    ${guess ? `<button class="sec" id="accept">La escribió mal pero era esa: darla por buena</button>` : ""}
    <button id="replay">🔁 JUGAR DE NUEVO</button>
    <button class="sec" id="config">⚙️ Cambiar configuración</button>
    <button class="sec" id="menu">🏠 VOLVER AL MENÚ</button>`);
  on("#accept", () => confirm("¿El grupo la da por buena?") && finish(true, "El impostor adivinó la palabra."));
  on("#replay", start);
  on("#config", () => setup());
  on("#menu", () => { game = null; location.href = "./"; });
}

/* ---------- Reglas ---------- */
const RULES = `<ol class="steps">
  <li>Se juega con un solo celular que va pasando de mano en mano.</li>
  <li>Todos ven una palabra secreta, menos el impostor.</li>
  <li>Por turnos, cada uno dice una pista sobre la palabra, sin ser muy obvio.</li>
  <li>Conversen y voten en secreto quién es el impostor.</li>
  <li>Si el más votado es inocente, o hay doble empate, gana el impostor.</li>
  <li>Si lo descubren, puede tener una última oportunidad de adivinar la palabra.</li>
  <li>Con varios impostores, hay que descubrirlos a todos.</li>
</ol>`;
function intro() {
  $("#help").hidden = true;
  screen(`<div class="card"><h2>📜 ¿Cómo se juega?</h2>${RULES}</div><button id="got">✅ ENTENDIDO</button>`);
  on("#got", () => { $("#help").hidden = false; setup(); });
}
$("#rules").innerHTML = RULES;

$("#back").onclick = e => { if (game && !confirm("¿Salir de la partida?")) e.preventDefault(); };
intro();
