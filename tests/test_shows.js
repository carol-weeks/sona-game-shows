// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: a robot plays every show and mini game many times, on every setting,
// and checks every screen. Run: node tests/test_shows.js
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const www = path.join(__dirname, "..", "www");
const ctxv = { console, Math, Date, JSON, String, Number, Array, Object, RegExp, parseInt, parseFloat, isNaN, Error, Float32Array, Uint8Array, DataView };
vm.createContext(ctxv);
for (const f of ["sounds.js", "board.js", "surveys.js", "climb.js", "school.js", "prices.js", "spelling.js", "highland.js", "shows.js"]) vm.runInContext(fs.readFileSync(path.join(www, f), "utf8"), ctxv, { filename: f });
const G = vm.runInContext("({ SK, SHOW_SOUNDS, SHOWS, MINIS, BADGES, BOARD, FINALS, SURVEYS, CLIMB, SCHOOL, MILLION, SMALL, PRIZES, CARS, TRIPS, startShow, newRecord, fixRecord, makeRng, matches, normal, HELP_TEXT, LADDER, Session, newGame, savedLine, BEE, SUITCASES, HIGHLANDERS })", ctxv);
let fails = 0, screens = 0;
function ok(c, m) { if (!c) { fails++; if (fails < 25) console.log("FAIL:", m); } }

// ---- the content itself
ok(G.BOARD.length >= 20 && G.BOARD.every(c => c[1].length === 5 && c[1].every(x => x[0] && x[1])), "every category has 5 clues");
for (const c of G.BOARD) ok(new Set(c[1].map(x => G.normal(x[1]))).size === 5, "answers differ in " + c[0]);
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

