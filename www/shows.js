// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: the game engine for every show and mini game.
// It has no buttons or windows of its own. Each step returns a "screen":
//   { title, text, choices: [{ label, go }], input: { label, go, number }, sound, sounds, done }
// The Linux app (GTK) and the phone, Windows and web app show it, speak the text,
// and call go() when a choice is made or something is typed.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var APP_NAME = "Sona Game Shows", VERSION = "1.3.0";
var HOST = "Sunny";

// ---- small helpers ---------------------------------------------------------------------------
function makeRng(seed) {
  var s = seed >>> 0;
  return function () { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ri(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
function pick(rng, a) { return a[Math.floor(rng() * a.length)]; }
function shuffle(rng, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pickN(rng, a, n) { return shuffle(rng, a).slice(0, n); }
function commas(n) { var s = String(Math.round(Math.abs(n))); return (n < 0 ? "-" : "") + s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function dollars(n) { return (n < 0 ? "minus " : "") + "$" + commas(Math.abs(n)); }
function cents(n) { var c = Math.round(n * 100), d = Math.floor(c / 100), r = c % 100; return "$" + commas(d) + "." + (r < 10 ? "0" : "") + r; }
function wheelText(v) { return v === 100 ? "one dollar" : v + " cents"; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function listAnd(a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
function choice(label, go) { return { label: label, go: go }; }
// Plays sound n first, then the screen's own sounds a moment later.
function soundFirst(s, n) {
  var rest = s.sounds || (s.sound ? [[0, s.sound]] : []);
  s.sounds = [[0, n]].concat(rest.map(function (x) { return [x[0] + 800, x[1]]; }));
  s.sound = null;
  return s;
}
function screen(title, text, choices, extra) {
  var s = { title: title, text: text, choices: choices || [] };
  for (var k in extra || {}) s[k] = extra[k];
  return s;
}
// ---- levels --------------------------------------------------------------------------------------
// The 400 levels of every game are in levels.js. ctx.hard goes smoothly from 1 on the first
// level to 10 on the last, and sets how good the other players are.
function hardness(lv) { return 1 + 9 * (lv - 1) / (LEVELS - 1); }
function bandOf(hard) { return hard < 4 ? 0 : hard < 7.5 ? 1 : 2; }
// How often the other players are right, from 0.50 on the first level to 0.86 on the last.
function skillOf(ctx) { return 0.46 + 0.04 * ctx.hard; }

// ---- questions are not repeated until you have heard the rest --------------------------------------
// Each player's record remembers which questions they have heard, oldest first. A game keeps a copy
// from when it started, so a saved game always comes back the same.
var SHOW_BANKS = { board: ["board", "finals"], crowd: ["crowd"], climb: ["climb"], school: ["school", "million"], bee: ["bee"], twentyone: ["cards"] };
function qid(text) { var h = 2166136261; for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
function heardBefore(show, players) {
  var out = {};
  (SHOW_BANKS[show] || []).forEach(function (b) {
    var ids = [];
    players.forEach(function (p) { (p.rec.seen[b] || []).forEach(function (x) { if (ids.indexOf(x) < 0) ids.push(x); }); });
    out[b] = ids;
  });
  return out;
}
// Shuffles a list so that new questions come first, and then the ones heard longest ago.
function fresh(ctx, bank, list, textOf) {
  var pos = {};
  (ctx.seen && ctx.seen[bank] || []).concat(ctx.used && ctx.used[bank] || []).forEach(function (id, i) { pos[id] = i + 1; });
  return shuffle(ctx.rng, list).map(function (x, i) { return { x: x, i: i, p: pos[qid(textOf(x))] || 0 }; })
    .sort(function (a, b) { return a.p - b.p || a.i - b.i; }).map(function (o) { return o.x; });
}
function heard(ctx, bank, text) {
  var id = qid(text);
  if (ctx.used) (ctx.used[bank] = ctx.used[bank] || []).push(id);
  (ctx.everyone || ctx.players).forEach(function (p) {
    var a = (p.rec.seen[bank] || []).filter(function (x) { return x !== id; });
    a.push(id); p.rec.seen[bank] = a;
  });
}
function firstOf(x) { return x[0]; }
var CHEERS = ["Fantastic!", "That's right!", "You got it!", "Wonderful!", "Correct!", "Brilliant!", "Yes, indeed!"];
var OOPS = ["Oh, so sorry.", "Not quite.", "Oh no, that's not it.", "Close, but no."];

// ---- checking a typed answer ---------------------------------------------------------------
function normal(s) {
  s = String(s || "").toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/^(what|who|where|when) (is|are|was|were) /, "").replace(/^(whats|whos|wheres) /, "").replace(/^(i think|is it|its|it is) /, "");
  s = s.replace(/^(the|a|an|some) /, "").replace(/ (please)$/, "");
  return s.trim();
}
function lev(a, b) {
  if (a === b) return 0;
  var m = a.length, n = b.length, d = [], i, j;
  for (j = 0; j <= n; j++) d[j] = j;
  for (i = 1; i <= m; i++) {
    var prev = d[0]; d[0] = i;
    for (j = 1; j <= n; j++) { var t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return d[n];
}
// Does what was typed match one of the accepted answers? Small spelling slips are forgiven.
function matches(typed, accepted) {
  var t = normal(typed); if (!t) return false;
  for (var i = 0; i < accepted.length; i++) {
    var a = normal(accepted[i]); if (!a) continue;
    if (t === a || t.replace(/s$/, "") === a.replace(/s$/, "")) return true;
    var tol = a.length <= 4 ? 0 : a.length <= 7 ? 1 : 2;
    if (/\d/.test(a)) tol = 0;
    if (lev(t, a) <= tol) return true;
    if (a.length >= 4 && (" " + t + " ").indexOf(" " + a + " ") >= 0) return true;
  }
  return false;
}

// ---- the shows ---------------------------------------------------------------------------------
var SHOWS = [
  { id: "board", title: "Sona Brain Board", about: "Pick a category and a dollar amount, then answer the clue before the other players. Find the hidden Lucky Clues, play the Double Round, and bet on the Last Clue." },
  { id: "crowd", title: "Sona Crowd Favorites", about: "Guess the most popular answers from the Sona crowd. Three strikes and the other team can steal. Win the game to play the Lightning Round for $20,000." },
  { id: "climb", title: "Sona Million Climb", about: "Climb 15 questions up the money ladder to one million dollars. Use your helps: Remove Two, Ask the Crowd and Call a Friend. Walk away any time." },
  { id: "price", title: "Sona Price Party", about: "Bid on prizes, play a pricing mini game, spin the Big Wheel, then bid on a showcase. Get closest to the real price without going over." },
  { id: "bee", title: "Sona Irish Spelling Bee", about: "Spell your way across Ireland, from a village hall in Dingle to the grand final in Dublin. You hear each word but never see it. Ask for the definition or a sentence. The last speller standing wins." },
  { id: "highland", title: "Sona Highland Suitcases", about: "In the Scottish Highlands, three people hope to win a date with you. Each opens a small, a medium and a large suitcase full of secrets. Send people home, open your own suitcase, and see if it's a date." },
  { id: "twentyone", title: "Sona Twenty-One Trivia", about: "Answer questions to win cards. Keep a card or give it to another player. Get 21, or the closest without going over, then build three hands of 21 in the bonus round." },
  { id: "school", title: "Sona Back to School", about: "Answer ten questions from first grade to fifth grade with a classmate by your side. Peek, copy or be saved, then try the million dollar question." }
];
var MINIS = [
  { id: "updown", title: "Up or Down", about: "Grocery items, each with a wrong price. Say whether the real price is higher or lower. Higher levels have more items." },
  { id: "tags", title: "Three Price Tags", about: "Three rounds. Each time, choose the right price tag." },
  { id: "digits", title: "Digit by Digit", about: "Win a car by choosing each digit of its price, one at a time, from a few choices." },
  { id: "target", title: "Shopping Target", about: "Buy groceries until your total lands on target. Go too far over and you lose." },
  { id: "bounce", title: "Bounce Board", about: "Win chips by pricing groceries, then drop them down a board of pegs into slots worth up to $10,000." },
  { id: "hiker", title: "Mountain Hiker", about: "Guess the prices. The further off you are, the more steps the hiker climbs. Do not let him fall off the mountain." },
  { id: "bargain", title: "Bargain Pick", about: "Pairs of groceries. Pick the cheaper one in each pair." },
  { id: "lineup", title: "Line Them Up", about: "Put the prizes in order from cheapest to most expensive to win a car." }
];
var BADGES = [
  ["first", "First Show", "Play any show or mini game."],
  ["boardwin", "Board Champion", "Win Sona Brain Board."],
  ["lucky", "Lucky Guess", "Get a Lucky Clue right."],
  ["crowdwin", "Crowd Pleaser", "Win Sona Crowd Favorites."],
  ["sweep", "Clean Board", "Find every answer on a Crowd Favorites board."],
  ["lightning", "Lightning Fast", "Win the Lightning Round."],
  ["safe", "Safe and Sound", "Reach $1,000 in Sona Million Climb."],
  ["million", "Millionaire", "Win the top prize in Sona Million Climb."],
  ["exact", "Right on the Money", "Bid the exact price in the bidding row."],
  ["car", "New Wheels", "Win a car."],
  ["wheel", "One Dollar Spin", "Spin exactly one dollar on the Big Wheel."],
  ["showcase", "Showcase Star", "Win a showcase."],
  ["topslot", "Top Slot", "Land a chip in the $10,000 slot."],
  ["minis", "Mini Game Master", "Win all eight pricing mini games."],
  ["schoolwin", "Honor Roll", "Answer all ten questions in Sona Back to School."],
  ["schoolmil", "Top of the Class", "Win $1,000,000 in Sona Back to School."],
  ["bee", "Spelling Champion", "Win the Sona Irish Spelling Bee."],
  ["date", "It's a Date", "Hear a yes in Sona Highland Suitcases."],
  ["match", "Perfect Match", "Pick your best match of the three in Sona Highland Suitcases."],
  ["twentyone", "Blackjack Brain", "Win Sona Twenty-One Trivia."],
  ["five21", "Five Twenty-Ones", "Make five hands of 21 in the Twenty-One bonus round."],
  ["surfer", "Channel Surfer", "Play every show."],
  ["level1", "Level Up", "Finish a level of any show or mini game."],
  ["level10", "Ten Levels High", "Finish level 10 of any show or mini game."],
  ["level100", "One Hundred Levels High", "Finish level 100 of any show or mini game."],
  ["level400", "Top Level", "Finish level 400 of any show or mini game."],
  ["bank", "Big Bank", "Have $1,000,000 in your Sona Bank."]
];
function newRecord() { return { bank: 0, plays: {}, best: {}, wins: {}, badges: [], history: [], minisWon: [], levels: {}, seen: {} }; }
function fixRecord(r) {
  r = r && typeof r === "object" ? r : {};
  var d = newRecord();
  for (var k in d) if (!(k in r) || typeof r[k] !== typeof d[k] || Array.isArray(d[k]) !== Array.isArray(r[k])) r[k] = d[k];
  return r;
}
function badgeName(id) { for (var i = 0; i < BADGES.length; i++) if (BADGES[i][0] === id) return BADGES[i][1]; return id; }
function giveBadge(rec, id, got) { if (rec.badges.indexOf(id) < 0) { rec.badges.push(id); got.push(id); } }
function today() { var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
// ---- players ---------------------------------------------------------------------------------------
// ctx.players holds 1 to 4 people: { name, rec }. With one player, the host says "you".
function solo(ctx) { return !ctx.players || ctx.players.length < 2; }
// Saves the end of a show for one player and says what it means: the bank, a best score, new badges.
function finishShow(ctx, id, title, amount, won, earned, player, reallyWon) {
  var me = player || ctx.players[0], r = me.rec, got = [], one = !player;
  var amt = Math.max(0, amount);
  r.plays[id] = (r.plays[id] || 0) + 1;
  if (won) r.wins[id] = (r.wins[id] || 0) + 1;
  var best = amt > (r.best[id] || 0);
  if (best) r.best[id] = amt;
  r.bank += amt;
  r.history.unshift({ date: today(), show: title, amount: amt, won: !!won, players: ctx.players.length });
  if (r.history.length > 100) r.history.length = 100;
  giveBadge(r, "first", got);
  (earned || []).forEach(function (b) { giveBadge(r, b, got); });
  if (SHOWS.every(function (s) { return r.plays[s.id]; })) giveBadge(r, "surfer", got);
  if (MINIS.every(function (m) { return r.minisWon.indexOf(m.id) >= 0; })) giveBadge(r, "minis", got);
  if (r.bank >= 1000000) giveBadge(r, "bank", got);
  var lv = ctx.lv, done = goalMet(id, lv, amt, player ? reallyWon : won, earned, ctx.tally || 0), news = done && lv > levelsDone(r, id);
  if (news) r.levels[id] = lv;
  if (done) { giveBadge(r, "level1", got); [10, 100, 400].forEach(function (n) { if (lv >= n) giveBadge(r, "level" + n, got); }); }
  if (ctx.save) ctx.save();
  var t;
  if (one) {
    t = done ? " You finished level " + lv + "!" + (!news ? "" : lv < LEVELS ? " You go on to level " + (lv + 1) + "." : " That was the last level. You finished them all!") :
      " You did not finish level " + lv + " this time. The goal is to " + goalText(id, lv) + ".";
    t += " You take home " + dollars(amt) + ". Your Sona Bank now has " + dollars(r.bank) + ".";
    if (best && amt > 0 && r.plays[id] > 1) t += " That's your best ever in " + title + "!";
    if (got.length) t += " New badge" + (got.length > 1 ? "s" : "") + ": " + listAnd(got.map(badgeName)) + "!";
  } else {
    t = " " + me.name + " takes home " + dollars(amt) + ", and has " + dollars(r.bank) + " in the Sona Bank.";
    if (done) t += " " + me.name + " finished level " + lv + "!";
    if (best && amt > 0 && r.plays[id] > 1) t += " That's " + me.name + "'s best ever!";
    if (got.length) t += " " + me.name + " earns " + (got.length > 1 ? "the badges " : "the badge ") + listAnd(got.map(badgeName)) + "!";
  }
  return { text: t, badges: got };
}
// The level to offer next, if the first player has finished this one.
function nextLevel(ctx, id) { return ctx.lv < LEVELS && levelsDone(ctx.players[0].rec, id) >= ctx.lv ? ctx.lv + 1 : 0; }
// The end of a show with one player. (Inside a game of turns, it goes to the next player.)
function endScreen(ctx, id, title, amount, won, text, earned, sound) {
  if (ctx.finish) return ctx.finish(amount, won, text, earned, sound);
  var f = finishShow(ctx, id, title, amount, won, earned);
  var sounds = [[0, sound || (won ? "fanfare" : amount > 0 ? "applause" : "lose")]];
  if (f.badges.length) sounds.push([2400, "badge"]);
  return screen(title + ": the end", text + f.text, [], { done: true, sounds: sounds, nextLevel: nextLevel(ctx, id) });
}
// The end of a show with 2 to 4 players: results is a list of { player, amount, won, earned }.
function endMulti(ctx, id, title, results, text, sound) {
  var top = Math.max.apply(null, results.map(function (r) { return r.amount; }));
  var champs = results.filter(function (r) { return r.amount === top && top > 0; }).map(function (r) { return r.player.name; });
  var sorted = results.slice().sort(function (a, b) { return b.amount - a.amount; }), lines = [], badge = false;
  results.forEach(function (r) {
    var f = finishShow(ctx, id, title, r.amount, r.won || champs.indexOf(r.player.name) >= 0, r.earned, r.player, r.won);
    lines.push(f.text.trim()); if (f.badges.length) badge = true;
  });
  var t = text + " Final standings: " + sorted.map(function (r, i) { return (i + 1) + ", " + r.player.name + ", " + dollars(r.amount); }).join("; ") + ". " +
    (champs.length ? listAnd(champs) + (champs.length > 1 ? " tie for first place!" : " takes first place!") : "Nobody won money this time.") + " " + lines.join(" ");
  var sounds = [[0, sound || (champs.length ? "fanfare" : "aww")]];
  if (badge) sounds.push([2400, "badge"]);
  return screen(title + ": the end", t, [], { done: true, sounds: sounds, nextLevel: nextLevel(ctx, id) });
}
// Shows for one person at a time (Million Climb, Back to School, the mini games):
// with more players, each plays a whole game in turn, then the standings are read.
function inTurns(id, title, ctx, play) {
  if (solo(ctx)) return play(ctx);
  var ps = ctx.players, results = [], i = 0;
  function begin() {
    var p = ps[i], sub = {};
    for (var k in ctx) sub[k] = ctx[k];
    sub.players = [p]; sub.rec = p.rec;
    sub.finish = function (amount, won, text, earned, sound) {
      var amt = Math.max(0, amount);
      results.push({ player: p, amount: amt, won: won, earned: earned || [] });
      i++;
      var line = text + " " + p.name + " ends with " + dollars(amt) + ".";
      if (i < ps.length) return screen(title, line + " Now pass the device to " + ps[i].name + ".", [choice(ps[i].name + " is ready", begin)], { sound: sound || (amt ? "applause" : "aww") });
      return endMulti(ctx, id, title, results, line, sound);
    };
    var s = play(sub);
    s.text = p.name + ", it's your turn. " + s.text;
    return s;
  }
  return begin();
}
function startShow(id, ctx) {
  if (!ctx.players || !ctx.players.length) ctx.players = [{ name: "You", rec: ctx.rec || newRecord() }];
  ctx.rec = ctx.players[0].rec;
  ctx.lv = fixLevel(ctx.lv); ctx.hard = hardness(ctx.lv); ctx.band = bandOf(ctx.hard); ctx.plan = levelPlan(id, ctx.lv);
  if (id === "board") return brainBoard(ctx);
  if (id === "crowd") return crowdFavorites(ctx);
  if (id === "price") return priceParty(ctx);
  if (id === "climb") return inTurns(id, "Sona Million Climb", ctx, millionClimb);
  if (id === "school") return inTurns(id, "Sona Back to School", ctx, backToSchool);
  if (id === "bee") return spellingBee(ctx);
  if (id === "highland") return inTurns(id, "Sona Highland Suitcases", ctx, highlandSuitcases);
  if (id === "twentyone") return twentyOne(ctx);
  for (var i = 0; i < MINIS.length; i++) if (MINIS[i].id === id) return inTurns(id, MINIS[i].title, ctx, function (c) { return miniAlone(id, c); });
  throw new Error("No show called " + id);
}
function showTitle(id) { var all = SHOWS.concat(MINIS); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i].title; return id; }
function rivalNames(ctx, n) { return pickN(ctx.rng, RIVALS.filter(function (r) { return !ctx.players.some(function (p) { return p.name.toLowerCase() === r.toLowerCase(); }); }), n); }
// The answer part of a screen: four choices, or a box to type in, depending on the setting.
function answerParts(ctx, choices, correct, accepted, onAnswer, extraChoices) {
  var parts = { choices: [], input: null };
  if (ctx.answers === "type") {
    parts.input = { label: "Type your answer, then press Enter", go: function (t) { return onAnswer(matches(t, accepted), t); } };
  } else {
    choices.forEach(function (c) { parts.choices.push(choice(c, function () { return onAnswer(c === correct, c); })); });
  }
  parts.choices = parts.choices.concat(extraChoices || []);
  return parts;
}

// =================================================================================================
// Sona Brain Board (1 to 4 players; computer players fill in up to three)
// =================================================================================================
function brainBoard(ctx) {
  var rng = ctx.rng, skill = skillOf(ctx), title = "Sona Brain Board", one = solo(ctx);
  var ncat = ctx.length === "Quick" ? 3 : 5;
  // Easy, medium and hard sets are mixed: more easy ones on low levels, more hard ones on high levels.
  var h01 = (ctx.hard - 1) / 9, share = [1 - h01, 0.6, h01], whole = share[0] + share[1] + share[2], want = ncat * 2;
  var nEasy = Math.round(want * share[0] / whole), nHard = Math.round(want * share[2] / whole), names = {}, cats = [];
  function setId(c) { return c[0] + c[2]; }
  [nEasy, want - nEasy - nHard, nHard].forEach(function (n, b) {
    fresh(ctx, "board", BOARD_SETS.filter(function (c) { return c[2] === b; }), setId).forEach(function (c) { if (n > 0 && !names[c[0]]) { names[c[0]] = 1; cats.push(c); n--; } });
  });
  cats = shuffle(rng, cats);
  var finalClue = fresh(ctx, "finals", FINALS, function (f) { return f[1]; })[0];
  cats.forEach(function (c) { heard(ctx, "board", setId(c)); });
  heard(ctx, "finals", finalClue[1]);
  var players = ctx.players.map(function (p) { return { name: p.name, score: 0, human: true, ref: p }; });
  var spare = rivalNames(ctx, 3);
  while (players.length < 3) players.push({ name: spare.shift(), score: 0, human: false });
  var humans = players.filter(function (p) { return p.human; }), comps = players.filter(function (p) { return !p.human; });
  var round = 1, cells = [], control = 0, earned = {};
  humans.forEach(function (h) { earned[h.name] = []; });
  function nm(p) { return one && p.human ? "you" : p.name; }
  function Nm(p) { return cap(nm(p)); }
  function verb(p, v) { return one && p.human ? v : v + "s"; }
  function setRound(r) {
    round = r; cells = [];
    cats.slice((r - 1) * ncat, r * ncat).forEach(function (c) {
      c[1].forEach(function (cl, i) { cells.push({ cat: c[0], clues: c[1], i: i, clue: cl, value: (i + 1) * 200 * r, used: false, lucky: false }); });
    });
    shuffle(rng, cells.filter(function (c) { return c.i >= 1; })).slice(0, r).forEach(function (c) { c.lucky = true; });
  }
  function scores() { return players.map(function (p) { return (one && p.human ? "You have " : p.name + " has ") + dollars(p.score); }).join(", ") + "."; }
  function left() { return cells.filter(function (c) { return !c.used; }); }
  function chance(c) { return Math.max(0.15, skill - c.i * 0.07); }
  function choicesFor(c) { var others = c.clues.filter(function (x) { return x !== c.clue; }).map(function (x) { return x[1]; }); return shuffle(rng, [c.clue[1]].concat(pickN(rng, others, 3))); }
  function wrongFor(c) { return pick(rng, choicesFor(c).filter(function (x) { return x !== c.clue[1]; })); }
  function accepted(c) { return c.clue.slice(1); }
  // The first player who has not tried yet, starting with the player in control.
  function firstHuman(tried) {
    for (var k = 0; k < players.length; k++) { var q = players[(control + k) % players.length]; if (q.human && tried.indexOf(q) < 0) return q; }
    return null;
  }
  function next(prefix) {
    if (!left().length) {
      if (round === 1) {
        setRound(2);
        var low = players.slice().sort(function (a, b) { return a.score - b.score; })[0];
        control = players.indexOf(low);
        return screen(title, prefix + " That's the end of the first round. " + scores() + " Now the Double Round, where every clue is worth twice as much, and there are two Lucky Clues. The categories are: " + listAnd(cats.slice(ncat).map(function (x) { return x[0]; })) + ". " + (one && low.human ? "You have the lowest score, so you pick first." : low.name + " has the lowest score, so " + low.name + " picks first."),
          [choice("Start the Double Round", function () { return boardScreen(""); })], { sound: "levelup" });
      }
      return finalIntro(prefix);
    }
    return boardScreen(prefix);
  }
  function boardScreen(prefix) {
    var p = players[control];
    if (!p.human) {
      var open = left(), c = open.slice().sort(function (a, b) { return a.value - b.value; })[rng() < 0.6 ? 0 : Math.floor(rng() * open.length)];
      return play(c, p.name + " picks " + c.cat + " for " + dollars(c.value) + ". ", prefix);
    }
    var opts = left().map(function (c) { return choice(c.cat + ", " + dollars(c.value), function () { return play(c, (one ? "You pick " : p.name + " picks ") + c.cat + " for " + dollars(c.value) + ". ", ""); }); });
    opts.push(choice("Hear the scores", function () { return boardScreen(scores()); }));
    return screen(title + ", " + (round === 1 ? "first round" : "Double Round"), (prefix ? prefix + " " : "") + (one ? "Your pick. " : p.name + ", your pick. ") + left().length + " clues left. Choose a category and an amount.", opts);
  }
  function play(c, intro, prefix) {
    c.used = true;
    var p = players[control], lead = (prefix ? prefix + " " : "") + intro;
    if (c.lucky) {
      var most = Math.max(p.score, round * 1000);
      if (p.human) {
        var inp = { label: "Type the bet, from 5 to " + most + ", then press Enter", number: true, go: function (t) {
          var bet = parseInt(String(t).replace(/[^0-9]/g, ""), 10);
          if (!(bet >= 5 && bet <= most)) return screen(title + ", Lucky Clue", "Please bet a number from 5 to " + commas(most) + ".", [], { sound: "wrong", input: inp });
          return luckyClue(c, bet, p);
        } };
        return screen(title + ", Lucky Clue", lead + "It's a Lucky Clue! " + (one ? "Only you can answer it, and you choose how much to bet. You have " : "Only " + p.name + " can answer it, and " + p.name + " chooses how much to bet. " + p.name + " has ") + dollars(p.score) + ". The bet can be from $5 to " + dollars(most) + ". The category is " + c.cat + ".", [], { sound: "lucky", input: inp });
      }
      var bet = Math.max(5, Math.min(most, Math.round((p.score > 0 ? p.score * (0.3 + rng() * 0.5) : 500 + rng() * 500) / 100) * 100));
      var ok = rng() < chance(c);
      p.score += ok ? bet : -bet;
      return next(lead + "It's a Lucky Clue! " + p.name + " bets " + dollars(bet) + ". The clue: " + c.clue[0] + " " + p.name + " says " + (ok ? c.clue[1] : wrongFor(c)) + ". " + (ok ? "Correct." : "Wrong. The answer was " + c.clue[1] + ".") + " " + scores());
    }
    // Sometimes a computer player rings in first.
    var first = (ctx.hard - 1) * 0.038;
    if (comps.length && rng() < first) {
      var r = pick(rng, comps);
      if (rng() < chance(c)) {
        r.score += c.value; control = players.indexOf(r);
        return next(lead + "The clue: " + c.clue[0] + " " + r.name + " rings in first: " + c.clue[1] + ". Correct! " + r.name + " earns " + dollars(c.value) + ".");
      }
      r.score -= c.value;
      var h0 = firstHuman([r]);
      return ask(c, lead + "The clue: " + c.clue[0] + " " + r.name + " rings in first and says " + wrongFor(c) + ". Wrong! " + (one ? "Now it's your chance." : "Now it's " + h0.name + "'s chance."), [r], h0);
    }
    return ask(c, lead + "For " + dollars(c.value) + ": " + c.clue[0], [], firstHuman([]));
  }
  function ask(c, text, tried, h) {
    if (!h) return others(c, text, tried);
    function passOn(t, tr) {
      var nh = firstHuman(tr);
      if (nh) return ask(c, t + " Now it's " + nh.name + "'s chance. The clue: " + c.clue[0], tr, nh);
      return others(c, t, tr);
    }
    function answered(ok) {
      if (ok) { h.score += c.value; control = players.indexOf(h); return soundFirst(next(pick(rng, CHEERS) + " " + c.clue[1] + " is right. " + Nm(h) + " " + verb(h, "earn") + " " + dollars(c.value) + ". " + scores()), "right"); }
      h.score -= c.value;
      return soundFirst(passOn(pick(rng, OOPS) + " That costs " + nm(h) + " " + dollars(c.value) + ".", tried.concat([h])), "wrong");
    }
    var parts = answerParts(ctx, choicesFor(c), c.clue[1], accepted(c), answered, [
      choice(one ? "Pass and let the others try" : "Pass", function () { return passOn(one ? "You pass." : h.name + " passes.", tried.concat([h])); }),
      choice("Hear the clue again", function () { return ask(c, c.clue[0], tried, h); })]);
    var how = ctx.answers === "type" ? "type your answer." : "choose your answer.";
    return screen(title + ": " + c.cat + " for " + dollars(c.value), text + " " + (one ? cap(how) : h.name + ", " + how), parts.choices, { input: parts.input, sound: "reveal" });
  }
  function others(c, text, tried) {
    var rest = shuffle(rng, comps.filter(function (p) { return tried.indexOf(p) < 0; }));
    for (var i = 0; i < rest.length; i++) {
      if (rng() < chance(c) * 0.75) {
        rest[i].score += c.value; control = players.indexOf(rest[i]);
        return next(text + " " + rest[i].name + " rings in: " + c.clue[1] + ". Correct! " + scores());
      }
    }
    return next(text + " Nobody else got it. The answer was " + c.clue[1] + ". " + scores());
  }
  function luckyClue(c, bet, h) {
    function done(ok) {
      h.score += ok ? bet : -bet; control = players.indexOf(h);
      if (ok) earned[h.name].push("lucky");
      return soundFirst(next((ok ? pick(rng, CHEERS) + " " + c.clue[1] + " is right! " + Nm(h) + " " + verb(h, "win") + " " + dollars(bet) + "." : pick(rng, OOPS) + " The answer was " + c.clue[1] + ". " + Nm(h) + " " + (one ? "lose " : "loses ") + dollars(bet) + ".") + " " + scores()), ok ? "right" : "wrong");
    }
    var parts = answerParts(ctx, choicesFor(c), c.clue[1], accepted(c), done, [choice("Hear the clue again", function () { return screen(title + ", Lucky Clue", c.clue[0], parts.choices, { input: parts.input }); })]);
    return screen(title + ", Lucky Clue", (one ? "You bet " : h.name + " bets ") + dollars(bet) + ". The clue: " + c.clue[0], parts.choices, { input: parts.input, sound: "think" });
  }
  // ---- the Last Clue: each player with money bets and answers in turn
  function finalIntro(prefix) {
    var cat = finalClue[0], text = prefix + " That's the end of the Double Round. " + scores() + " Now the Last Clue. The category is " + cat + ".";
    var able = humans.filter(function (h) { return h.score > 0; }), out = humans.filter(function (h) { return h.score <= 0; }), res = [];
    if (out.length) text += " " + (one ? "You need more than zero dollars to play the Last Clue, so you will watch this one." : listAnd(out.map(function (h) { return h.name; })) + " cannot play the Last Clue with zero dollars or less.");
    function step(k, lead) {
      if (k >= able.length) return finalReveal(lead, res);
      var h = able[k];
      var inp = { label: "Type the bet, from 0 to " + h.score + ", then press Enter", number: true, go: function (t) {
        var bet = parseInt(String(t).replace(/[^0-9]/g, ""), 10);
        if (!(bet >= 0 && bet <= h.score)) return screen(title + ", Last Clue", "Please bet a number from 0 to " + commas(h.score) + ".", [], { sound: "wrong", input: inp });
        var opts = shuffle(rng, [finalClue[2]].concat(finalClue[3])), acc = [finalClue[2]].concat(finalClue.slice(4));
        var parts = answerParts(ctx, opts, finalClue[2], acc, function (ok) { res.push({ h: h, bet: bet, ok: ok }); return step(k + 1, ""); });
        return screen(title + ", Last Clue", (one ? "You bet " : h.name + " bets ") + dollars(bet) + ". The Last Clue, in " + cat + ": " + finalClue[1] + " Take your time.", parts.choices, { input: parts.input, sound: "think" });
      } };
      return screen(title + ", Last Clue", (lead ? lead + " " : "") + (one ? "" : h.name + ", it's your turn. ") + "Bet any amount from zero to " + dollars(h.score) + ".", [], { sound: "think", input: inp });
    }
    return step(0, text);
  }
  function finalReveal(text, res) {
    var lines = [];
    res.forEach(function (x) {
      x.h.score += x.ok ? x.bet : -x.bet;
      lines.push(one ? "You " + (x.ok ? "got it right, and win " : "missed it, and lose ") + dollars(x.bet) + "." : x.h.name + (x.ok ? " got it right, and wins " : " missed it, and loses ") + dollars(x.bet) + ".");
    });
    var lead = Math.max.apply(null, players.map(function (p) { return p.score; }));
    comps.forEach(function (p) {
      if (p.score <= 0) return;
      var second = Math.max.apply(null, players.filter(function (q) { return q !== p; }).map(function (q) { return q.score; }));
      var w = p.score === lead ? Math.min(p.score, Math.max(0, second * 2 - p.score + 100)) : Math.min(p.score, Math.round(p.score * (0.4 + rng() * 0.6)));
      var right = rng() < skill * 0.8;
      p.score += right ? w : -w;
      lines.push(p.name + " bet " + dollars(w) + " and was " + (right ? "right." : "wrong."));
    });
    var top = Math.max.apply(null, players.map(function (p) { return p.score; }));
    var champs = players.filter(function (p) { return p.score === top && top > 0; });
    var winner = !champs.length ? "Nobody finished above zero." : one && champs.indexOf(humans[0]) >= 0 ? "You are the Brain Board champion!" : listAnd(champs.map(function (p) { return p.name; })) + (champs.length > 1 ? " tie for the win!" : " wins the game!");
    var all = (text ? text + " " : "") + "The answer was " + finalClue[2] + ". " + lines.join(" ") + " Final scores: " + scores() + " " + winner;
    if (one) {
      var h = humans[0], won = champs.indexOf(h) >= 0;
      if (won) earned[h.name].push("boardwin");
      return endScreen(ctx, "board", title, Math.max(0, h.score), won, all, earned[h.name], won ? "fanfare" : "applause");
    }
    return endMulti(ctx, "board", title, humans.map(function (h) {
      var w = champs.indexOf(h) >= 0; if (w) earned[h.name].push("boardwin");
      return { player: h.ref, amount: Math.max(0, h.score), won: w, earned: earned[h.name] };
    }), all, champs.some(function (p) { return p.human; }) ? "fanfare" : "applause");
  }
  setRound(1);
  var cast = one ? "Today you play against " + players[1].name + " and " + players[2].name + "." :
    "Today's players are " + listAnd(players.map(function (p) { return p.name + (p.human ? "" : ", a computer player"); })) + ". The player in control picks the clue and answers first. After a miss or a pass, the next player may try.";
  return screen(title, "Welcome to " + title + "! I'm your host, " + HOST + ". " + cast + " A wrong answer takes the money away, so you may pass. Two Lucky Clues are hidden on the boards. The first round categories are: " + listAnd(cats.slice(0, ncat).map(function (x) { return x[0]; })) + ". " + (one ? "You pick first." : players[0].name + " picks first."),
    [choice("Let's play", function () { return boardScreen(""); })], { sound: "fanfare" });
}

// =================================================================================================
// Sona Crowd Favorites (1 player: you and a teammate against a computer team;
// 2 to 4 players: two teams of people, who take turns answering)
// =================================================================================================
function crowdFavorites(ctx) {
  var rng = ctx.rng, skill = skillOf(ctx), title = "Sona Crowd Favorites", one = solo(ctx);
  var mults = ctx.length === "Quick" ? [1, 1, 2] : [1, 1, 2, 3];
  var qs = fresh(ctx, "crowd", SURVEYS, firstOf), qi = 0, roundNo = 0;
  var partner = rivalNames(ctx, 1)[0], teams;
  if (one) teams = [{ name: "your team", Name: "Your team", humans: [ctx.players[0]], comp: false }, { name: pick(rng, TEAMS), humans: [], comp: true }];
  else teams = [0, 1].map(function (t) { var m = ctx.players.filter(function (p, i) { return i % 2 === t; }); return { name: "Team " + m[0].name, humans: m, comp: false }; });
  teams.forEach(function (T) { T.score = 0; T.turn = 0; T.earned = []; T.Name = T.Name || cap(T.name); });
  function other(T) { return T === teams[0] ? teams[1] : teams[0]; }
  function member(T) { return T.humans[T.turn % T.humans.length]; }
  function prompt(T, what) { return one ? cap(what) : member(T).name + ", " + what; }
  function tally() { return teams.map(function (T) { return T.Name + " has " + T.score + " points."; }).join(" "); }
  function findAnswer(q, typed) { for (var i = 0; i < q[1].length; i++) if (matches(typed, [q[1][i][0]].concat(q[1][i].slice(2)))) return i; return -1; }
  function options(q, revealed) {
    var real = q[1].map(function (a) { return a[0]; }), all = shuffle(rng, real.concat(q[2]));
    return all.filter(function (x) { return !revealed || real.indexOf(x) < 0 || !revealed[real.indexOf(x)]; });
  }
  function rivalGuess(q, revealed) {
    var open = []; for (var i = 0; i < q[1].length; i++) if (!revealed[i]) open.push(i);
    if (!open.length) return -1;
    if (rng() >= skill * (0.55 + 0.45 * open.length / q[1].length)) return -1;
    return rng() < 0.6 ? open[0] : pick(rng, open);
  }
  function boardText(q, revealed) {
    var shown = [], hidden = 0;
    q[1].forEach(function (a, i) { if (revealed[i]) shown.push("number " + (i + 1) + ", " + a[0] + ", " + a[1]); else hidden++; });
    return (shown.length ? "On the board: " + shown.join("; ") + "." : "Nothing is on the board yet.") + (hidden ? " " + hidden + " answer" + (hidden > 1 ? "s are" : " is") + " still hidden." : "");
  }
  function revealAll(q) { return "Here is the whole board: " + q[1].map(function (a, i) { return (i + 1) + ", " + a[0] + ", " + a[1]; }).join("; ") + "."; }
  function withSound(s, snd) { if (snd) s.sound = snd; return s; }
  // A person on team T answers; then cb(index on the board or -1, what was said, who said it).
  function ask(T, titleS, text, q, revealed, cb) {
    var p = member(T);
    function said(t) { T.turn++; return cb(findAnswer(q, t), t, p); }
    var opts = ctx.answers === "type" ? [] : options(q, revealed).map(function (o) { return choice(o, function () { return said(o); }); });
    var inp = ctx.answers === "type" ? { label: "Type your answer, then press Enter", go: said } : null;
    var again = choice("Hear the board and the question", function () { return ask(T, titleS, (revealed ? boardText(q, revealed) + " " : "") + "The question: " + q[0] + " " + prompt(T, "your answer?"), q, revealed, cb); });
    return screen(titleS, text, opts.concat([again]), { input: inp });
  }
  function startRound() {
    if (roundNo >= mults.length) return gameOver();
    var q = qs[qi++], m = mults[roundNo++], revealed = q[1].map(function () { return false; });
    heard(ctx, "crowd", q[0]);
    var intro = "Round " + roundNo + (m > 1 ? ", where points count " + (m === 2 ? "double" : "triple") : "") + ". " + q[1].length + " answers are on the board. We asked the Sona crowd: " + q[0];
    var order = one ? (rng() < 0.1 + 0.042 * ctx.hard ? [teams[1], teams[0]] : [teams[0], teams[1]]) : (roundNo % 2 ? [teams[0], teams[1]] : [teams[1], teams[0]]);
    var res = [];
    function step(k, text) {
      if (k === 2) return resolve(text);
      var T = order[k];
      if (T.comp) {
        var g = rivalGuess(q, revealed);
        res.push({ T: T, i: g, said: g >= 0 ? q[1][g][0] : pick(rng, q[2]) });
        return step(k + 1, text + (k === 0 ? " " + T.Name + " rang in first." : ""));
      }
      var t = (text || "The question: " + q[0]) + " " + prompt(T, "give your best answer" + (one ? "." : " for " + T.Name + "."));
      return ask(T, title + ", round " + roundNo + ", face-off", t, q, null, function (i, said, p) { res.push({ T: T, i: i, said: said, p: p }); return step(k + 1, ""); });
    }
    function resolve(text) {
      var t = text ? text + " " : "", bank = 0;
      res.forEach(function (r) {
        var who = r.T.comp ? r.T.Name : one ? "You" : r.p.name;
        if (r.i >= 0 && !revealed[r.i]) { revealed[r.i] = true; bank += q[1][r.i][1]; t += who + " said " + r.said + ". It's on the board, number " + (r.i + 1) + ", worth " + q[1][r.i][1] + ". "; }
        else if (r.i >= 0) t += who + " said the same answer. ";
        else t += who + " said " + r.said + ". That's not on the board. ";
      });
      var a = res[0], b = res[1], win;
      if (a.i >= 0 && (b.i < 0 || a.i <= b.i)) win = a.T; else if (b.i >= 0) win = b.T; else win = one ? teams[0] : a.T;
      if (win.comp) return rivalPlays(win, q, m, revealed, bank, t + win.Name + " had the higher answer, so they play this round.");
      return guessLoop(win, q, m, revealed, bank, 0, t + win.Name + " plays this round!");
    }
    return withSound(step(0, intro), "reveal");
  }
  function guessLoop(T, q, m, revealed, bank, strikes, text) {
    if (revealed.every(Boolean)) return roundWin(T, q, m, bank, text + " " + T.Name + " found every answer!", true);
    function guess(i, typed) {
      if (i >= 0 && !revealed[i]) {
        revealed[i] = true; bank += q[1][i][1];
        return withSound(guessLoop(T, q, m, revealed, bank, strikes, "Yes! " + cap(q[1][i][0]) + " is number " + (i + 1) + ", worth " + q[1][i][1] + "."), "right");
      }
      if (i >= 0 && ctx.band === 0) return withSound(guessLoop(T, q, m, revealed, bank, strikes, cap(q[1][i][0]) + " is already on the board. Try another answer; no strike this time."), "click");
      strikes++;
      var why = i >= 0 ? cap(typed) + " was already on the board." : "Sorry, " + typed + " is not on the board.";
      if (strikes >= 3) return withSound(steal(other(T), T, q, m, revealed, bank, why + " That's three strikes!"), "buzz");
      return withSound(guessLoop(T, q, m, revealed, bank, strikes, why + " Strike " + strikes + "."), "buzz");
    }
    var info = boardText(q, revealed) + " Strikes: " + strikes + ". Points in the bank: " + bank + ".";
    return ask(T, title + ", " + (one ? "your team's turn" : T.Name + "'s turn"), (text ? text + " " : "") + info + " " + prompt(T, "give an answer."), q, revealed, guess);
  }
  // Team S gets one guess to steal the points that team P built up.
  function steal(S, P, q, m, revealed, bank, text) {
    if (S.comp) {
      var g = rivalGuess(q, revealed);
      if (g >= 0) { revealed[g] = true; return roundWin(S, q, m, bank + q[1][g][1], text + " " + S.Name + " gets one guess to steal. They say " + q[1][g][0] + ". It's on the board! They steal the points."); }
      return roundWin(P, q, m, bank, text + " " + S.Name + " gets one guess to steal. They say " + pick(rng, q[2]) + ". Not on the board! " + P.Name + " keeps the points.");
    }
    return ask(S, title + ", steal!", text + " " + S.Name + " gets one guess to steal " + bank + " points. " + boardText(q, revealed) + " The question was: " + q[0] + " " + prompt(S, "your steal answer?"), q, revealed, function (i, typed, p) {
      var who = one ? "You" : p.name;
      if (i >= 0 && !revealed[i]) { revealed[i] = true; return roundWin(S, q, m, bank + q[1][i][1], who + " said " + typed + ". It's on the board, number " + (i + 1) + "! " + S.Name + " steals the points!", false, "right"); }
      return roundWin(P, q, m, bank, who + " said " + typed + ". " + (i >= 0 ? "That was already on the board." : "Sorry, that's not on the board.") + " " + P.Name + " keeps the points.", false, "buzz");
    });
  }
  function rivalPlays(T, q, m, revealed, bank, text) {
    var strikes = 0, said = [];
    while (strikes < 3 && !revealed.every(Boolean)) {
      var g = rivalGuess(q, revealed);
      if (g >= 0) { revealed[g] = true; bank += q[1][g][1]; said.push(q[1][g][0] + ", yes"); }
      else { strikes++; said.push(pick(rng, q[2]) + ", strike " + strikes); }
    }
    text += " They guess: " + said.join("; ") + ".";
    if (strikes < 3) return roundWin(T, q, m, bank, text + " They found every answer.");
    return withSound(steal(other(T), T, q, m, revealed, bank, text + " Three strikes!"), "buzz");
  }
  function roundWin(T, q, m, bank, text, sweep, sound) {
    var pts = bank * m; T.score += pts;
    if (sweep && T.earned.indexOf("sweep") < 0) T.earned.push("sweep");
    var t = text + " " + T.Name + " wins " + pts + " points" + (m > 1 ? ", " + (m === 2 ? "doubled" : "tripled") : "") + ". " + revealAll(q) + " " + tally();
    return screen(title, t, [choice(roundNo >= mults.length ? "See who won" : "Next round", startRound)], { sound: sound || (T.comp ? "aww" : "cheer") });
  }
  function gameOver() {
    var W = teams[0].score > teams[1].score || (teams[0].score === teams[1].score && rng() < 0.5) ? teams[0] : teams[1], L = other(W);
    if (W.comp) return endScreen(ctx, "crowd", title, Math.round(teams[0].score / 2), false, W.Name + " wins the game, " + W.score + " to " + L.score + ". Thanks for playing! You still win a dollar for every two points.", teams[0].earned);
    W.earned.push("crowdwin"); ctx.tally = W.score;
    var how = W.humans.length > 1 ? listAnd(W.humans.map(function (p) { return p.name; })) + " each answer the same five quick questions, without hearing each other's answers"
      : (one ? "You answer five quick questions, then your teammate " : W.humans[0].name + " answers five quick questions, then teammate ") + partner + " answers the same five without hearing " + (one ? "yours" : "them");
    return screen(title, W.Name + " wins the game with " + W.score + " points! " + L.Name + " had " + L.score + ". Now it's the Lightning Round! " + how + ". Get " + ctx.plan.target + " points together to win $20,000.",
      [choice("Start the Lightning Round", function () { return lightning(W, L); })], { sound: "fanfare" });
  }
  function lightning(W, L) {
    var lq = qs.slice(qi, qi + 5), p1 = W.humans[0], p2 = W.humans[1] || null;
    lq.forEach(function (q) { heard(ctx, "crowd", q[0]); });
    // One person answers the five questions. "avoid" holds the first person's answers, which cannot be said again.
    function series(p, avoid, done) {
      var idxs = [], said = [], total = 0, k = 0, retried = false;
      function ask5() {
        var q = lq[k];
        function answer(typed) {
          var i = findAnswer(q, typed);
          if (avoid && i >= 0 && i === avoid[k] && !retried) { retried = true; var d = ask5(); d.text = "That answer was already given. Try another! " + d.text; d.sound = "buzz"; return d; }
          if (avoid && i === avoid[k]) i = -1;
          retried = false; idxs.push(i);
          var pts = i >= 0 ? q[1][i][1] : 0; total += pts; said.push(typed + ", " + pts); k++;
          if (k < 5) return withSound(ask5(), pts ? "reveal" : "buzz");
          return done(idxs, said, total);
        }
        var opts = ctx.answers === "type" ? [] : shuffle(rng, q[1].slice(0, 4).map(function (a) { return a[0]; }).concat(q[2].slice(0, 2))).map(function (o) { return choice(o, function () { return answer(o); }); });
        return screen(title + ", Lightning Round", (one ? "Question " : p.name + ", question ") + (k + 1) + " of 5: " + q[0], opts, { input: ctx.answers === "type" ? { label: "Type your answer, then press Enter", go: answer } : null });
      }
      return ask5();
    }
    function lightEnd(said1, t1, part2, t2) {
      var sum = t1 + t2, win = sum >= ctx.plan.target, prize = win ? 20000 : sum * 5;
      if (win) W.earned.push("lightning");
      var text = (one ? "Your answers: " : p1.name + "'s answers: ") + said1.join("; ") + ". That's " + t1 + " points. " + part2 + " Together, " + sum + " points! " +
        (win ? (one ? "You did it! You win the $20,000 Lightning prize!" : "They did it! " + W.Name + " wins the $20,000 Lightning prize!")
          : (one ? "So close! You needed " + ctx.plan.target + ". You still win $5 for every point, " : "So close! " + ctx.plan.target + " points were needed. " + W.Name + " still wins $5 for every point, ") + dollars(prize) + ".");
      text += " Points from the game count as dollars too.";
      if (one) return endScreen(ctx, "crowd", title, W.score + prize, true, text, W.earned, win ? "fanfare" : "applause");
      var results = W.humans.map(function (p) { return { player: p, amount: W.score + prize, won: true, earned: W.earned }; })
        .concat(L.humans.map(function (p) { return { player: p, amount: Math.round(L.score / 2), won: false, earned: L.earned }; }));
      return endMulti(ctx, "crowd", title, results, text + " " + L.Name + " gets a dollar for every two points.", win ? "fanfare" : "applause");
    }
    return series(p1, null, function (idx1, said1, t1) {
      if (p2) {
        var s = series(p2, idx1, function (idx2, said2, t2) { return lightEnd(said1, t1, p2.name + "'s answers: " + said2.join("; ") + ". That's " + t2 + ".", t2); });
        s.text = p1.name + " is done. Now pass the device to " + p2.name + ". " + s.text; return s;
      }
      var lines = [], ptotal = 0;
      lq.forEach(function (q, n) {
        var k = -1;
        if (rng() < skill) { var open = q[1].map(function (_, j) { return j; }).filter(function (j) { return j !== idx1[n]; }); k = rng() < 0.55 ? open[0] : pick(rng, open); }
        var pts = k >= 0 ? q[1][k][1] : 0; ptotal += pts;
        lines.push(k >= 0 ? q[1][k][0] + ", " + pts : pick(rng, q[2]) + ", 0");
      });
      return lightEnd(said1, t1, partner + "'s answers: " + lines.join("; ") + ". That's " + ptotal + ".", ptotal);
    });
  }
  var who = one ? "Today your team plays against " + teams[1].name + "." :
    "Today it's " + teams[0].Name + ", with " + listAnd(teams[0].humans.map(function (p) { return p.name; })) + ", against " + teams[1].Name + ", with " + listAnd(teams[1].humans.map(function (p) { return p.name; })) + ". Players on a team take turns answering.";
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". " + who + " We asked the Sona crowd some questions, and you guess their most popular answers. The top answers are worth the most points. These answers were made up for the game; they are not from a real survey. " + mults.length + " rounds; the last ones count extra. Ready?",
    [choice("Let's play", startRound)], { sound: "fanfare" });
}

// =================================================================================================
// Sona Million Climb
// =================================================================================================
var LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
function millionClimb(ctx) {
  var rng = ctx.rng, title = "Sona Million Climb", level = 0, helps = { remove: ctx.plan.helps.indexOf("remove") >= 0, crowd: ctx.plan.helps.indexOf("crowd") >= 0, call: ctx.plan.helps.indexOf("call") >= 0 }, earned = [];
  // Which group of questions each step of three uses: from gentle to very tough.
  var steps = [[0, 0, 1, 1, 2], [0, 1, 1, 2, 3], [0, 1, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4]][ctx.plan.mix];
  var bands = CLIMB.map(function (b) { return fresh(ctx, "climb", b, firstOf); });
  var tune = 0.1 - 0.02 * ctx.hard;
  function safe() { return level >= 10 ? 32000 : level >= 5 ? 1000 : 0; }
  function won() { return level ? LADDER[level - 1] : 0; }
  function question(q, removed, text) {
    var band = Math.floor(level / 3), opts = q.opts.filter(function (o) { return removed.indexOf(o) < 0; });
    var cs = opts.map(function (o) { return choice(o, function () { return level >= 5 ? confirm(q, removed, o) : answer(q, o); }); });
    if (helps.remove) cs.push(choice("Help: Remove Two wrong answers", function () {
      helps.remove = false; var wrong = shuffle(rng, q.opts.filter(function (o) { return o !== q.right && removed.indexOf(o) < 0; })).slice(0, 2);
      return question(q, removed.concat(wrong), "Two wrong answers are gone. You have " + listAnd(q.opts.filter(function (o) { return removed.indexOf(o) < 0 && wrong.indexOf(o) < 0; })) + " left.");
    }));
    if (helps.crowd) cs.push(choice("Help: Ask the Crowd", function () {
      helps.crowd = false;
      var acc = [0.8, 0.68, 0.55, 0.45, 0.36][band] + tune, left = q.opts.filter(function (o) { return removed.indexOf(o) < 0; });
      var rightPct = Math.round(Math.max(20, Math.min(92, (acc + (rng() - 0.5) * 0.2) * 100)));
      var w = left.filter(function (o) { return o !== q.right; }).map(function () { return 0.2 + rng(); }), sum = w.reduce(function (a, b) { return a + b; }, 0), rest = 100 - rightPct, k = 0, used = 0;
      var parts = left.map(function (o) {
        if (o === q.right) return o + ", " + rightPct + " percent";
        k++; var v = k === w.length ? rest - used : Math.round(rest * w[k - 1] / sum); used += v; return o + ", " + v + " percent";
      });
      if (rightPct < 40 && w.length) { /* a hard question: the crowd may be wrong, and that is fine */ }
      return question(q, removed, "The crowd voted: " + parts.join("; ") + ".");
    }));
    if (helps.call) cs.push(choice("Help: Call a Friend", function () {
      helps.call = false; var friend = pick(rng, RIVALS), ok = rng() < [0.92, 0.82, 0.66, 0.52, 0.4][band] + tune;
      var left = q.opts.filter(function (o) { return removed.indexOf(o) < 0; }), guess = ok ? q.right : pick(rng, left.filter(function (o) { return o !== q.right; }));
      var sure = ok ? pick(rng, ["I'm sure it's", "I'm pretty sure it's", "I think it's"]) : pick(rng, ["I think it's", "Maybe it's", "I'm not sure, but I'd guess"]);
      return question(q, removed, "You call your friend " + friend + ". " + friend + " says: " + sure + " " + guess + ".");
    }));
    cs.push(choice("Walk away with " + dollars(won()), function () { return endScreen(ctx, "climb", title, won(), false, "You walk away with " + dollars(won()) + ". The right answer was " + q.right + ".", earned, won() ? "applause" : "lose"); }));
    cs.push(choice("Hear the question again", function () { return question(q, removed, ""); }));
    var lead = text ? text + " " : "Question " + (level + 1) + " of 15, for " + dollars(LADDER[level]) + ". " + q.q + " ";
    if (!text) lead += "Your choices: " + opts.map(function (o, i) { return (i + 1) + ", " + o; }).join("; ") + ".";
    else lead += "The question: " + q.q;
    return screen(title + ": question " + (level + 1) + " for " + dollars(LADDER[level]), lead, cs, { sound: text ? null : (level >= 10 ? "think" : "reveal") });
  }
  function confirm(q, removed, o) {
    return screen(title, "You chose " + o + ". Lock it in?", [choice("Yes, lock it in", function () { return answer(q, o); }), choice("No, let me think", function () { return question(q, removed, "Take your time."); })], { sound: "drum" });
  }
  function answer(q, o) {
    if (o !== q.right) return endScreen(ctx, "climb", title, safe(), false, pick(rng, OOPS) + " The right answer was " + q.right + ". " + (safe() ? "You still leave with your safe amount, " + dollars(safe()) + "." : "You leave with nothing this time, but what a climb!"), earned, safe() ? "applause" : "lose");
    level++;
    if (level >= 5) { if (earned.indexOf("safe") < 0) earned.push("safe"); }
    if (level >= 15) { earned.push("million"); return endScreen(ctx, "climb", title, 1000000, true, q.right + " is right! You did it! You climbed all the way to ONE MILLION DOLLARS!", earned, "fanfare"); }
    var note = level === 5 ? " You reached $1,000, your first safe spot. You can't leave with less now." : level === 10 ? " You reached $32,000, your second safe spot!" : "";
    return nextQ(pick(rng, CHEERS) + " " + q.right + " is right! You have " + dollars(won()) + "." + note);
  }
  function nextQ(prefix) {
    var raw = bands[steps[Math.floor(level / 3)]].shift();
    heard(ctx, "climb", raw[0]);
    var q = { q: raw[0], right: raw[1], opts: shuffle(rng, raw.slice(1)) };
    var s = question(q, [], "");
    s.text = prefix + " " + s.text;
    s.sounds = [[0, "right"], [900, level >= 10 ? "think" : "reveal"]];
    return s;
  }
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". Fifteen questions stand between you and one million dollars. Reach $1,000 and $32,000 and that money is safe. You can walk away at any time. Ready to climb?",
    [choice("Start climbing", function () { var s = nextQ(""); s.sounds = [[0, "reveal"]]; return s; })], { sound: "fanfare" });
}

// =================================================================================================
// Sona Price Party and the Pricing Mini Games
// =================================================================================================
function carPrice(rng, c) { return c[1] + ri(rng, -450, 450); }
function bidFrom(t) { var n = parseInt(String(t).replace(/[$,\s]/g, "").replace(/\.\d*$/, ""), 10); return n > 0 ? n : NaN; }
function centsFrom(t) { var n = parseFloat(String(t).replace(/[$,\s]/g, "")); return n >= 0 ? Math.round(n * 100) / 100 : NaN; }
// Plays one mini game. done(won, amount, text, earned) gives the next screen.
function miniGame(id, ctx, done) {
  var rng = ctx.rng, L = levelPlan(id, ctx.lv), info = MINIS.filter(function (m) { return m.id === id; })[0], title = info.title;
  var prizeItem = pick(rng, PRIZES), trip = pick(rng, TRIPS), car = pick(rng, CARS), carP = carPrice(rng, car);
  function lose(text) { return done(false, 0, text, []); }
  if (id === "updown") {
    var n4 = L.items, items = pickN(rng, SMALL, n4), i = 0, right = 0, need = n4 - L.misses;
    var shown = items.map(function (it) { var gap = L.gap / 100 * (0.65 + 0.35 * rng()); return Math.max(0.19, Math.round(it[1] * (rng() < 0.5 ? 1 - gap : 1 + gap) * 100) / 100); });
    var step = function (text) {
      var it = items[i], up = function (sayUp) {
        var ok = sayUp === (it[1] > shown[i]); if (ok) right++;
        var t = (ok ? "Right! " : "No. ") + "The real price of " + it[0] + " is " + cents(it[1]) + ". ";
        i++;
        if (i < n4) { var s = step(t); s.sound = ok ? "right" : "wrong"; return s; }
        return right >= need ? done(true, prizeItem[1], t + "You got " + right + " of " + n4 + "! You win " + prizeItem[0] + ", worth " + dollars(prizeItem[1]) + "!", []) : lose(t + "You got " + right + " of " + n4 + ", and you needed " + need + ".");
      };
      return screen(title, (text || "") + "Item " + (i + 1) + " of " + n4 + ": " + it[0] + ". The tag says " + cents(shown[i]) + ". Is the real price higher or lower?",
        [choice("Higher", function () { return up(true); }), choice("Lower", function () { return up(false); })]);
    };
    return step("Play " + title + " for " + prizeItem[0] + "! Get " + need + " of " + n4 + " right. ");
  }
  if (id === "tags") {
    var things = pickN(rng, PRIZES.filter(function (p) { return p !== prizeItem; }), L.rounds), k = 0, good = 0, needT = L.rounds - L.misses;
    var round = function (text) {
      var it = things[k], a = it[1], g = L.gap / 100, fake = shuffle(rng, [1 - g, 1 - g * 0.55, 1 + g * 0.6, 1 + g]).slice(0, L.tags - 1).map(function (f) { return Math.round(a * f / 5) * 5; });
      var tags = shuffle(rng, [a].concat(fake));
      return screen(title, (text || "") + "Round " + (k + 1) + " of " + L.rounds + ": " + it[0] + ". Which is the right price tag?", tags.map(function (t) {
        return choice(dollars(t), function () {
          var ok = t === a; if (ok) good++; k++;
          var msg = (ok ? "Yes! " : "Sorry. ") + "The real price is " + dollars(a) + ". ";
          if (k < L.rounds) { var s = round(msg); s.sound = ok ? "right" : "wrong"; return s; }
          return good >= needT ? done(true, prizeItem[1], msg + "You got " + good + " right! You win " + prizeItem[0] + "!", []) : lose(msg + "You got " + good + " right, and needed " + needT + ".");
        });
      }));
    };
    return round("Play " + title + " for " + prizeItem[0] + ", worth " + dollars(prizeItem[1]) + "! Get " + needT + " of " + L.rounds + " right. ");
  }
  if (id === "digits") {
    var ds = String(carP).split(""), pos = L.shown, misses = 0, allowed = L.misses, hints = L.hints;
    var shownD = function () { return "$" + ds.map(function (d, j) { return j < pos ? d : "blank"; }).join(" "); };
    var dstep = function (text) {
      var r = ds[pos], others = "0123456789".split("").filter(function (d) { return d !== r; }), far = others.filter(function (d) { return Math.abs(d - r) >= L.far; });
      var pair = shuffle(rng, [r].concat(pickN(rng, far.length >= L.many - 1 ? far : others, L.many - 1)));
      return digitScreen(text, r, pair, false);
    };
    var digitScreen = function (text, r, pair, told) {
      return screen(title, (text || "") + "The price so far: " + shownD() + ". Which is digit number " + (pos + 1) + "?", pair.map(function (d) {
        return choice(d, function () {
          var ok = d === r; if (!ok) misses++; pos++;
          var msg = (ok ? "Yes, " : "No, it's ") + r + ". ";
          if (misses > allowed) return lose(msg + "That's too many misses. The car cost " + dollars(carP) + ".");
          if (pos >= ds.length) return done(true, carP, msg + "That's the whole price, " + dollars(carP) + "! You win " + car[0] + "!", ["car"]);
          var s = dstep(msg); s.sound = ok ? "right" : "wrong"; return s;
        });
      }).concat(hints && !told ? [choice("Ask " + HOST + " for a hint, " + hints + " left", function () { hints--; return digitScreen(HOST + " says: the digit is " + (r >= 5 ? "5 or more" : "4 or less") + ". ", r, pair, true); })] : []));
    };
    return dstep("Play " + title + " for " + car[0] + "! The price starts " + ds.slice(0, L.shown).join(" ") + ". " + (allowed ? "You may miss " + allowed + " time" + (allowed > 1 ? "s" : "") + "." : "You can't miss even once.") + " ");
  }
  if (id === "target") {
    var shelf, total = 0, lo = L.at, hi = L.at + L.width;
    // Can some shopping list land on target? Keep filling the shelf until one can.
    var possible = function (k, sum) { if (sum > hi) return false; if (sum >= lo) return true; if (k >= shelf.length) return false; for (var c = 0; c <= 3; c++) if (possible(k + 1, Math.round((sum + shelf[k][1] * c) * 100) / 100)) return true; return false; };
    do { shelf = pickN(rng, SMALL.filter(function (s) { return s[1] >= 1.5 && s[1] <= 7; }), L.shelf); } while (!possible(0, 0));
    var shop = function (text) {
      var left = shelf.filter(function (s) { return !s.bought; });
      if (!left.length) return lose((text || "") + "The shelf is empty and your total is only " + cents(total) + ".");
      return screen(title, (text || "") + "Your total is " + cents(total) + ". Choose an item to buy.", left.map(function (it) {
        return choice(cap(it[0]), function () {
          return screen(title, "How many of " + it[0] + "?", [1, 2, 3].map(function (n) {
            return choice(String(n), function () {
              it.bought = true; total = Math.round((total + it[1] * n) * 100) / 100;
              var msg = n + " of " + it[0] + " at " + cents(it[1]) + " each comes to " + cents(it[1] * n) + ". ";
              if (total > hi) return lose(msg + "Your total is " + cents(total) + ". That's over " + cents(hi) + "!");
              if (total >= lo) return done(true, trip[1], msg + "Your total is " + cents(total) + ". Right on target! You win " + trip[0] + "!", []);
              var s = shop(msg); s.sound = "cash"; return s;
            });
          }));
        });
      }));
    };
    shelf = shelf.map(function (s) { return [s[0], s[1]]; });
    return shop("Play " + title + " for " + trip[0] + "! Buy groceries, one kind at a time, until your total is between " + cents(lo) + " and " + cents(hi) + ". You learn each price after you buy. ");
  }
  if (id === "bounce") {
    var SLOTS = [100, 500, 1000, 0, 10000, 0, 1000, 500, 100], chips = 1, q = 0, gro = pickN(rng, SMALL, L.ask), cash = 0, dropped = 0, topHit = false;
    var price = function (text) {
      if (q >= L.ask) return dropScreen(text + "You have " + chips + " chip" + (chips > 1 ? "s" : "") + " to drop! ");
      var it = gro[q], fake = Math.max(0.19, Math.round(it[1] * (rng() < 0.5 ? 1 - L.gap / 100 : 1 + L.gap / 100) * 100) / 100), two = shuffle(rng, [it[1], fake]);
      return screen(title, (text || "") + "Earn a chip: which is the price of " + it[0] + "?", two.map(function (p) {
        return choice(cents(p), function () { var ok = p === it[1]; if (ok) chips++; q++; var s = price((ok ? "Right! You earn a chip. " : "No, it's " + cents(it[1]) + ". ")); s.sound = ok ? "right" : "wrong"; return s; });
      }));
    };
    var dropScreen = function (text) {
      return screen(title, (text || "") + "The slots at the bottom, from left to right, are worth: " + SLOTS.map(dollars).join(", ") + ". Choose where to drop chip " + (dropped + 1) + " of " + chips + ".",
        SLOTS.map(function (_, s) { return choice("Drop above slot " + (s + 1), function () { return drop(s); }); }));
    };
    var drop = function (start) {
      var p = start, path = [], sounds = [];
      for (var row = 0; row < 10; row++) {
        var r = rng(), mv = r < 0.37 ? -1 : r < 0.63 ? 0 : 1;
        if (p + mv < 0 || p + mv > 8) mv = -mv;
        p += mv; path.push(mv < 0 ? "left" : mv > 0 ? "right" : "straight down"); sounds.push([row * 160, "plink"]);
      }
      var v = SLOTS[p]; cash += v; dropped++; if (v === 10000) topHit = true;
      sounds.push([1700, v ? (v === 10000 ? "fanfare" : "cash") : "aww"]);
      var t = "The chip bounces " + path.join(", ") + ", and lands in slot " + (p + 1) + ": " + (v ? dollars(v) + "!" : "zero.") + " Your total is " + dollars(cash) + ". ";
      if (dropped >= chips) return done(ctx.inShow ? cash > 0 : cash >= L.least, cash, t + "That was your last chip. You win " + dollars(cash) + "!", topHit ? ["topslot"] : []);
      var s = dropScreen(t); s.sounds = sounds; return s;
    };
    return price("Play " + title + "! You start with one chip. Price " + L.ask + " groceries to earn up to " + L.ask + " more. ");
  }
  if (id === "hiker") {
    var hItems = pickN(rng, SMALL, L.items), h = 0, steps = 0, cliff = L.cliff, per = L.each === 100 ? "dollar" : L.each + " cents";
    var hstep = function (text) {
      var it = hItems[h];
      return screen(title, (text || "") + "The hiker is on step " + steps + " of " + cliff + ". Item " + (h + 1) + " of " + L.items + ": " + it[0] + ". What does it cost?", [],
        { input: { label: "Type the price in dollars and cents, like 3.49, then press Enter", number: true, go: function (t) {
          var g = centsFrom(t);
          if (isNaN(g)) return screen(title, "Please type a price, like 3.49.", [], { sound: "wrong", input: this });
          var off = Math.abs(g - it[1]), n = Math.round(off * 100 / L.each); steps += n; h++;
          var msg = "The real price is " + cents(it[1]) + ". You were off by " + cents(off) + ", so the hiker climbs " + n + " step" + (n === 1 ? "" : "s") + ". ";
          var snd = []; for (var j = 0; j < Math.min(n, 12); j++) snd.push([j * 110, "step"]);
          if (steps > cliff) { var l = lose(msg + "Oh no! At step " + steps + ", the hiker slips off the edge of the mountain!"); l.sounds = (l.sounds || []).concat([[0, "fall"]]); return l; }
          if (h >= L.items) return done(true, trip[1], msg + "The hiker is safe at step " + steps + "! You win " + trip[0] + "!", []);
          var s = hstep(msg); s.sounds = snd; return s;
        } } });
    };
    return hstep("Play " + title + " for " + trip[0] + "! The mountain has " + cliff + " steps. For every " + per + " you are off, the hiker climbs one step. If he goes past step " + cliff + ", he falls. ");
  }
  if (id === "bargain") {
    // The two prices in a pair get closer together on higher levels.
    var nb = L.pairs, pool = shuffle(rng, SMALL), pairs = [], least = L.apart, most = L.apart + 2.5;
    while (pairs.length < nb) {
      var one = pool.shift(), two2 = pool.filter(function (x) { var d = Math.abs(x[1] - one[1]); return d >= least && d <= most; })[0];
      if (two2) { pool.splice(pool.indexOf(two2), 1); pairs.push([one, two2]); }
      if (pool.length < 2) pool = shuffle(rng, SMALL.filter(function (x) { return !pairs.some(function (p) { return p.indexOf(x) >= 0; }); }));
    }
    var b = 0, bgood = 0, bneed = nb - L.misses;
    var bstep = function (text) {
      var pr = pairs[b];
      return screen(title, (text || "") + "Pair " + (b + 1) + " of " + nb + ". Which is cheaper: " + pr[0][0] + ", or " + pr[1][0] + "?", pr.map(function (it) {
        return choice(cap(it[0]), function () {
          var cheap = pr[0][1] < pr[1][1] ? pr[0] : pr[1], ok = it === cheap; if (ok) bgood++; b++;
          var msg = (ok ? "Yes! " : "No. ") + cap(pr[0][0]) + " is " + cents(pr[0][1]) + " and " + pr[1][0] + " is " + cents(pr[1][1]) + ". ";
          if (b < nb) { var s = bstep(msg); s.sound = ok ? "right" : "wrong"; return s; }
          return bgood >= bneed ? done(true, prizeItem[1], msg + "You got " + bgood + " of " + nb + "! You win " + prizeItem[0] + "!", []) : lose(msg + "You got " + bgood + " of " + nb + ", and needed " + bneed + ".");
        });
      }));
    };
    return bstep("Play " + title + " for " + prizeItem[0] + "! Get " + bneed + " of " + nb + " right. ");
  }
  if (id === "lineup") {
    // three: the prizes in the right order.
    var np = L.prizes, apart = 1 + L.apart / 100, three;
    do { three = pickN(rng, PRIZES, np); three.sort(function (x, y) { return x[1] - y[1]; }); } while (three.some(function (x, j) { return j > 0 && x[1] < three[j - 1][1] * apart; }));
    var tries = L.tries, tryNo = 0;
    var order = function (chosen, text) {
      var rest = shuffle(rng, three.filter(function (x) { return chosen.indexOf(x) < 0; }));
      if (rest.length === 1) {
        chosen = chosen.concat(rest); tryNo++;
        var inPlace = chosen.filter(function (x, j) { return x === three[j]; }).length;
        if (inPlace === np) return done(true, carP, "Cheapest to most expensive: " + three.map(function (x) { return x[0] + ", " + dollars(x[1]); }).join("; ") + ". Perfect! You win " + car[0] + ", worth " + dollars(carP) + "!", ["car"]);
        if (tryNo >= tries) return lose(inPlace + " of " + np + " in the right place. The right order was: " + three.map(function (x) { return x[0] + ", " + dollars(x[1]); }).join("; ") + ".");
        var s = order([], inPlace + " of " + np + " are in the right place. Try again. "); s.sound = "wrong"; return s;
      }
      var which = chosen.length === 0 ? "cheapest" : "next cheapest";
      return screen(title, (text || "") + "Which is the " + which + "?", rest.map(function (x) { return choice(cap(x[0]), function () { return order(chosen.concat([x]), ""); }); }));
    };
    return order([], "Play " + title + " for " + car[0] + "! Put these " + np + " prizes in order, cheapest first: " + listAnd(shuffle(rng, three).map(function (x) { return x[0]; })) + ". You have " + tries + " tr" + (tries > 1 ? "ies" : "y") + ". ");
  }
  throw new Error("No mini game called " + id);
}
function miniAlone(id, ctx) {
  var info = MINIS.filter(function (m) { return m.id === id; })[0];
  return screen(info.title, info.title + ". " + info.about, [choice("Start", function () {
    return miniGame(id, ctx, function (won, amount, text, earned) {
      if (won && ctx.rec.minisWon.indexOf(id) < 0) ctx.rec.minisWon.push(id);
      return endScreen(ctx, id, info.title, amount, won, text, earned);
    });
  })], { sound: "fanfare" });
}

// 1 to 4 players. Computer players fill the bidding row up to four, and the Big Wheel up to three.
// With one player there are one or two pricing games; with more, every player gets one turn on stage.
function priceParty(ctx) {
  var rng = ctx.rng, skill = skillOf(ctx), title = "Sona Price Party", one = solo(ctx);
  var hs = ctx.players.map(function (p) { return { p: p, name: p.name, human: true, win: 0, prizes: [], earned: [], played: 0, misses: 0, showcase: false }; });
  var compNames = rivalNames(ctx, 4);
  var need = one ? (ctx.length === "Quick" ? 1 : 2) : hs.length, staged = 0;
  var items = shuffle(rng, PRIZES), ii = 0, played = [];
  function nm(h) { return one ? "you" : h.name; }
  function Nm(h) { return cap(nm(h)); }
  function rivalBid(price, taken) {
    var spread = 0.5 - 0.035 * (ctx.hard - 1), b = Math.max(1, Math.round(price * (1 - spread + rng() * spread * 2) / 10) * 10);
    while (taken.indexOf(b) >= 0) b++;
    return b;
  }
  function bidding(text) {
    if (ii >= items.length) items = items.concat(shuffle(rng, PRIZES));
    var item = items[ii++], price = item[1], row = hs.filter(function (h) { return one || !h.played; });
    var bidders = row.slice();
    compNames.slice(0, 4 - row.length).forEach(function (n) { bidders.push({ name: n, human: false }); });
    var order = shuffle(rng, bidders), bids = [], pre = (text ? text + " " : "") + "Here's the next prize up for bids: " + item[0] + "!";
    function bidsText() { return bids.map(function (b) { return (b[0].human && one ? "you" : b[0].name) + ", " + dollars(b[1]); }).join("; "); }
    function go(k, said) {
      if (k >= order.length) return result(said);
      var b = order[k];
      if (!b.human) {
        var v;
        if (k === order.length - 1 && bids.length && rng() < skill * 0.5) { v = Math.max.apply(null, bids.map(function (x) { return x[1]; })) + 1; while (bids.some(function (x) { return x[1] === v; })) v++; }
        else v = rivalBid(price, bids.map(function (x) { return x[1]; }));
        bids.push([b, v]); said.push(b.name + " bids " + dollars(v));
        return go(k + 1, said);
      }
      var lead = (pre ? pre + " " : "") + (said.length ? said.join(", ") + ". " : "") + (one ? (bids.length ? "" : "You bid first. ") + "What's your bid, in whole dollars?" : b.name + ", what's your bid, in whole dollars?");
      pre = "";
      var inp = { label: "Type " + (one ? "your" : b.name + "'s") + " bid in whole dollars, then press Enter", number: true, go: function (t) {
        var v = bidFrom(t);
        if (isNaN(v)) return screen(title, "Please type a bid in whole dollars, like 450.", [hear], { sound: "wrong", input: inp });
        if (bids.some(function (x) { return x[1] === v; })) return screen(title, "Someone already bid " + dollars(v) + ". Please bid a different amount.", [hear], { sound: "wrong", input: inp });
        bids.push([b, v]);
        return go(k + 1, []);
      } };
      var hear = choice("Hear the bids again", function () { return screen(title, "The prize: " + item[0] + ". Bids so far: " + (bids.length ? bidsText() : "none") + ".", [hear], { input: inp }); });
      return screen(title + ", bidding row", lead, [hear], { sound: "bid", input: inp });
    }
    function result(said) {
      var under = bids.filter(function (b) { return b[1] <= price; });
      var t = (said.length ? said.join(", ") + ". " : "") + "The real price is " + dollars(price) + ". ";
      if (!under.length) {
        ii--;
        return screen(title, t + "Everyone bid too much! Let's bid again on the same prize, and this time go lower than " + dollars(Math.min.apply(null, bids.map(function (b) { return b[1]; }))) + ".", [choice("Bid again", function () { return bidding(""); })], { sound: "aww" });
      }
      var best = under.sort(function (a, b) { return b[1] - a[1]; })[0], w = best[0];
      if (w.human) {
        var bonus = best[1] === price ? 500 : 0;
        w.win += price + bonus; w.prizes.push(item[0]);
        if (bonus) w.earned.push("exact");
        row.forEach(function (h) { h.misses = 0; });
        return screen(title, t + Nm(w) + (one ? " win " : " wins ") + item[0] + "!" + (bonus ? " And " + nm(w) + " bid the exact price, so here's a $500 bonus!" : "") + (one ? " Come on up to play a pricing game!" : " Come on up, " + w.name + ", and play a pricing game!"),
          [choice("Play the pricing game", function () { return playMini(w); })], { sounds: [[0, "cheer"], [600, "cash"]] });
      }
      row.forEach(function (h) { h.misses++; });
      var lucky = row.filter(function (h) { return h.misses >= 3; })[0];
      if (lucky) {
        lucky.misses = 0;
        return screen(title, t + w.name + " wins that one. But " + (one ? "you have" : lucky.name + " has") + " been such a good sport that the crowd wants " + nm(lucky) + " up here anyway! Come on up and play a pricing game!", [choice("Play the pricing game", function () { return playMini(lucky); })], { sound: "cheer" });
      }
      return bidding(t + w.name + " wins " + item[0] + ".");
    }
    return go(0, []);
  }
  function playMini(h) {
    var left = MINIS.filter(function (m) { return played.indexOf(m.id) < 0; });
    if (!left.length) { played = []; left = MINIS.slice(); }
    var m = pick(rng, left), sub = {};
    played.push(m.id);
    for (var k in ctx) sub[k] = ctx[k];
    sub.players = [h.p]; sub.rec = h.p.rec; sub.inShow = true; delete sub.finish;
    return screen(title, (one ? "Your" : h.name + ", your") + " pricing game is " + m.title + "! " + m.about + " " + rulesText(m.id, ctx.lv), [choice("Start " + m.title, function () {
      return miniGame(m.id, sub, function (ok, amount, text, extra) {
        if (ok) { h.win += amount; if (h.p.rec.minisWon.indexOf(m.id) < 0) h.p.rec.minisWon.push(m.id); }
        h.earned = h.earned.concat(extra || []); h.played++; staged++;
        var after = " " + (one ? "Your winnings so far: " : h.name + "'s winnings so far: ") + dollars(h.win) + ".";
        if (staged < need) return screen(title, text + after, [choice("Back to the bidding row", function () { return bidding(""); })], { sound: ok ? "fanfare" : "aww" });
        return screen(title, text + after + " Now it's time to spin the Big Wheel!", [choice("Go to the Big Wheel", wheel)], { sound: ok ? "fanfare" : "aww" });
      });
    })], { sound: "lucky" });
  }
  // ---- the Big Wheel
  var WHEEL = [15, 80, 35, 60, 20, 40, 75, 55, 95, 50, 85, 30, 65, 10, 45, 70, 25, 90, 5, 100];
  function spin() { return WHEEL[Math.floor(rng() * WHEEL.length)]; }
  function wheel() {
    var spinners = hs.slice();
    compNames.slice(0, Math.max(0, 3 - hs.length)).forEach(function (n) { spinners.push({ name: n, human: false }); });
    var who = shuffle(rng, spinners), results = [], i = 0;
    var text = (spinners.length === 4 ? "Four" : "Three") + " players spin the Big Wheel. Get closest to one dollar without going over. Spin once or twice. Hit one dollar exactly for a $1,000 bonus! ";
    function best() { var ok = results.filter(function (r) { return r[1] <= 100; }); return ok.length ? Math.max.apply(null, ok.map(function (r) { return r[1]; })) : 0; }
    function nextPlayer(t) {
      if (i >= who.length) return wheelEnd(t);
      var p = who[i];
      if (p.human) return humanSpin(p, t, 0, 1);
      var a = spin(), tot = a, s = t + p.name + " spins " + wheelText(a);
      if (a < 100 && (a < 65 || a < best())) { var b = spin(); tot = a + b; s += ", spins again, " + wheelText(b) + ", for " + (tot > 100 ? "a total over one dollar. Too much!" : "a total of " + wheelText(tot) + "."); }
      else s += " and stays.";
      results.push([p, tot]); i++;
      return nextPlayer(s + " ");
    }
    function humanSpin(p, t, have, n) {
      return screen(title + ", Big Wheel", t + (have ? "" : (one ? "Your turn! " : p.name + ", your turn! ")) + "Pull the wheel for spin " + n + ".", [choice("Spin the wheel", function () {
        var v = spin(), tot = have + v, snd = [[0, "wheel"]];
        if (n === 1 && tot < 100) {
          var s = screen(title + ", Big Wheel", "The wheel slows down... " + wheelText(v) + "! " + (best() ? "The best so far is " + wheelText(best()) + ". " : "") + "Spin again, or stay with " + wheelText(tot) + "?", [
            choice("Spin again", function () { return humanSpin(p, "", tot, 2); }),
            choice("Stay with " + wheelText(tot), function () { results.push([p, tot]); i++; return nextPlayer(Nm(p) + (one ? " stay" : " stays") + " with " + wheelText(tot) + ". "); })]);
          s.sounds = snd; return s;
        }
        results.push([p, tot]); i++;
        var msg = "The wheel slows down... " + wheelText(v) + "! " + (tot > 100 ? "That's over one dollar. Too much! " : (one ? "Your" : p.name + "'s") + " total is " + wheelText(tot) + ". ");
        var nx = nextPlayer(msg); nx.sounds = snd.concat(tot === 100 ? [[2200, "fanfare"]] : []); return nx;
      })]);
    }
    function wheelEnd(t) {
      results.forEach(function (r) { if (r[0].human && r[1] === 100) { r[0].win += 1000; r[0].earned.push("wheel"); t += Nm(r[0]) + " spun exactly one dollar! That's a $1,000 bonus! "; } });
      var b = best(), top = results.filter(function (r) { return r[1] === b && b > 0; });
      if (top.length > 1) {
        var tie, hi;
        do { tie = top.map(function (r) { return [r[0], spin()]; }); hi = Math.max.apply(null, tie.map(function (x) { return x[1]; })); } while (tie.filter(function (r) { return r[1] === hi; }).length > 1);
        t += "It's a tie! One spin each: " + tie.map(function (r) { return nm(r[0]) + ", " + wheelText(r[1]); }).join("; ") + ". ";
        top = tie.filter(function (r) { return r[1] === hi; });
      }
      if (top.length && top[0][0].human) {
        var h = top[0][0];
        return screen(title, t + Nm(h) + (one ? " win the Big Wheel and go" : " wins the Big Wheel and goes") + " on to the Showcase!", [choice("Go to the Showcase", function () { return showcase(h); })], { sound: "cheer" });
      }
      var w = top.length ? top[0][0] : null;
      return endPrice(t + (w ? w.name + " wins the Big Wheel and goes to the Showcase." : "Everyone went over!") + (one ? " Your day ends here." : " That's the end of the show."), "aww");
    }
    return nextPlayer(text);
  }
  // ---- the Showcase
  function showcase(h) {
    var rival = compNames[0];
    function make() {
      var a = pickN(rng, PRIZES, 2), t = pick(rng, TRIPS), parts = [[a[0][0], a[0][1]], [a[1][0], a[1][1]], [t[0], t[1]]];
      if (rng() < 0.5) { var c = pick(rng, CARS); parts.push([c[0], carPrice(rng, c)]); }
      return { parts: parts, total: parts.reduce(function (s, p) { return s + p[1]; }, 0) };
    }
    var mine = make(), theirs = make();
    var rb = Math.round(theirs.total * (1 - (0.32 - 0.022 * (ctx.hard - 1)) + rng() * (0.44 - 0.026 * (ctx.hard - 1))) / 100) * 100;
    var inp = { label: "Type " + (one ? "your" : h.name + "'s") + " showcase bid in whole dollars, then press Enter", number: true, go: function (t) {
      var b = bidFrom(t);
      if (isNaN(b)) return screen(title, "Please type a bid in whole dollars, like 15000.", [], { sound: "wrong", input: inp });
      var d1 = mine.total - b, d2 = theirs.total - rb;
      var t1 = Nm(h) + (one ? " bid " : " bids ") + dollars(b) + ". " + rival + "'s showcase was " + listAnd(theirs.parts.map(function (p) { return p[0]; })) + ", and " + rival + " bid " + dollars(rb) + ". ";
      t1 += "The actual price of " + rival + "'s showcase: " + dollars(theirs.total) + (d2 < 0 ? ", so " + rival + " went over." : ", a difference of " + dollars(d2) + ".") + " ";
      t1 += "The actual price of " + (one ? "your" : h.name + "'s") + " showcase: " + dollars(mine.total) + (d1 < 0 ? ". That's over." : ", a difference of " + dollars(d1) + ".") + " ";
      var youWin = d1 >= 0 && (d2 < 0 || d1 < d2), both = youWin && d1 <= 250;
      if (youWin) {
        h.win += mine.total + (both ? theirs.total : 0); h.showcase = true; h.earned.push("showcase");
        if (mine.parts.length > 3 || (both && theirs.parts.length > 3)) h.earned.push("car");
        t1 += both ? "Within $250! " + Nm(h) + (one ? " win" : " wins") + " BOTH showcases!" : Nm(h) + (one ? " win" : " wins") + " the showcase!";
      } else t1 += d2 >= 0 ? rival + " wins the showcase." : "Both went over, so nobody wins a showcase today.";
      return endPrice(t1, youWin ? "fanfare" : "aww");
    } };
    return screen(title + ", Showcase", (one ? "Your" : h.name + ", your") + " showcase: " + listAnd(mine.parts.map(function (p) { return p[0]; })) + "! Bid on the total price. Get closer than " + rival + " without going over, and it's all yours. Within $250 wins both showcases!", [], { sound: "fanfare", input: inp });
  }
  function endPrice(text, sound) {
    var summary = hs.map(function (h) { return (one ? "You won: " : h.name + " won: ") + (h.prizes.length ? listAnd(h.prizes) + ", " : "") + "for a total of " + dollars(h.win) + "."; }).join(" ");
    if (one) return endScreen(ctx, "price", title, hs[0].win, hs[0].showcase, text + " " + summary, hs[0].earned, sound === "aww" && hs[0].win ? "applause" : sound);
    return endMulti(ctx, "price", title, hs.map(function (h) { return { player: h.p, amount: h.win, won: h.showcase, earned: h.earned }; }), text + " " + summary, sound);
  }
  var call = one ? "Your name was picked, so come on down and join the bidding row!" : listAnd(hs.map(function (h) { return h.name; })) + ", come on down and join the bidding row!";
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". " + call + " Bid on each prize. The closest bid without going over wins it and plays a pricing game. Then spin the Big Wheel, and the winner bids on a showcase. Prices are game prices, close to typical store prices.",
    [choice("Come on down!", function () { return bidding(""); })], { sounds: [[0, "fanfare"], [1800, "cheer"]] });
}

// =================================================================================================
// Sona Back to School
// =================================================================================================
var SCHOOL_LADDER = [1000, 2000, 5000, 10000, 25000, 50000, 100000, 175000, 300000, 500000];
var GRADE_NAME = ["", "First", "Second", "Third", "Fourth", "Fifth"];
function backToSchool(ctx) {
  var rng = ctx.rng, title = "Sona Back to School", earned = [], level = 0, mate = null;
  var helps = { peek: ctx.plan.helps.indexOf("peek") >= 0, copy: ctx.plan.helps.indexOf("copy") >= 0, save: ctx.plan.helps.indexOf("save") >= 0 }, tune = [0.07, -0.03, -0.17][ctx.plan.mate];
  var grades = [[2, 2, 2, 2, 2], [0, 2, 2, 3, 3], [0, 0, 3, 3, 4]][ctx.plan.mix]; // how many from each grade
  var board = [];
  for (var g = 1; g <= 5; g++) {
    var used = [];
    fresh(ctx, "school", SCHOOL.filter(function (q) { return q[0] === g; }), function (q) { return q[2]; }).forEach(function (q) { if (used.length < grades[g - 1] && used.indexOf(q[1]) < 0) { used.push(q[1]); board.push(q.slice()); } });
  }
  function won() { return level ? SCHOOL_LADDER[level - 1] : 0; }
  function safe() { return level >= 5 ? 25000 : 0; }
  function label(q) { return GRADE_NAME[q[0]] + " Grade " + q[1]; }
  function pickClassmate() {
    return screen(title, "First, choose a classmate to stand by your side. Your classmate answers every question too, and can help you in these ways: " + (ctx.plan.helps.length ? listAnd([["peek", "Peek at their answer"], ["copy", "Copy their answer"], ["save", "Save you once if you're wrong and they were right"]].filter(function (h) { return helps[h[0]]; }).map(function (h) { return h[1]; })) : "none on this level, but they will cheer for you") + ".",
      CLASSMATES.map(function (c) { return choice(c[0] + ", who " + c[1], function () { mate = c[0]; return boardScreen("Great choice! " + mate + " is ready. "); }); }));
  }
  function boardScreen(text) {
    var left = board.filter(function (q) { return !q.used; });
    if (!left.length) return millionOffer(text);
    var cs = left.map(function (q) { return choice(label(q), function () { return ask(q); }); });
    if (level) cs.push(choice("Walk away with " + dollars(won()), function () { return endScreen(ctx, "school", title, won(), false, "You walk away with " + dollars(won()) + ". Smart move!", earned, "applause"); }));
    return screen(title, (text || "") + "Question " + (level + 1) + " of 10 is for " + dollars(SCHOOL_LADDER[level]) + ". Choose a subject.", cs);
  }
  function ask(q) {
    q.used = true; heard(ctx, "school", q[2]);
    var opts = shuffle(rng, q.slice(3)), mateRight = rng() < Math.min(0.97, 0.95 - (q[0] - 1) * 0.04 + tune);
    var mateAns = mateRight ? q[3] : pick(rng, q.slice(4)), peeked = false;
    function show(text) {
      var cs = opts.map(function (o) { return choice(o, function () { return answer(o, false); }); });
      if (helps.peek && !peeked) cs.push(choice("Help: Peek at " + mate + "'s answer", function () { helps.peek = false; peeked = true; return show(mate + " wrote: " + mateAns + ". Now you choose your own answer."); }));
      if (helps.copy) cs.push(choice("Help: Copy " + mate + "'s answer", function () { helps.copy = false; return answer(mateAns, true); }));
      cs.push(choice("Hear the question again", function () { return show(""); }));
      return screen(title + ": " + label(q) + " for " + dollars(SCHOOL_LADDER[level]), (text ? text + " " : label(q) + ", for " + dollars(SCHOOL_LADDER[level]) + ". ") + q[2] + " Choices: " + opts.map(function (o, i) { return (i + 1) + ", " + o; }).join("; ") + ".", cs, { sound: text ? null : "bell" });
    }
    function answer(o, copied) {
      var ok = o === q[3], t = copied ? "You copy " + mate + "'s answer, " + o + ". " : "You chose " + o + ". ";
      if (ok) {
        level++;
        if (level >= 10) { earned.push("schoolwin"); return millionOffer(t + "Correct! "); }
        var s = boardScreen(t + pick(rng, CHEERS) + " You have " + dollars(won()) + "." + (level === 5 ? " You reached $25,000, and that money is safe now!" : "") + " "); s.sound = "right"; return s;
      }
      if (!copied && helps.save && mateRight) {
        helps.save = false;
        var sv = boardScreen(t + "That's wrong, but " + mate + " got it right with " + q[3] + ", so " + mate + " saves you! You keep playing with " + dollars(won()) + ". "); sv.sounds = [[0, "wrong"], [700, "cheer"]]; return sv;
      }
      return endScreen(ctx, "school", title, safe(), false, t + "Oh no, the right answer was " + q[3] + ". " + (safe() ? "You still leave with " + dollars(safe()) + "." : "You leave with nothing this time. Back to class!"), earned, safe() ? "applause" : "lose");
    }
    return show("");
  }
  function millionOffer(text) {
    var m = fresh(ctx, "million", MILLION, function (q) { return q[1]; })[0];
    heard(ctx, "million", m[1]);
    return screen(title, text + "You answered all ten questions and have $500,000! Now you may try the million dollar question, on its own, with no help from " + mate + ". Get it right and win $1,000,000. Get it wrong and you leave with $25,000. Or walk away with $500,000. The subject is " + m[0] + ".", [
      choice("Hear the million dollar question", function () {
        var opts = shuffle(rng, [m[2]].concat(m[3]));
        return screen(title + ", million dollar question", m[1] + " Choices: " + opts.map(function (o, i) { return (i + 1) + ", " + o; }).join("; ") + ". Answer, or walk away with $500,000.",
          opts.map(function (o) { return choice(o, function () {
            if (o === m[2]) { earned.push("schoolmil"); return endScreen(ctx, "school", title, 1000000, true, "You chose " + o + ". That's RIGHT! You win ONE MILLION DOLLARS! You're the top of the class!", earned, "fanfare"); }
            return endScreen(ctx, "school", title, 25000, true, "You chose " + o + ". Oh, so close! The answer was " + m[2] + ". You leave with $25,000, and you're still an honor roll student!", earned, "applause");
          }); }).concat([choice("Walk away with $500,000", function () { return endScreen(ctx, "school", title, 500000, true, "You walk away with $500,000! The answer was " + m[2] + ".", earned, "fanfare"); })]), { sound: "think" });
      }),
      choice("Walk away with $500,000", function () { return endScreen(ctx, "school", title, 500000, true, "You walk away with $500,000! What a student!", earned, "fanfare"); })], { sound: "fanfare" });
  }
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". Ten school questions stand between you and $500,000, and then a million dollar question. Reach $25,000 and that money is safe. Ready to go back to school?",
    [choice("Let's go to class", pickClassmate)], { sound: "fanfare" });
}

// =================================================================================================
// Sona Irish Spelling Bee (1 to 4 players; computer spellers fill in)
// A screen may have "say": what the host says. The word is said aloud but never shown.
// =================================================================================================
function spelledOut(w) { return w.toUpperCase().split("").join(", "); }
function maskWord(text, w) { return text.replace(new RegExp("\\b" + w.replace(/[^A-Za-z]/g, "") + "\\b", "gi"), "(the word)"); }
function spellingBee(ctx) {
  var rng = ctx.rng, title = "Sona Irish Spelling Bee", one = solo(ctx);
  var total = Math.min(8, ctx.players.length + ctx.plan.rivals);
  var spellers = ctx.players.map(function (p) { return { name: p.name, human: true, ref: p, out: false, words: 0, chances: ctx.plan.chances }; });
  var spare = shuffle(rng, BEE_SPELLERS.filter(function (n) { return !ctx.players.some(function (p) { return p.name.toLowerCase() === n.toLowerCase(); }); }));
  while (spellers.length < total) spellers.push({ name: spare.shift(), human: false, out: false, words: 0 });
  var humans = spellers.filter(function (s) { return s.human; });
  var piles = BEE.map(function (t) { return fresh(ctx, "bee", t, firstOf); }), tier = ctx.plan.start, hardest = Math.min(4, ctx.plan.start + 2), roundNo = 0, queue = [], missed = [], champ = null;
  var prize = 10000;
  var base = [0.72, 0.84, 0.92, 0.99][ctx.plan.skill];
  function draw() { if (!piles[tier].length) piles[tier] = fresh(ctx, "bee", BEE[tier], firstOf); var w = piles[tier].shift(); heard(ctx, "bee", w[0]); return w; }
  function active() { return spellers.filter(function (s) { return !s.out; }); }
  function misspell(w) {
    var a = w.toLowerCase().split(""), i = ri(rng, 1, a.length - 2), k = rng();
    if (k < 0.4 && a[i] !== a[i + 1]) { var t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }
    else if (k < 0.7) a.splice(i, 0, a[i]);
    else if (k < 0.85 && a.length > 4) a.splice(i, 1);
    else a[i] = "aeiou".indexOf(a[i]) >= 0 ? "aeiou".replace(a[i], "").charAt(ri(rng, 0, 3)) : a[i] === "s" ? "c" : "s";
    var m = a.join("");
    return m === w.toLowerCase() ? w.toLowerCase() + "e" : m;
  }
  function startRound(prefix) {
    roundNo++;
    if (roundNo > 1) tier = Math.min(hardest, tier + 1);
    if (roundNo > 12) return finish(active(), prefix + " After twelve rounds, the judges call it a tie!");
    queue = active().slice(); missed = [];
    return turn((prefix ? prefix + " " : "") + "Round " + roundNo + ", at " + BEE_ROUNDS[Math.min(4, roundNo - 1)] + ". ");
  }
  function computerSpells(s, w) {
    var ok = rng() < base - tier * 0.12;
    if (ok) { s.words++; return s.name + " gets " + w[0] + ", and spells: " + spelledOut(w[0]) + ". Correct! "; }
    missed.push(s);
    return s.name + " gets " + w[0] + ", and spells: " + spelledOut(misspell(w[0])) + ". I'm sorry, that's incorrect. The correct spelling is " + spelledOut(w[0]) + ". ";
  }
  function turn(text) {
    if (!queue.length) return endRound(text);
    var s = queue.shift(), w = draw();
    if (!s.human) return turn(text + computerSpells(s, w));
    return ask(s, w, text, null);
  }
  // A person spells a word. The word is spoken, but the screen only says "(the word)".
  function ask(s, w, text, extra) {
    var who = one ? "Your" : s.name + ", your";
    var inp = { label: "Type the spelling, then press Enter", go: function (t) { return judge(s, w, t); } };
    var opts = [
      choice("Hear the word again", function () { return ask(s, w, "", ["The word again.", ""]); }),
      choice("Definition", function () { return ask(s, w, "", ["Definition: " + w[1], ""]); }),
      choice("Use it in a sentence", function () { return ask(s, w, "", ["The sentence: " + w[2], ""]); })];
    var shown, said;
    if (extra) { shown = maskWord(extra[0], w[0]) + " Type the spelling when you are ready."; said = extra[0] + " The word is: " + w[0] + "."; }
    else {
      said = text + who + " word" + (champ ? ", the championship word" : "") + ". Here it comes. You may ask for the word again, the definition, or a sentence. Then type the spelling and press Enter.";
      shown = maskWord(said, w[0]);
      said += " The word is: " + w[0] + ". " + w[0] + ".";
    }
    return screen(title + ", round " + roundNo, shown, opts, { input: inp, say: said, sound: extra ? null : "bell" });
  }
  function judge(s, w, t) {
    var clean = String(t).toLowerCase().replace(/[^a-z]/g, "");
    var ok = [w[0]].concat(w.slice(3)).some(function (x) { return x.toLowerCase() === clean; });
    var text;
    if (ok) { s.words++; text = pick(rng, CHEERS) + " " + spelledOut(w[0]) + " is correct! "; }
    else text = "Oh, I'm sorry. " + (clean ? (one ? "You spelled " : s.name + " spelled ") + spelledOut(clean) + ". " : "") + "That's incorrect. The correct spelling is " + spelledOut(w[0]) + ". ";
    if (champ) {
      if (ok) return finish([s], text);
      var back = champ.back; champ = null;
      back.forEach(function (b) { b.out = false; });
      return screen(title, text + "So " + listAnd(back.map(function (b) { return b.human && one ? "you" : b.name; })) + " come back, and the bee goes on!", [choice("Next round", function () { return startRound(""); })], { sound: "wrong" });
    }
    if (!ok) missed.push(s);
    var nx = turn(text);
    nx.sounds = [[0, ok ? "right" : "wrong"]].concat(nx.sounds || (nx.sound ? [[700, nx.sound]] : []));
    nx.sound = null;
    return nx;
  }
  function endRound(text) {
    var act = active();
    if (missed.length === act.length) return screen(title, text + "Everyone missed a word this round, so everyone stays in!", [choice("Next round", function () { return startRound(""); })], { sound: "aww" });
    // On some levels a person may miss a word or two and stay in.
    var stay = missed.filter(function (m) { return m.human && m.chances > 0; });
    missed = missed.filter(function (m) { return stay.indexOf(m) < 0; });
    stay.forEach(function (m) { m.chances--; text += (one ? "You use a second chance and stay in. You have " : m.name + " uses a second chance and stays in, with ") + plural(m.chances, "chance") + " left. "; });
    missed.forEach(function (m) { m.out = true; });
    var names = missed.map(function (m) { return m.human && one ? "you" : m.name; });
    text += missed.length ? cap(listAnd(names)) + (missed.length > 1 || (one && missed[0].human) ? " are" : " is") + " out of the bee. " : stay.length ? "" : "Everyone spelled correctly! ";
    act = active();
    if (act.length === 1) return championWord(act[0], missed.slice(), text);
    if (!act.some(function (a) { return a.human; })) {
      var w = pick(rng, act);
      return finish([w], text + (one ? "You're out, but well spelled! " : "All the players are out. ") + "The bee goes on without " + (one ? "you" : "them") + ", and " + w.name + " wins it in the end.");
    }
    return screen(title, text + "Still in the bee: " + listAnd(act.map(function (a) { return a.human && one ? "you" : a.name; })) + ".", [choice("Next round", function () { return startRound(""); })], { sound: missed.length ? "aww" : "cheer" });
  }
  function championWord(s, back, text) {
    tier = Math.min(hardest, tier + 1);
    champ = { back: back };
    text += (s.human && one ? "You are" : s.name + " is") + " the last speller standing! To win the bee, " + (s.human && one ? "you" : s.name) + " must spell one more word. ";
    if (s.human) return ask(s, draw(), text, null);
    var w = draw(), ok = rng() < base - tier * 0.12;
    if (ok) { s.words++; return finish([s], text + s.name + " gets " + w[0] + ", and spells: " + spelledOut(w[0]) + ". Correct! "); }
    champ = null;
    back.forEach(function (b) { b.out = false; });
    return screen(title, text + s.name + " gets " + w[0] + ", and spells: " + spelledOut(misspell(w[0])) + ". Incorrect! The correct spelling is " + spelledOut(w[0]) + ". So the spellers from the last round come back!", [choice("Next round", function () { return startRound(""); })], { sound: "aww" });
  }
  function finish(champs, text) {
    var names = champs.map(function (c) { return c.human && one ? "you" : c.name; });
    text += " " + (champs.length > 1 ? cap(listAnd(names)) + " share the trophy!" : champs[0].human && one ? "You are the champion of the Sona Irish Spelling Bee! Comhghairdeas, that's congratulations in Irish!" : champs[0].name + " is the champion of the Sona Irish Spelling Bee!");
    text += " Every word spelled right is worth $100, and the champion wins " + dollars(prize) + ".";
    function amount(h) { return h.words * 100 + (champs.indexOf(h) >= 0 ? prize : 0); }
    if (one) { var h = humans[0], won = champs.indexOf(h) >= 0; return endScreen(ctx, "bee", title, amount(h), won, text + " " + (one ? "You" : h.name) + " spelled " + h.words + " word" + (h.words === 1 ? "" : "s") + " right.", won ? ["bee"] : [], won ? "fanfare" : "applause"); }
    return endMulti(ctx, "bee", title, humans.map(function (h) { var won = champs.indexOf(h) >= 0; return { player: h.ref, amount: amount(h), won: won, earned: won ? ["bee"] : [] }; }),
      text + " Words spelled right: " + humans.map(function (h) { return h.name + ", " + h.words; }).join("; ") + ".", champs.some(function (c) { return c.human; }) ? "fanfare" : "applause");
  }
  var cast = one ? "Today you spell against " + listAnd(spellers.slice(1).map(function (s) { return s.name; })) + "." : "Today's spellers are " + listAnd(spellers.map(function (s) { return s.name; })) + ".";
  return screen(title, "Fáilte, that's welcome in Irish, to the " + title + "! I'm " + HOST + ", and our pronouncer is Mrs. Bríd O'Connor. " + cast + " The bee travels across Ireland, from Dingle to the grand final in Dublin, and the words get harder each round. You hear each word, but it is never shown. When your chances run out, a missed word puts you out at the end of the round, unless everyone misses. The last speller standing must spell one more word to win.",
    [choice("Let's begin", function () { return startRound(""); })], { sound: "fanfare" });
}

// =================================================================================================
// Sona Highland Suitcases (one chooser at a time; with more players, each takes a turn)
// =================================================================================================
function highlandSuitcases(ctx) {
  var rng = ctx.rng, title = "Sona Highland Suitcases";
  var need = ctx.plan.need;
  function who() {
    return screen(title, "Welcome to " + title + "! I'm " + HOST + ", and we're in the Scottish Highlands. Three people from around Scotland are hoping to win a date with you, but each one brought three suitcases: small, medium and large. Inside each is a secret about them. You send someone home after the medium and the large suitcases. Then you open one of your own suitcases, and your last pick decides if it's a date! First, who would you like to meet?",
      [choice("Men", function () { return worry("man"); }), choice("Women", function () { return worry("woman"); }), choice("Anyone", function () { return worry(null); })], { sound: "fanfare" });
  }
  function worry(kind) {
    return screen(title, "Which would bother you the most?", HIGHLAND_TOPICS.map(function (t) { return choice(cap(t[1]), function () { return meet(kind, t[0]); }); }));
  }
  function meet(kind, worst) {
    var pool = HIGHLANDERS.filter(function (h) { return !kind || h[1] === kind; });
    var people = pickN(rng, pool, 3).map(function (h) { return { name: h[0], from: h[2], job: h[3], cases: {} }; });
    ["small", "medium", "large"].forEach(function (size) { var picks = pickN(rng, SUITCASES[size], 3); people.forEach(function (p, i) { p.cases[size] = picks[i]; }); });
    people.forEach(function (p) {
      var sc = 50 + ri(rng, -6, 6);
      ["small", "medium", "large"].forEach(function (size) { var c = p.cases[size], wgt = c[1] * (size === "large" ? 9 : size === "medium" ? 7 : 5); if (c[2] === worst && wgt < 0) wgt *= ctx.plan.worry; sc += wgt; });
      p.score = Math.max(5, Math.min(99, sc + 25));
    });
    var best = people.slice().sort(function (a, b) { return b.score - a.score; })[0];
    function open(size, left) { return left.map(function (p) { return p.name + "'s " + size + " suitcase says: " + p.cases[size][0]; }).join(" "); }
    var intro = "Here they are! " + people.map(function (p) { return p.name + ", " + p.job + " from " + p.from; }).join(". ") + ". ";
    function hear(text, cs) { return screen(title, text, cs.concat([choice("Hear the suitcases so far", function () { return screen(title, sofar(), cs); })])); }
    var stage = "small", left = people.slice();
    function sofar() { return left.map(function (p) { var t = p.name + ": " + p.cases.small[0]; if (stage !== "small") t += " " + p.cases.medium[0]; if (stage === "large") t += " " + p.cases.large[0]; return t; }).join(" "); }
    function round1() {
      return screen(title, intro + "Let's open the small suitcases. " + open("small", left) + " Nobody goes home yet.", [choice("Open the medium suitcases", round2)], { sound: "reveal" });
    }
    function round2() {
      stage = "medium";
      return hear("Now the medium suitcases. " + open("medium", left) + " Who will you send home?", left.map(function (p) { return choice("Send " + p.name + " home", function () { left = left.filter(function (q) { return q !== p; }); return round3("You send " + p.name + " home. Safe travels, " + p.name + "! "); }); }));
    }
    function round3(text) {
      stage = "large";
      return hear(text + "Now the large suitcases. " + open("large", left) + " Who will you keep?", left.map(function (p) { return choice("Keep " + p.name, function () { return yours(p, "You keep " + p.name + ", and " + left.filter(function (q) { return q !== p; })[0].name + " heads home. "); }); }));
    }
    function yours(p, text) {
      var mine = pickN(rng, SUITCASES.mine, ctx.plan.mine);
      return screen(title, text + "Now it's your turn. You have " + ctx.plan.mine + " suitcases too, and you don't know what's inside. Choose one to open in front of " + p.name + ".", mine.map(function (m, i) {
        return choice("Open my suitcase number " + (i + 1), function () {
          var sc = p.score + m[1] * 8, yes = sc >= need, dt = pick(rng, HIGHLAND_DATES), perfect = p === best;
          var t = "Your suitcase says: " + m[0] + " " + p.name + " thinks it over... ";
          var scores = " The match scores were: " + people.map(function (q) { return q.name + ", " + q.score + " percent"; }).join("; ") + ".";
          if (yes) {
            var amt = dt[1] + (perfect ? 2000 : 0);
            return endScreen(ctx, "highland", title, amt, true, t + p.name + " says yes! It's a date: " + dt[0] + ", worth " + dollars(dt[1]) + "!" + (perfect ? " And you picked your best match of the three, so here's a $2,000 bonus!" : "") + scores, perfect ? ["date", "match"] : ["date"], "fanfare");
          }
          return endScreen(ctx, "highland", title, 250, false, t + p.name + " says, sorry, it's not a match this time. Here's $250 for the train home." + scores, [], "aww");
        });
      }), { sound: "drum" });
    }
    return round1();
  }
  return who();
}

// =================================================================================================
// Sona Twenty-One Trivia (1 to 4 players; computer players fill in up to three)
// =================================================================================================
var SUITS = ["hearts", "diamonds", "clubs", "spades"], RANKS = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
function newDeck(rng) { var d = []; SUITS.forEach(function (s) { RANKS.forEach(function (r, i) { d.push({ r: r, s: s, v: i === 0 ? 11 : Math.min(10, i + 1) }); }); }); return shuffle(rng, d); }
function cardName(c) { return "the " + c.r + " of " + c.s; }
function handTotal(h) { var t = 0, aces = 0; h.forEach(function (c) { t += c.v; if (c.r === "ace") aces++; }); while (t > 21 && aces) { t -= 10; aces--; } return t; }
var BONUS21 = [0, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
function twentyOne(ctx) {
  var rng = ctx.rng, skill = [0.4, 0.55, 0.68, 0.8][ctx.plan.skill], title = "Sona Twenty-One Trivia", one = solo(ctx);
  var players = ctx.players.map(function (p) { return { name: p.name, human: true, ref: p, hand: [], stay: false, bust: false, rounds: 0, earned: [], bonus: 0 }; });
  var seats = Math.min(5, players.length + ctx.plan.rivals), spare = rivalNames(ctx, 5);
  while (players.length < seats) players.push({ name: spare.shift(), human: false, hand: [], stay: false, bust: false, rounds: 0, earned: [], bonus: 0 });
  var humans = players.filter(function (p) { return p.human; });
  var toWin = ctx.plan.rounds, roundNo = 0, deck = [], starter = 0;
  var pool = [];
  [[0, 1, 2], [1, 2, 0], [2, 1, 0]][ctx.band].forEach(function (b) { pool = pool.concat(fresh(ctx, "cards", CARDS[b], firstOf)); });
  var qn = 0;
  function nextQ() { if (qn >= pool.length) { pool = shuffle(rng, pool); qn = 0; } var q = pool[qn++]; heard(ctx, "cards", q[0]); return q; }
  function nm(p) { return one && p.human ? "you" : p.name; }
  function Nm(p) { return cap(nm(p)); }
  function handText(p) {
    var cs = p.hand.map(cardName);
    return (one && p.human ? "You have " : p.name + " has ") + listAnd(cs) + ", for " + handTotal(p.hand) + (p.bust ? ", bust" : p.stay ? ", staying" : "") + ".";
  }
  function table() { return players.map(handText).join(" "); }
  function live() { return players.filter(function (p) { return !p.bust; }); }
  function open() { return players.filter(function (p) { return !p.bust && !p.stay; }); }
  function startRound(text) {
    roundNo++;
    deck = newDeck(rng);
    players.forEach(function (p) { p.hand = [deck.pop()]; p.stay = false; p.bust = false; });
    starter = (roundNo - 1) % players.length;
    return cardTurn((text ? text + " " : "") + "Round " + roundNo + ". Everyone gets one card. " + table());
  }
  function give(p, c) {
    p.hand.push(c);
    var t = handTotal(p.hand);
    if (t > 21) { p.bust = true; return " " + Nm(p) + (one && p.human ? " go" : " goes") + " over 21 with " + t + ". Bust!"; }
    if (t === 21) return " That makes 21 for " + nm(p) + "!";
    return " " + Nm(p) + " now " + (one && p.human ? "have " : "has ") + t + ".";
  }
  function check(text) {
    var l = live(), twenty = l.filter(function (p) { return handTotal(p.hand) === 21; });
    if (twenty.length) return roundWin(twenty, text);
    if (l.length === 1) return roundWin(l, text + " " + Nm(l[0]) + (one && l[0].human ? " are" : " is") + " the last one in.");
    if (!l.length) return roundWin([], text);
    if (!open().length || !deck.length) {
      var best = Math.max.apply(null, l.map(function (p) { return handTotal(p.hand); }));
      return roundWin(l.filter(function (p) { return handTotal(p.hand) === best; }), text + (deck.length ? " Everyone left is staying." : " The deck has run out, so the closest to 21 wins."));
    }
    return cardTurn(text);
  }
  function cardTurn(text) {
    var c = deck.pop(), q = nextQ(), opts = shuffle(rng, q.slice(1));
    var order = []; for (var k = 0; k < players.length; k++) { var p = players[(starter + k) % players.length]; if (!p.bust && !p.stay) order.push(p); }
    starter = (starter + 1) % players.length;
    var tried = [];
    function tryNext(t) {
      var p = order.filter(function (x) { return tried.indexOf(x) < 0; })[0];
      if (!p) return check(t + " Nobody got it, so " + cardName(c) + " goes away.");
      tried.push(p);
      if (!p.human) {
        if (rng() < skill) return decideComputer(p, t + " " + p.name + " answers " + q[1] + ". Correct!");
        return tryNext(t + " " + p.name + " answers " + pick(rng, q.slice(2)) + ". Wrong.");
      }
      var parts = answerParts(ctx, opts, q[1], [q[1]], function (ok, said) {
        if (ok) return decideHuman(p, pick(rng, CHEERS) + " " + q[1] + " is right!");
        var nx = tryNext(pick(rng, OOPS) + " The answer is " + q[1] + ".");
        if (!nx.sound && !nx.sounds) nx.sound = "wrong";
        return nx;
      }, [choice("Hear the table", function () { var s = tryAgain(); s.text = table() + " " + s.text; return s; })]);
      function tryAgain() { return screen(title + ", round " + roundNo, (one ? "" : p.name + ", ") + "the card in play is " + cardName(c) + ". The question: " + q[0] + (ctx.answers === "type" ? "" : " Choices: " + opts.map(function (o, i) { return (i + 1) + ", " + o; }).join("; ") + "."), parts.choices, { input: parts.input }); }
      var s = tryAgain();
      s.text = (t ? t + " " : "") + s.text;
      s.sound = "reveal";
      return s;
    }
    function decideComputer(p, t) {
      var mine = handTotal(p.hand.concat([c])), others = open().filter(function (x) { return x !== p; });
      var victim = others.filter(function (x) { return handTotal(x.hand.concat([c])) > 21; })[0];
      if (mine <= 21 && (mine >= handTotal(p.hand) || !victim)) {
        t += " " + p.name + " keeps " + cardName(c) + "." + give(p, c);
        if (!p.bust && handTotal(p.hand) < 21 && handTotal(p.hand) >= ctx.plan.stay) { p.stay = true; t += " " + p.name + " stays."; }
        return check(t);
      }
      var to = victim || others.sort(function (a, b) { return handTotal(b.hand) - handTotal(a.hand); })[0];
      if (!to) return check(t + " " + p.name + " lets " + cardName(c) + " go.");
      return check(t + " " + p.name + " gives " + cardName(c) + " to " + nm(to) + "." + give(to, c));
    }
    function decideHuman(p, t) {
      var others = open().filter(function (x) { return x !== p; });
      var cs = [choice("Keep " + cardName(c) + ", for " + handTotal(p.hand.concat([c])), function () {
        var r = t + " " + Nm(p) + (one ? " keep it." : " keeps it.") + give(p, c);
        if (!p.bust && handTotal(p.hand) < 21) return stayOrGo(p, r);
        return check(r);
      })].concat(others.map(function (o) { return choice("Give it to " + o.name + ", who has " + handTotal(o.hand), function () { return check(t + " " + Nm(p) + (one ? " give " : " gives ") + cardName(c) + " to " + o.name + "." + give(o, c)); }); }));
      cs.push(choice("Hear the table", function () { var s = decideHuman(p, ""); s.text = table() + " " + s.text; return s; }));
      return screen(title + ", round " + roundNo, (t ? t + " " : "") + (one ? "You" : p.name + ", you") + " win " + cardName(c) + ". You have " + handTotal(p.hand) + ". Keep it, or give it to another player?", cs, { sound: "right" });
    }
    function stayOrGo(p, t) {
      return screen(title + ", round " + roundNo, t + " Stay with " + handTotal(p.hand) + ", or keep playing for more cards?", [
        choice("Keep playing", function () { return check(""); }),
        choice("Stay with " + handTotal(p.hand), function () { p.stay = true; return check(Nm(p) + (one ? " stay" : " stays") + " with " + handTotal(p.hand) + "."); })]);
    }
    return tryNext((text ? text + " " : "") + "The card in play is " + cardName(c) + ".");
  }
  function roundWin(ws, text) {
    ws.forEach(function (w) { w.rounds++; });
    var t = (text ? text + " " : "") + table() + " " + (ws.length ? listAnd(ws.map(nm)).replace(/^you/, "You") + (ws.length > 1 || (one && ws[0].human) ? " win" : " wins") + " round " + roundNo + "!" : "Everyone went bust! Nobody wins the round.");
    var champs = players.filter(function (p) { return p.rounds >= toWin; });
    if (champs.length || roundNo >= toWin * 3) {
      var most = Math.max.apply(null, players.map(function (p) { return p.rounds; }));
      var w = (champs.length ? champs : players.filter(function (p) { return p.rounds === most; }));
      w = w.filter(function (p) { return p.human; })[0] || w[0];
      if (w.human) return screen(title, t + " " + Nm(w) + (one ? " win" : " wins") + " the game! Now the bonus round: build three hands at once. Each card goes on hand 1, 2 or 3. Every hand that makes exactly 21 adds to the prize, up to $100,000. Three busts, or twenty cards, ends the round.", [choice("Start the bonus round", function () { return bonus(w); })], { sound: "fanfare" });
      return done(t + " " + w.name + " wins the game.");
    }
    return screen(title, t + " Rounds won: " + players.map(function (p) { return nm(p) + ", " + p.rounds; }).join("; ") + ".", [choice("Next round", function () { return startRound(""); })], { sound: ws.some(function (p) { return p.human; }) ? "cheer" : "aww" });
  }
  function bonus(w) {
    var bd = newDeck(rng), hands = [[], [], []], made = 0, busts = 0, n = 0;
    function step(text) {
      if (busts >= 3 || n >= 20) {
        ctx.tally = made;
        w.bonus = BONUS21[Math.min(made, BONUS21.length - 1)];
        w.earned.push("twentyone"); if (made >= 5) w.earned.push("five21");
        return done((text ? text + " " : "") + "The bonus round is over. " + made + " hands of 21, for a bonus of " + dollars(w.bonus) + "!");
      }
      var c = bd.pop(); n++;
      var cs = hands.map(function (h, i) { return choice("Hand " + (i + 1) + ", which has " + handTotal(h) + ", would make " + handTotal(h.concat([c])), function () {
        h.push(c); var t = handTotal(h), msg;
        if (t === 21) { made++; hands[i] = []; msg = "Twenty-one on hand " + (i + 1) + "! That's " + made + "."; }
        else if (t > 21) { busts++; hands[i] = []; msg = "Hand " + (i + 1) + " goes over with " + t + ". Bust number " + busts + "."; }
        else msg = "Hand " + (i + 1) + " has " + t + ".";
        var s = step(msg); s.sound = t === 21 ? "cash" : t > 21 ? "buzz" : "click"; return s;
      }); });
      return screen(title + ", bonus round", (text ? text + " " : "") + "Card " + n + " of 20: " + cardName(c) + ". Hands of 21 so far: " + made + ". Busts: " + busts + ". Where does it go?", cs);
    }
    return step("");
  }
  function done(text) {
    var amount = function (h) { return h.rounds * 1000 + h.bonus; };
    var all = text + " Each round won is worth $1,000.";
    if (one) { var h = humans[0]; return endScreen(ctx, "twentyone", title, amount(h), h.bonus > 0 || h.earned.indexOf("twentyone") >= 0, all, h.earned, h.earned.length ? "fanfare" : "applause"); }
    return endMulti(ctx, "twentyone", title, humans.map(function (h) { return { player: h.ref, amount: amount(h), won: h.earned.indexOf("twentyone") >= 0, earned: h.earned }; }), all);
  }
  var cast = one ? "Today you play against " + listAnd(players.slice(1).map(nm)) + "." : "Today's players are " + listAnd(players.map(function (p) { return p.name + (p.human ? "" : ", a computer player"); })) + ".";
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". " + cast + " A card is turned up and a question is asked. Answer it right to win the card, then keep it or give it to someone else. Get 21, or the closest to 21 without going over. Aces count 11 or 1. If the deck runs out, the closest to 21 wins the round. You may stay at any time after you keep a card. Win " + plural(toWin, "round") + " to play the bonus round for up to $100,000.",
    [choice("Deal the cards", function () { return startRound(""); })], { sound: "fanfare" });
}

// ---- each show's own sounds ------------------------------------------------------------------
// The games ask for plain sounds like "right" or "fanfare". Each show swaps them for its own
// version (all made in sounds.js), so every show sounds different. Mini games use Price Party's.
var SHOW_SOUNDS = {
  board: { fanfare: "board_open", reveal: "board_reveal", think: "board_think", right: "board_right", wrong: "board_wrong", lucky: "board_lucky", levelup: "board_double", applause: "board_win" },
  crowd: { fanfare: "crowd_open", reveal: "crowd_reveal", right: "crowd_ding", buzz: "crowd_strike", wrong: "crowd_strike", cheer: "crowd_cheer", click: "crowd_flip", applause: "crowd_cheer" },
  climb: { fanfare: "climb_open", reveal: "climb_question", think: "climb_think", drum: "climb_lock", right: "climb_right", wrong: "climb_wrong", lose: "climb_wrong", applause: "climb_win" },
  price: { fanfare: "price_open", bid: "price_bid", right: "price_ding", wrong: "price_horn", aww: "price_lose", lose: "price_lose", cheer: "price_cheer", lucky: "price_lucky", applause: "price_cheer" },
  bee: { fanfare: "bee_open", bell: "bee_word", right: "bee_right", wrong: "bee_wrong", cheer: "bee_cheer", applause: "bee_cheer" },
  highland: { fanfare: "highland_open", reveal: "highland_latch", drum: "highland_drum", aww: "highland_aww", applause: "highland_win" },
  twentyone: { fanfare: "cards_open", reveal: "cards_deal", click: "cards_flip", right: "cards_right", wrong: "cards_wrong", buzz: "cards_bust", cash: "cards_21", cheer: "cards_cheer", applause: "cards_cheer" },
  school: { fanfare: "school_open", reveal: "school_chalk", think: "school_think", right: "school_right", wrong: "school_wrong", lose: "school_wrong", cheer: "school_kids", applause: "school_kids" }
};
function showSounds(show) { return SHOW_SOUNDS[show] || (MINIS.some(function (m) { return m.id === show; }) ? SHOW_SOUNDS.price : {}); }
function themed(show, s) {
  var t = showSounds(show);
  if (s.sound && t[s.sound]) s.sound = t[s.sound];
  if (s.sounds) s.sounds = s.sounds.map(function (x) { return [x[0], t[x[1]] || x[1]]; });
  return s;
}

// ---- saving and continuing a game ------------------------------------------------------------
// A game is saved as its settings, its random seed and every move so far. To continue it,
// the game is started again with the same seed and the moves are played back, so it comes
// back exactly where it was left.
// SAVE_FORMAT goes up when the games or their questions change, because an older save
// could then not be played back.
var SAVE_FORMAT = 3;
function newGame(show, settings, names, seed, lv) {
  return { v: VERSION, format: SAVE_FORMAT, show: show, seed: seed >>> 0, lv: fixLevel(lv), length: settings.length, answers: settings.answers,
    names: names, actions: [], date: today() };
}
// players: [{ name, rec }] in the same order as game.names. save(): keeps the records.
function Session(game, players, save) {
  if (game.format !== SAVE_FORMAT) throw new Error("This game was saved by another version of the app.");
  this.game = game;
  players.forEach(function (p) { p.rec = fixRecord(p.rec); });
  if (!game.seen) game.seen = heardBefore(game.show, players);
  this.ctx = { rng: makeRng(game.seed), lv: game.lv, seen: game.seen, used: {}, everyone: players, length: game.length, answers: game.answers, players: players, rec: players[0].rec, save: save };
  this.screen = themed(game.show, startShow(game.show, this.ctx));
  this.screen.text += " This is level " + game.lv + " of " + LEVELS + ". " + levelText(game.show, game.lv);
  var moves = game.actions || [];
  game.actions = [];
  for (var i = 0; i < moves.length && !this.screen.done; i++) {
    if (typeof moves[i].t === "string") this.type(moves[i].t); else this.choose(moves[i].c);
  }
}
Session.prototype.choose = function (i) {
  var c = this.screen.choices[i];
  if (!c) throw new Error("That choice is not on this screen.");
  var s = themed(this.game.show, c.go());
  this.game.actions.push({ c: i });
  this.screen = s;
  return s;
};
Session.prototype.type = function (text) {
  if (!this.screen.input) throw new Error("There is no box to type in on this screen.");
  var s = themed(this.game.show, this.screen.input.go(String(text)));
  this.game.actions.push({ t: String(text) });
  this.screen = s;
  return s;
};
// A short line about a saved game, for the Shows page.
function savedLine(game) {
  var who = game.names.map(function (n) { return n.name; });
  return "Continue " + showTitle(game.show) + (game.lv ? ", level " + game.lv : "") + ", saved " + game.date + (who.length > 1 ? ", with " + listAnd(who) : "") + ", " + game.actions.length + " moves in";
}

var HELP_TEXT = [
  APP_NAME + ", version " + VERSION + ". Eight game shows and eight pricing mini games in one app, made for blind and sighted players. Copyright 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later.",
  "The shows: Sona Brain Board, Sona Crowd Favorites, Sona Million Climb, Sona Price Party, Sona Irish Spelling Bee, Sona Highland Suitcases, Sona Twenty-One Trivia and Sona Back to School. They play like famous TV game shows, but the names, questions, host and sounds are all our own. Each show has its own sound effects.",
  "Every show can have 1 to 4 players, taking turns on the same device. Choose how many when you start a show. Each player signs in with their own profile and password, makes a new profile, or plays as a guest, and everyone's winnings go into their own Sona Bank. In Brain Board, the player in control picks and answers first, and after a miss or a pass the next player may try. In Crowd Favorites, the players make two teams. In Price Party, everyone bids and every player gets a turn on stage. In Million Climb, Back to School and the mini games, each player plays a whole game in turn, and then the standings are read.",
  "Your game is saved after every move. Save and leave takes you back to the list; the game is waiting under Continue on the Shows page, even after you close the app. Guests cannot save a game.",
  "Every show works the same way. Your host reads everything aloud. Choose with the buttons, or press the number keys 1 to 9. When a box to type in appears, type and press Enter. Hear it again repeats what was just said. Save and leave keeps the game for later. Leave and delete this game ends it without keeping any money.",
  "Keys: number keys choose. F1 help. F2 voice on or off. F3 sound effects on or off. F5 or R hear it again. Escape goes back. On Linux, Control plus 1 to 5 opens the tabs.",
  "Levels: every show and mini game has 400 levels, and every level has its own rules and its own goal. Choose a show, and the level you have reached is ready to play. Win it and you go on to the next. You can type the number of any level you have finished to play it again. The questions get harder, the other players get better and the pricing games get closer, a little at a time. Each player's finished levels are kept in their own profile. With more than one player, player 1's levels are the ones you choose from.",
  "The questions: every question is used in only one show. The app remembers which questions each player has heard, and gives you new ones until you have heard them all.",
  "Settings: Quick or Standard changes how long Brain Board, Crowd Favorites and Price Party are. Answers: choose from a list, or type your answers in Brain Board and Crowd Favorites. Typed answers forgive small spelling slips.",
  "Your Sona Bank adds up everything you win, in every show. Badges are given for great moments, like winning a car or the top prize. Nothing is sent anywhere: your profile and winnings stay on this device.",
  "The crowd answers in Crowd Favorites were made up for this game. They are not from a real survey. Prices in Price Party are game prices, close to typical United States store prices, not prices from any store."
].join("\n\n");
