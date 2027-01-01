// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: a robot plays every show and mini game many times, on every setting,
// and checks every screen. Run: node tests/test_shows.js
// The test is split into parts, which run side by side. Each game is always tested whole, in one part.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const PARTS = ["content", "board,updown", "crowd,tags,digits", "climb,target,bounce", "price,hiker", "bee,bargain", "highland", "school,lineup", "twentyone"];
const part = process.argv[2];
if (!part) {
  const { spawn } = require("child_process"), most = Math.max(1, Math.min(PARTS.length, Math.floor(require("os").cpus().length / 2)));
  const waiting = PARTS.slice(); let bad = 0, running = 0;
  const next = () => {
    if (!waiting.length && !running) { console.log(bad ? "FAILED " + bad + " parts" : "OK: all " + PARTS.length + " parts passed"); process.exit(bad ? 1 : 0); }
    while (running < most && waiting.length) {
      const name = waiting.shift(), c = spawn(process.execPath, [__filename, name]); let out = ""; running++;
      c.stdout.on("data", d => { out += d; }); c.stderr.on("data", d => { out += d; });
      c.on("close", code => { running--; if (code) bad++; console.log("[" + name + "]\n" + out.trim()); next(); });
    }
  };
  next();
} else testPart();
function testPart() {
const content = part === "content";
const www = path.join(__dirname, "..", "www");
const ctxv = { console, Math, Date, JSON, String, Number, Array, Object, RegExp, parseInt, parseFloat, isNaN, Error, Float32Array, Uint8Array, DataView };
vm.createContext(ctxv);
for (const f of ["sounds.js", "board.js", "board2.js", "surveys.js", "climb.js", "school.js", "prices.js", "spelling.js", "highland.js", "more.js", "more2.js", "facts.js", "levels.js", "shows.js"]) vm.runInContext(fs.readFileSync(path.join(www, f), "utf8"), ctxv, { filename: f });
const G = vm.runInContext("({ SK, SHOW_SOUNDS, SHOWS, MINIS, BADGES, BOARD, FINALS, SURVEYS, CLIMB, SCHOOL, MILLION, SMALL, PRIZES, CARS, TRIPS, startShow, newRecord, fixRecord, makeRng, matches, normal, HELP_TEXT, LADDER, Session, newGame, savedLine, BEE, SUITCASES, HIGHLANDERS, CARDS, LEVELS, LEVEL_SPECS, BOARD_SETS, levelPlan, levelText, goalText, topLevel, levelsDone, qid })", ctxv);
let fails = 0, screens = 0;
function ok(c, m) { if (!c) { fails++; if (fails < 25) console.log("FAIL:", m); } }

// ---- the content itself
if (content) {
ok(G.BOARD.length >= 40 && new Set(G.BOARD.map(c => c[0])).size === G.BOARD.length, "40 categories, all different");
for (const c of G.BOARD) {
  ok(c.length === 4 && c.slice(1).every(set => set.length === 5 && set.every(x => x[0] && x[1])), "three sets of 5 clues in " + c[0]);
}
for (const c of G.BOARD_SETS) {
  ok(c[1].length === 5 && new Set(c[1].map(x => G.normal(x[1]))).size === 5, "5 clues with different answers in " + c[0]);
  for (const x of c[1]) for (const y of c[1]) if (x !== y) ok(!G.matches(y[1], x.slice(1)), "one answer is not also right for another clue in " + c[0] + ": " + x[1] + ", " + y[1]);
}
ok(new Set(G.BOARD_SETS.map(c => c[0] + c[2])).size === G.BOARD_SETS.length, "no set of clues is there twice");
// 400 levels in every game, and no two alike.
for (const id of G.SHOWS.concat(G.MINIS).map(g => g.id)) {
  const texts = new Set();
  for (let lv = 1; lv <= 400; lv++) { const t = G.levelText(id, lv); ok(!/undefined|NaN|\[object/.test(t) && /To finish this level, .{5,}\./.test(t), id + " level " + lv + " says its goal: " + t); texts.add(t); }
  ok(texts.size === 400, id + " has 400 different levels (" + texts.size + ")");
  const rec = G.newRecord(); ok(G.topLevel(rec, id) === 1, "only level 1 is open at the start");
  rec.levels[id] = 57; ok(G.topLevel(rec, id) === 58, "winning level 57 opens level 58");
  rec.levels[id] = 400; ok(G.topLevel(rec, id) === 400, "level 400 is the last");
}
ok(G.LEVELS === 400, "400 levels");
ok(G.CARDS.length === 3 && G.CARDS.every(b => b.length >= 40 && b.every(q => q.length === 5 && new Set(q.slice(1)).size === 4)), "Twenty-One has three groups of 40 questions with 4 choices");
// No question is used twice, in any show.
{
  const all = [].concat(...G.BOARD_SETS.map(c => c[1].map(x => x[0])), G.FINALS.map(f => f[1]), G.CLIMB.flat().map(q => q[0]), G.CARDS.flat().map(q => q[0]),
    G.SCHOOL.map(q => /spelled correctly/.test(q[2]) ? q[2] + q[3] : q[2]), G.MILLION.map(q => q[1]), G.SURVEYS.map(q => q[0]), G.BEE.flat().map(w => w[0]));
  const seen = new Map();
  for (const t of all) { const n = G.normal(t); ok(!seen.has(n), "question used twice: " + t); seen.set(n, 1); }
  ok(new Set(all.map(G.qid)).size === all.length, "every question has its own number");
  console.log("questions: " + all.length + ", all different");
}
ok(G.FINALS.every(f => f[3].length === 3 && f[3].indexOf(f[2]) < 0), "finals have 3 wrong answers");
for (const q of G.SURVEYS) {
  const pts = q[1].map(a => a[1]);
  ok(pts.every((p, i) => i === 0 || p <= pts[i - 1]), "survey points go down: " + q[0]);
  ok(pts.reduce((a, b) => a + b, 0) <= 100, "survey adds to 100 or less: " + q[0]);
  ok(q[2].length >= 2 && q[1].length >= 5, "survey has 5 answers and 2 decoys: " + q[0]);
  for (const d of q[2]) ok(!q[1].some(a => G.matches(d, [a[0]].concat(a.slice(2)))), "decoy is not an answer: " + d + " in " + q[0]);
}
ok(G.CLIMB.length === 5 && G.CLIMB.every(b => b.length >= 15), "five climb bands");
for (const b of G.CLIMB) for (const q of b) ok(q.length === 5 && new Set(q.slice(1)).size === 4, "4 different choices: " + q[0]);
for (const g of [1, 2, 3, 4, 5]) ok(new Set(G.SCHOOL.filter(q => q[0] === g).map(q => q[1])).size >= 5, "grade " + g + " has 5 subjects");
for (const q of G.SCHOOL) ok(q.length === 7 && new Set(q.slice(3)).size === 4, "school choices differ: " + q[2]);
for (const q of G.MILLION) ok(q[3].length === 3 && q[3].indexOf(q[2]) < 0, "million choices: " + q[1]);
ok(G.BEE.length === 5 && G.BEE.every(t => t.length >= 20), "five rounds of spelling words");
const allBee = G.BEE.flat();
ok(new Set(allBee.map(w => w[0].toLowerCase())).size === allBee.length, "no spelling word twice");
for (const w of allBee) ok(/^[A-Za-z]+$/.test(w[0]) && w[1].length > 8 && w[2].toLowerCase().indexOf(w[0].toLowerCase()) >= 0, "spelling word has a definition and a sentence that uses it: " + w[0]);
for (const k of ["small", "medium", "large"]) ok(G.SUITCASES[k].length >= 15 && G.SUITCASES[k].every(c => c.length === 3 && c[1] >= -3 && c[1] <= 2), k + " suitcases");
ok(G.HIGHLANDERS.filter(h => h[1] === "man").length >= 3 && G.HIGHLANDERS.filter(h => h[1] === "woman").length >= 3, "enough people to meet");
ok(G.matches("what is mars", ["Mars"]) && G.matches("Jupitor", ["Jupiter"]) && !G.matches("venus", ["Mars"]) && G.matches("the Wright brothers", ["the Wright brothers", "wright"]), "typed answers");
ok(!G.matches("13", ["12"]) && G.matches("twelve", ["12", "twelve"]), "numbers are exact");

}
// ---- an answer key, so the smart robot can play well
// Only the questions of the games in this part, to be quick.
const key = [], plays = id => part.split(",").includes(id);
if (plays("board")) { for (const c of G.BOARD_SETS) for (const x of c[1]) key.push([x[0], x[1]]); for (const f of G.FINALS) key.push([f[1], f[2]]); }
if (plays("climb")) for (const q of G.CLIMB.flat()) key.push([q[0], q[1]]);
if (plays("twentyone")) for (const q of G.CARDS.flat()) key.push([q[0], q[1]]);
if (plays("school")) { for (const q of G.SCHOOL) key.push([q[2], q[3]]); for (const q of G.MILLION) key.push([q[1], q[2]]); }
if (plays("crowd")) for (const q of G.SURVEYS) key.push([q[0], q[1][0][0]]);
const allPrices = {};
for (const x of G.SMALL.concat(G.PRIZES, G.CARS)) allPrices[x[0]] = x[1];
function rightFor(text) {
  let best = null;
  for (const [q, a] of key) if (text.indexOf(q) >= 0 && (!best || q.length > best[0].length)) best = [q, a];
  return best && best[1];
}
function act(s, rng, smart, style) {
  screens++;
  ok(typeof s.title === "string" && s.title && typeof s.text === "string" && s.text.length > 5, "screen has a title and text");
  ok(!/undefined|NaN|\[object|null,/.test(s.text + s.title + s.choices.map(c => c.label).join("|")), "no broken words: " + s.text.slice(0, 160) + " | " + s.choices.map(c => c.label).join("|"));
  ok(s.done || s.choices.length || s.input, "something to do: " + s.text.slice(0, 120));
  ok(s.choices.every(c => c.label && typeof c.go === "function"), "choices work");
  if (s.say) ok(!/undefined|NaN|\[object/.test(s.say), "no broken words in what is said: " + s.say.slice(0, 120));
  const beeWord = s.say && (s.say.match(/The word is: ([A-Za-z]+)\./) || [])[1];
  if (beeWord) ok(s.text.toLowerCase().indexOf(beeWord.toLowerCase()) < 0, "the spelling word is not shown: " + beeWord + " in " + s.text.slice(0, 160));
  const real = s.choices.filter(c => !/^Hear |^Walk away|^Help:|^Pass|^No, let me/.test(c.label));
  if (s.input) {
    const L = s.input.label, right = rightFor(s.text);
    let t;
    if (/bet/i.test(L)) t = String(Math.floor(rng() * 1000) + 5);
    else if (/dollars and cents/.test(L)) { const m = Object.keys(allPrices).find(n => s.text.indexOf(n + ". What") >= 0); t = smart && m ? String(allPrices[m]) : (rng() * 10).toFixed(2); }
    else if (/showcase bid/.test(L)) t = String(Math.floor(5000 + rng() * 20000));
    else if (/bid/.test(L)) { const m = Object.keys(allPrices).find(n => s.text.indexOf(n + "!") >= 0); t = String(smart && m ? Math.max(1, Math.round(allPrices[m] * 0.97)) : Math.floor(rng() * 1500) + 1); }
    else if (/spelling/.test(L)) t = beeWord && (smart || rng() < 0.6) ? (rng() < 0.2 ? beeWord.toUpperCase().split("").join("-") : beeWord) : "wrongly";
    else t = smart && right ? right : ["mars", "dog", "pizza", "george washington", "red", "xyz"][Math.floor(rng() * 6)];
    if (rng() < 0.03) t = "";
    return { t: t };
  }
  let pickc = null;
  if (smart) { const r = rightFor(s.text); if (r) pickc = s.choices.find(c => c.label === r || c.label === r.charAt(0).toUpperCase() + r.slice(1)); }
  if (!pickc && smart && s.choices.some(c => c.label === "Yes, lock it in")) pickc = s.choices.find(c => c.label === "Yes, lock it in");
  if (!pickc) { const pool = rng() < 0.08 ? s.choices : (real.length ? real : s.choices); pickc = pool[Math.floor(rng() * pool.length)]; }
  if (smart && style === "climb" && pickc.label.startsWith("Walk away")) pickc = real[0] || pickc;
  return { c: s.choices.indexOf(pickc) };
}
// A good player who is not perfect: knows about 85 percent of the answers, guesses prices
// within about 20 percent, and plays cards sensibly. Returns a move, or null to use act().
const priceNames = Object.keys(allPrices).sort((a, b) => b.length - a.length);
function goodPlayer(id, s, rng, mem) {
  const L = s.choices.map(c => c.label), T = s.text, any = () => Math.floor(rng() * Math.max(1, L.length));
  const named = t => priceNames.find(n => t.toLowerCase().indexOf(n.toLowerCase()) >= 0);
  const guess = n => mem[n] || (mem[n] = allPrices[n] * (1 + (rng() - 0.5) * 0.4));
  const best = (list, f) => list.map((x, j) => [f(x), j]).sort((a, b) => a[0] - b[0])[0][1];
  if (s.done) return null;
  if (id === "hiker" && s.input) { const n = named(T.slice(T.lastIndexOf("Item "))); return n ? { t: guess(n).toFixed(2) } : null; }
  if (id === "price" && s.input && /bid in whole/.test(s.input.label) && !/showcase/.test(s.input.label)) { const n = named((T.match(/(?:for bids|The prize): ([^!.]*)/) || ["", ""])[1]); if (n) mem.last = n; return mem.last ? { t: String(Math.max(1, Math.round(guess(mem.last) * 0.92) + Math.floor(rng() * 9))) } : null; }
  if (id === "price" && s.input && /showcase bid/.test(s.input.label)) { const m = T.match(/showcase: (.*?)! Bid/); let sum = 0; for (const x of G.PRIZES.concat(G.CARS, G.TRIPS)) if (m && m[1].indexOf(x[0]) >= 0) sum += x[1]; return { t: String(Math.round(sum * (0.8 + rng() * 0.25)) || 9000) }; }
  if (s.input || !L.length) return null;
  if (id === "twentyone") {
    if (/^Keep the/.test(L[0])) { if (+L[0].match(/for (\d+)$/)[1] <= 21) return { c: 0 }; const o = L.map((l, j) => [+(l.match(/who has (\d+)/) || [0, 0])[1], j]).sort((a, b) => b[0] - a[0]); return { c: o[0][0] ? o[0][1] : 0 }; }
    if (L[0] === "Keep playing") return { c: +L[1].match(/\d+/)[0] >= 18 ? 1 : 0 };
    if (/^Hand 1/.test(L[0])) return { c: best(L, l => { const t = +l.match(/make (\d+)/)[1], h = +l.match(/has (\d+)/)[1]; return t === 21 ? -9 : t > 21 ? 50 - h : t === 11 || t === 10 ? 1 : t >= 17 ? 20 : t < 10 ? 2 : 9; }) };
    const a = rightFor(T), i = L.indexOf(a); return i >= 0 ? { c: rng() < 0.85 ? i : any() } : null;
  }
  if (id === "crowd") {
    const q = G.SURVEYS.find(x => T.indexOf(x[0]) >= 0) || G.SURVEYS.find(x => L.filter(l => x[2].includes(l)).length > 1);
    if (!q) return null;
    const good = q[1].map(a => L.indexOf(a[0])).filter(j => j >= 0), bad = q[2].map(d => L.indexOf(d)).filter(j => j >= 0);
    return good.length && (rng() < 0.85 || !bad.length) ? { c: good[rng() < 0.7 ? 0 : Math.floor(rng() * good.length)] } : bad.length ? { c: bad[0] } : null;
  }
  const real = L.filter(l => !/^Hear |^Ask /.test(l));
  if (id === "updown" && L[0] === "Higher") return { c: guess(named(T.slice(T.lastIndexOf("Item ")))) > +T.match(/tag says \$([\d.]+\d)/)[1] ? 0 : 1 };
  if (id === "tags" && /^\$/.test(L[0])) { const g = guess(named(T.slice(T.lastIndexOf("Round ")))); return { c: best(L, l => Math.abs(+l.replace(/[$,]/g, "") - g)) }; }
  if (id === "bargain" && real.length === 2) return { c: best(L, l => guess(named(l))) };
  if (id === "lineup" && real.length > 1) return { c: best(L, l => guess(named(l))) };
  if (id === "bounce" && L.length === 9) return { c: 4 };
  if (id === "bounce" && /^\$/.test(L[0])) { const g = guess(named(T.slice(T.lastIndexOf("price of")))); return { c: best(L, l => Math.abs(+l.replace("$", "") - g)) }; }
  if (id === "digits" && /^\d$/.test(L[0])) {
    // Uses every hint, and goes for the digit that keeps the price close to a guess.
    const h = L.findIndex(l => /^Ask /.test(l)); if (h >= 0) return { c: h };
    const half = /5 or more/.test(T) ? 1 : /4 or less/.test(T) ? 0 : -1, d = real.filter(l => half < 0 || (+l >= 5 ? 1 : 0) === half), car = mem.car = mem.car || named(T);
    const g = car ? String(Math.round(guess(car) / 1) + 0).padStart(5, "0") : "55555", pos = +(T.match(/digit number (\d)/) || [0, 2])[1];
    return { c: L.indexOf(d.slice().sort((a, b) => Math.abs(a - g[pos - 1]) - Math.abs(b - g[pos - 1]))[0]) };
  }
  if (id === "target") {
    // Buys what gets closest to the target, from guessed prices.
    const m = T.match(/total is \$([\d.]+\d)/); if (m) mem.total = +m[1];
    const t = T.match(/between \$([\d.]+\d) and \$([\d.]+\d)/); if (t) { mem.at = (+t[1] + +t[2]) / 2; mem.total = 0; }
    const need = mem.at - (mem.total || 0);
    if (L[0] === "1") return { c: best([1, 2, 3], n => Math.abs(need - n * mem.buy)) };
    if (L.length && named(L[0])) { const far = need > 14; const i = best(L, l => { const g = guess(named(l)); return far ? -g : Math.min(...[1, 2, 3].map(n => Math.abs(need - n * g))); }); mem.buy = guess(named(L[i])); return { c: i }; }
  }
  return null;
}
const NAMES = ["Carol", "Josh", "Ann", "Grace"];
// Every sound a screen asks for must exist. Count which sounds each show really plays.
const heard = {};
function checkSounds(id, s) {
  const names = (s.sound ? [s.sound] : []).concat((s.sounds || []).map(x => x[1]));
  for (const n of names) { ok(G.SK.SOUND_NAMES.indexOf(n) >= 0, id + " asks for a sound that does not exist: " + n); (heard[id] = heard[id] || new Set()).add(n); }
}
// Plays one game through a Session, the way the apps do. Halfway, the game is saved
// and continued from the saved moves, to check that it comes back exactly the same.
function playOnce(id, opts, seed, smart, count, good) {
  const mem = {};
  const n = count || 1, players = NAMES.slice(0, n).map(name => ({ name, rec: G.newRecord() })), rng = G.makeRng(seed);
  const game = G.newGame(id, opts, players.map(p => ({ name: p.name })), seed * 7 + 1, opts.lv);
  let sess = new G.Session(game, players, () => {}), steps = 0, stopAt = good ? -1 : Math.floor(rng() * 30);
  while (!sess.screen.done && steps++ < 1500) {
    const s = sess.screen;
    const move = (good && goodPlayer(id, s, rng, mem)) || act(s, rng, smart, id);
    const next = move.t !== undefined ? sess.type(move.t) : sess.choose(move.c);
    checkSounds(id, next);
    if (steps === stopAt && !next.done) {
      const saved = JSON.parse(JSON.stringify(game)), text = next.text;
      const again = new G.Session(saved, players, () => {});
      ok(again.screen.text === text, id + " continues exactly from a saved game (" + n + " players, move " + steps + ")");
    }
  }
  const s = sess.screen;
  for (const p of players) {
    const h = p.rec.history[0], top = G.levelsDone(p.rec, id);
    ok(top === 0 || top === opts.lv, id + " only finishes the level that was played");
    if (n === 1) ok(top ? /You finished level/.test(s.text) : /You did not finish level/.test(s.text), id + " says if the level is finished");
  }
  ok(!s.nextLevel || (s.nextLevel === opts.lv + 1 && G.levelsDone(players[0].rec, id) === opts.lv), id + " offers the next level only when it is open");
  ok(s.done, id + " finished in time (seed " + seed + ", " + n + " players)");
  for (const p of players) ok(p.rec.history.length === 1 && p.rec.plays[id] === 1 && p.rec.bank >= 0, id + " saved " + p.name + "'s result");
  ok(/Sona Bank/.test(s.text), "end tells the bank");
  if (n > 1) ok(/Final standings: 1, /.test(s.text) && players.every(p => s.text.indexOf(p.name) >= 0), id + " reads standings with every name");
  return players[0].rec;
}
const allIds = G.SHOWS.map(s => s.id).concat(G.MINIS.map(m => m.id));
ok(PARTS.slice(1).join(",").split(",").sort().join() === allIds.slice().sort().join(), "every game is in a part");
const ids = content ? [] : part.split(",");
ok(ids.every(id => allIds.includes(id)), "known games");
const tally = {};
let seed = 1;
for (const id of ids) {
  tally[id] = { games: 0, won: 0, money: 0, top: 0 };
  // Every level, with the settings and 1 to 4 players taking turns, by a smart robot and a silly one.
  for (let lv = 1; lv <= G.LEVELS; lv++) {
    const r = playOnce(id, { lv, length: lv % 2 ? "Quick" : "Standard", answers: lv % 4 < 2 ? "choose" : "type" }, seed++, lv % 3 > 0, 1 + (lv % 5) % 4);
    const h = r.history[0]; tally[id].games++; if (h.won) tally[id].won++; tally[id].money += h.amount; tally[id].top = Math.max(tally[id].top, h.amount);
  }
}
// Every game, with exactly 1, 2, 3 and 4 players, on every setting: each player plays and gets a result.
const matrix = {};
for (const id of ids) for (const n of [1, 2, 3, 4]) for (const answers of ["choose", "type"]) for (const lv of [2, 400]) for (const smart of [true, false]) {
  playOnce(id, { lv, length: "Quick", answers }, seed++, smart, n);
  matrix[id] = (matrix[id] || 0) + 1;
}
ok(ids.every(id => matrix[id] === 32), "every game played with 1, 2, 3 and 4 players");
console.log("1 to 4 players: " + ids.length + " games x 4 player counts x 8 settings = " + Object.values(matrix).reduce((a, b) => a + b, 0) + " games, every player checked");
// A smart player always reaches the top in the Million Climb (with lock-ins).
if (ids.includes("climb")) {
let millions = 0;
for (let k = 0; k < 30; k++) { const r = playOnce("climb", { lv: 1 + k * 13, length: "Standard", answers: "choose" }, 9000 + k, true); if (r.history[0].amount === 1000000) millions++; }
ok(millions === 30, "a player who knows every answer wins the million every time (" + millions + " of 30)");
}
// Each show plays its own sounds, and every sound is 24-bit, 48,000 Hz stereo.
for (const show in G.SHOW_SOUNDS) if (ids.includes(show)) {
  const own = [...new Set(Object.values(G.SHOW_SOUNDS[show]))], got = own.filter(n => heard[show] && heard[show].has(n));
  ok(got.length >= 4, show + " plays at least 4 of its own sounds (" + got.length + ")");
  console.log("sounds".padEnd(8), show.padEnd(10), "plays", got.length, "of its", own.length, "own sounds");
}
for (const m of G.MINIS) if (ids.includes(m.id)) ok(heard[m.id] && [...heard[m.id]].some(n => /^price_/.test(n)), m.id + " uses the Price Party sounds");
if (content) for (const n of G.SK.SOUND_NAMES) {
  const w = G.SK.wavBytes(G.SK.makeSound(n)), v = new DataView(w.buffer);
  ok(v.getUint16(22, true) === 2 && v.getUint32(24, true) === 48000 && v.getUint16(34, true) === 24, n + " is 24-bit 48 kHz stereo");
}
// Every level can be finished by a good player who is not perfect, in both game lengths.
for (const id of ids) {
  const perHundred = [0, 0, 0, 0]; let hardest = 0, hardestLevel = 0;
  for (let lv = 1; lv <= G.LEVELS; lv++) {
    let n = 0, won = false;
    while (!won && n < 400) { n++; won = G.levelsDone(playOnce(id, { lv, length: (lv + n) % 2 ? "Quick" : "Standard", answers: "choose" }, 20000 + lv * 1000 + n, true, 1, true), id) === lv; }
    ok(won, id + " level " + lv + " can be finished: " + G.levelText(id, lv));
    perHundred[Math.floor((lv - 1) / 100)] += n; if (n > hardest) { hardest = n; hardestLevel = lv; }
  }
  console.log("levels".padEnd(8), id.padEnd(10), "average tries for levels 1 to 100, 101 to 200, 201 to 300, 301 to 400:", perHundred.map(x => (x / 100).toFixed(1)).join(", ") + "; most tries " + hardest + ", on level " + hardestLevel);
}
// Questions are not repeated until all have been heard: play Brain Board and Million Climb over and over.
if (content) {
  const rec = G.newRecord(); let last = 0;
  for (let k = 0; k < 4; k++) {
    const sess = new G.Session(G.newGame("board", { length: "Standard", answers: "choose" }, [{ name: "Carol" }], 500 + k, 200), [{ name: "Carol", rec }], () => {});
    ok(sess.ctx.used.board.length === 10 && rec.seen.board.length === last + 10, "ten new categories in game " + (k + 1)); last = rec.seen.board.length;
  }
  const saved = G.newGame("board", { length: "Quick", answers: "choose" }, [{ name: "Carol" }], 9, 1); saved.format = 1;
  let refused = false; try { new G.Session(saved, [{ name: "Carol", rec }], () => {}); } catch (e) { refused = true; }
  ok(refused, "a game saved by an older version is not played back wrongly");
}
const r2 = G.fixRecord({ bank: "x", plays: null });
ok(r2.bank === 0 && typeof r2.plays === "object" && Array.isArray(r2.badges), "broken saves are fixed");
ok(G.HELP_TEXT.length > 500, "help text");
for (const id of ids) console.log(id.padEnd(8), "played", tally[id].games, "won", tally[id].won, "top", tally[id].top);
console.log(fails ? "FAILED " + fails : "OK: " + screens + " screens checked in " + Object.values(tally).reduce((a, t) => a + t.games, 0) + " games");
process.exitCode = fails ? 1 : 0;
}