// ---- an answer key, so the smart robot can play well
const key = [];
for (const c of G.BOARD) for (const x of c[1]) key.push([x[0], x[1]]);
for (const f of G.FINALS) key.push([f[1], f[2]]);
for (const b of G.CLIMB) for (const q of b) key.push([q[0], q[1]]);
for (const q of G.SCHOOL) key.push([q[2], q[3]]);
for (const q of G.MILLION) key.push([q[1], q[2]]);
for (const q of G.SURVEYS) key.push([q[0], q[1][0][0]]);
const allPrices = {};
for (const x of G.SMALL.concat(G.PRIZES)) allPrices[x[0]] = x[1];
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
const NAMES = ["Carol", "Josh", "Ann", "Grace"];
// Every sound a screen asks for must exist. Count which sounds each show really plays.
const heard = {};
function checkSounds(id, s) {
  const names = (s.sound ? [s.sound] : []).concat((s.sounds || []).map(x => x[1]));
  for (const n of names) { ok(G.SK.SOUND_NAMES.indexOf(n) >= 0, id + " asks for a sound that does not exist: " + n); (heard[id] = heard[id] || new Set()).add(n); }
}
// Plays one game through a Session, the way the apps do. Halfway, the game is saved
// and continued from the saved moves, to check that it comes back exactly the same.
function playOnce(id, opts, seed, smart, count) {
  const n = count || 1, players = NAMES.slice(0, n).map(name => ({ name, rec: G.newRecord() })), rng = G.makeRng(seed);
  const game = G.newGame(id, opts, players.map(p => ({ name: p.name })), seed * 7 + 1);
  let sess = new G.Session(game, players, () => {}), steps = 0, stopAt = Math.floor(rng() * 30);
  while (!sess.screen.done && steps++ < 1500) {
    const s = sess.screen;
    const move = act(s, rng, smart, id);
    const next = move.t !== undefined ? sess.type(move.t) : sess.choose(move.c);
    checkSounds(id, next);
    if (steps === stopAt && !next.done) {
      const saved = JSON.parse(JSON.stringify(game)), text = next.text;
      const again = new G.Session(saved, players, () => {});
      ok(again.screen.text === text, id + " continues exactly from a saved game (" + n + " players, move " + steps + ")");
    }
  }
  const s = sess.screen;
  ok(s.done, id + " finished in time (seed " + seed + ", " + n + " players)");
  for (const p of players) ok(p.rec.history.length === 1 && p.rec.plays[id] === 1 && p.rec.bank >= 0, id + " saved " + p.name + "'s result");
  ok(/Sona Bank/.test(s.text), "end tells the bank");
  if (n > 1) ok(/Final standings: 1, /.test(s.text) && players.every(p => s.text.indexOf(p.name) >= 0), id + " reads standings with every name");
  return players[0].rec;
}
const ids = G.SHOWS.map(s => s.id).concat(G.MINIS.map(m => m.id));
const tally = {};
let seed = 1;
for (const id of ids) {
  tally[id] = { games: 0, won: 0, money: 0, top: 0 };
  for (const level of ["Easy", "Medium", "Hard"]) for (const length of ["Quick", "Standard"]) for (const answers of ["choose", "type"]) for (let k = 0; k < 14; k++) {
    const smart = k % 2 === 0, r = playOnce(id, { level, length, answers }, seed++, smart, 1 + (k % 4));
    const h = r.history[0]; tally[id].games++; if (h.won) tally[id].won++; tally[id].money += h.amount; tally[id].top = Math.max(tally[id].top, h.amount);
  }
}
// Every game, with exactly 1, 2, 3 and 4 players, on every setting: each player plays and gets a result.
const matrix = {};
for (const id of ids) for (const n of [1, 2, 3, 4]) for (const answers of ["choose", "type"]) for (const level of ["Easy", "Hard"]) for (const smart of [true, false]) {
  playOnce(id, { level, length: "Quick", answers }, seed++, smart, n);
  matrix[id] = (matrix[id] || 0) + 1;
}
ok(ids.every(id => matrix[id] === 32), "every game played with 1, 2, 3 and 4 players");
console.log("1 to 4 players: " + ids.length + " games x 4 player counts x 8 settings = " + Object.values(matrix).reduce((a, b) => a + b, 0) + " games, every player checked");
// A smart player always reaches the top in the Million Climb (with lock-ins).
let millions = 0;
for (let k = 0; k < 30; k++) { const r = playOnce("climb", { level: "Medium", length: "Standard", answers: "choose" }, 9000 + k, true); if (r.history[0].amount === 1000000) millions++; }
ok(millions === 30, "a player who knows every answer wins the million every time (" + millions + " of 30)");
// Each show plays its own sounds, and every sound is 24-bit, 48,000 Hz stereo.
for (const show in G.SHOW_SOUNDS) {
  const own = [...new Set(Object.values(G.SHOW_SOUNDS[show]))], got = own.filter(n => heard[show] && heard[show].has(n));
  ok(got.length >= 4, show + " plays at least 4 of its own sounds (" + got.length + ")");
  console.log("sounds".padEnd(8), show.padEnd(10), "plays", got.length, "of its", own.length, "own sounds");
}
for (const m of G.MINIS) ok(heard[m.id] && [...heard[m.id]].some(n => /^price_/.test(n)), m.id + " uses the Price Party sounds");
for (const n of G.SK.SOUND_NAMES) {
  const w = G.SK.wavBytes(G.SK.makeSound(n)), v = new DataView(w.buffer);
  ok(v.getUint16(22, true) === 2 && v.getUint32(24, true) === 48000 && v.getUint16(34, true) === 24, n + " is 24-bit 48 kHz stereo");
}
const r2 = G.fixRecord({ bank: "x", plays: null });
ok(r2.bank === 0 && typeof r2.plays === "object" && Array.isArray(r2.badges), "broken saves are fixed");
ok(G.HELP_TEXT.length > 500, "help text");
for (const id of ids) console.log(id.padEnd(8), "played", tally[id].games, "won", tally[id].won, "top", tally[id].top);
console.log(fails ? "FAILED " + fails : "OK: " + screens + " screens checked in " + Object.values(tally).reduce((a, t) => a + t.games, 0) + " games");
process.exit(fails ? 1 : 0);
