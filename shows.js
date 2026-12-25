// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: the game engine for every show and mini game.
// It has no buttons or windows of its own. Each step returns a "screen":
//   { title, text, choices: [{ label, go }], input: { label, go, number }, sound, sounds, done }
// The Linux app (GTK) and the phone, Windows and web app show it, speak the text,
// and call go() when a choice is made or something is typed.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var APP_NAME = "Sona Game Shows", VERSION = "1.0.0";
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
function screen(title, text, choices, extra) {
  var s = { title: title, text: text, choices: choices || [] };
  for (var k in extra || {}) s[k] = extra[k];
  return s;
}
// How well the other players do: Easy, Medium or Hard.
var SKILL = { Easy: 0.5, Medium: 0.66, Hard: 0.82 };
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
    if (/^\d+$/.test(a)) tol = 0;
    if (lev(t, a) <= tol) return true;
    if (a.length >= 4 && (" " + t + " ").indexOf(" " + a + " ") >= 0) return true;
  }
  return false;
}

// ---- the shows ---------------------------------------------------------------------------------
var SHOWS = [
  { id: "board", title: "Sona Brain Board", about: "Pick a category and a dollar amount, then answer the clue before the other players. Find the hidden Lucky Clues, play the Double Round, and bet on the Last Clue." },
  { id: "crowd", title: "Sona Crowd Favorites", about: "Guess the most popular answers from the Sona crowd. Three strikes and the other team can steal. Win the game to play the Lightning Round for $20,000." },
  { id: "climb", title: "Sona Million Climb", about: "Climb 15 questions up the money ladder to one million dollars. Use your three helps: Remove Two, Ask the Crowd and Call a Friend. Walk away any time." },
  { id: "price", title: "Sona Price Party", about: "Bid on prizes, play a pricing mini game, spin the Big Wheel, then bid on a showcase. Get closest to the real price without going over." },
  { id: "school", title: "Sona Back to School", about: "Answer ten questions from first grade to fifth grade with a classmate by your side. Peek, copy or be saved, then try the million dollar question." }
];
var MINIS = [
  { id: "updown", title: "Up or Down", about: "Four grocery items, each with a wrong price. Say whether the real price is higher or lower." },
  { id: "tags", title: "Three Price Tags", about: "Three rounds. Each time, choose the right price tag out of three." },
  { id: "digits", title: "Digit by Digit", about: "Win a car by choosing each digit of its price, one at a time, from two choices." },
  { id: "target", title: "Shopping Target", about: "Buy groceries until your total is between $20 and $22. Go over and you lose." },
  { id: "bounce", title: "Bounce Board", about: "Win chips by pricing groceries, then drop them down a board of pegs into slots worth up to $10,000." },
  { id: "hiker", title: "Mountain Hiker", about: "Guess three prices. The hiker climbs one step for every 50 cents you are off. Do not let him fall off the mountain." },
  { id: "bargain", title: "Bargain Pick", about: "Four pairs of groceries. Pick the cheaper one in each pair." },
  { id: "lineup", title: "Line Them Up", about: "Put three prizes in order from cheapest to most expensive to win a car." }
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
  ["surfer", "Channel Surfer", "Play all five shows."],
  ["bank", "Big Bank", "Have $1,000,000 in your Sona Bank."]
];
function newRecord() { return { bank: 0, plays: {}, best: {}, wins: {}, badges: [], history: [], minisWon: [] }; }
function fixRecord(r) {
  r = r && typeof r === "object" ? r : {};
  var d = newRecord();
  for (var k in d) if (!(k in r) || typeof r[k] !== typeof d[k] || Array.isArray(d[k]) !== Array.isArray(r[k])) r[k] = d[k];
  return r;
}
function badgeName(id) { for (var i = 0; i < BADGES.length; i++) if (BADGES[i][0] === id) return BADGES[i][1]; return id; }
function giveBadge(rec, id, got) { if (rec.badges.indexOf(id) < 0) { rec.badges.push(id); got.push(id); } }
function today() { var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
// Saves the end of a show and says what it means: the bank, a best score, new badges.
function finishShow(ctx, id, title, amount, won, earned) {
  var r = ctx.rec, got = [];
  r.plays[id] = (r.plays[id] || 0) + 1;
  if (won) r.wins[id] = (r.wins[id] || 0) + 1;
  var best = amount > (r.best[id] || 0);
  if (best) r.best[id] = amount;
  r.bank += Math.max(0, amount);
  r.history.unshift({ date: today(), show: title, amount: Math.max(0, amount), won: !!won });
  if (r.history.length > 100) r.history.length = 100;
  giveBadge(r, "first", got);
  (earned || []).forEach(function (b) { giveBadge(r, b, got); });
  if (SHOWS.every(function (s) { return r.plays[s.id]; })) giveBadge(r, "surfer", got);
  if (MINIS.every(function (m) { return r.minisWon.indexOf(m.id) >= 0; })) giveBadge(r, "minis", got);
  if (r.bank >= 1000000) giveBadge(r, "bank", got);
  if (ctx.save) ctx.save();
  var t = " You take home " + dollars(Math.max(0, amount)) + ". Your Sona Bank now has " + dollars(r.bank) + ".";
  if (best && amount > 0 && r.plays[id] > 1) t += " That's your best ever in " + title + "!";
  if (got.length) t += " New badge" + (got.length > 1 ? "s" : "") + ": " + listAnd(got.map(badgeName)) + "!";
  return { text: t, badges: got };
}
function endScreen(ctx, id, title, amount, won, text, earned, sound) {
  var f = finishShow(ctx, id, title, amount, won, earned);
  var sounds = [[0, sound || (won ? "fanfare" : amount > 0 ? "applause" : "lose")]];
  if (f.badges.length) sounds.push([2400, "badge"]);
  return screen(title + ": the end", text + f.text, [choice("Play " + title + " again", function () { return startShow(id, ctx); })], { done: true, sounds: sounds });
}
function startShow(id, ctx) {
  if (id === "board") return brainBoard(ctx);
  if (id === "crowd") return crowdFavorites(ctx);
  if (id === "climb") return millionClimb(ctx);
  if (id === "price") return priceParty(ctx);
  if (id === "school") return backToSchool(ctx);
  for (var i = 0; i < MINIS.length; i++) if (MINIS[i].id === id) return miniAlone(id, ctx);
  throw new Error("No show called " + id);
}
function rivalNames(ctx, n) { return pickN(ctx.rng, RIVALS, n); }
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
// Sona Brain Board
// =================================================================================================
function brainBoard(ctx) {
  var rng = ctx.rng, skill = SKILL[ctx.level], title = "Sona Brain Board";
  var ncat = ctx.length === "Quick" ? 3 : 5;
  var cats = pickN(rng, BOARD, ncat * 2), finalClue = pick(rng, FINALS);
  var you = { name: "You", score: 0, you: true };
  var names = rivalNames(ctx, 2), players = [you, { name: names[0], score: 0 }, { name: names[1], score: 0 }];
  var round = 1, cells = [], control = 0, earned = [];
  function setRound(r) {
    round = r; cells = [];
    cats.slice((r - 1) * ncat, r * ncat).forEach(function (c) {
      c[1].forEach(function (cl, i) { cells.push({ cat: c[0], clues: c[1], i: i, clue: cl, value: (i + 1) * 200 * r, used: false, lucky: false }); });
    });
    var spots = shuffle(rng, cells.filter(function (c) { return c.i >= 1; })).slice(0, r);
    spots.forEach(function (c) { c.lucky = true; });
  }
  function scores() { return players.map(function (p) { return (p.you ? "You have " : p.name + " has ") + dollars(p.score); }).join(", ") + "."; }
  function left() { return cells.filter(function (c) { return !c.used; }); }
  function chance(c) { return Math.max(0.15, skill - c.i * 0.07); }
  function choicesFor(c) { var others = c.clues.filter(function (x) { return x !== c.clue; }).map(function (x) { return x[1]; }); return shuffle(rng, [c.clue[1]].concat(pickN(rng, others, 3))); }
  function accepted(c) { return c.clue.slice(1); }
  function next(prefix) {
    if (!left().length) {
      if (round === 1) {
        setRound(2);
        var low = players.slice().sort(function (a, b) { return a.score - b.score; })[0];
        control = players.indexOf(low);
        return screen(title, prefix + " That's the end of the first round. " + scores() + " Now the Double Round, where every clue is worth twice as much, and there are two Lucky Clues. The categories are: " + listAnd(cats.slice(ncat).map(function (x) { return x[0]; })) + ". " + (low.you ? "You have the lowest score, so you pick first." : low.name + " has the lowest score, so " + low.name + " picks first."),
          [choice("Start the Double Round", function () { return boardScreen(""); })], { sound: "levelup" });
      }
      return finalIntro(prefix);
    }
    return boardScreen(prefix);
  }
  function boardScreen(prefix) {
    if (control !== 0) {
      var p = players[control], open = left();
      var c = open.slice().sort(function (a, b) { return a.value - b.value; })[rng() < 0.6 ? 0 : Math.floor(rng() * open.length)];
      return play(c, p.name + " picks " + c.cat + " for " + dollars(c.value) + ". ", prefix);
    }
    var opts = left().map(function (c) { return choice(c.cat + ", " + dollars(c.value), function () { return play(c, "You pick " + c.cat + " for " + dollars(c.value) + ". ", ""); }); });
    opts.push(choice("Hear the scores", function () { return boardScreen(scores()); }));
    return screen(title + ", " + (round === 1 ? "first round" : "Double Round"), (prefix ? prefix + " " : "") + "Your pick. " + left().length + " clues left. Choose a category and an amount.", opts);
  }
  function play(c, intro, prefix) {
    c.used = true;
    var p = players[control], lead = (prefix ? prefix + " " : "") + intro;
    if (c.lucky) {
      var most = Math.max(p.score, round * 1000);
      if (p.you) {
        return screen(title + ", Lucky Clue", lead + "It's a Lucky Clue! Only you can answer it, and you choose how much to bet. You have " + dollars(p.score) + ". You can bet from $5 to " + dollars(most) + ". The category is " + c.cat + ".", [], { sound: "lucky",
          input: { label: "Type your bet, from 5 to " + most + ", then press Enter", number: true, go: function (t) {
            var bet = parseInt(String(t).replace(/[^0-9]/g, ""), 10);
            if (!(bet >= 5 && bet <= most)) return screen(title + ", Lucky Clue", "Please bet a number from 5 to " + commas(most) + ".", [], { sound: "wrong", input: this });
            return luckyClue(c, bet);
          } } });
      }
      var bet = Math.max(5, Math.min(most, Math.round((p.score > 0 ? p.score * (0.3 + rng() * 0.5) : 500 + rng() * 500) / 100) * 100));
      var ok = rng() < chance(c);
      p.score += ok ? bet : -bet;
      return next(lead + "It's a Lucky Clue! " + p.name + " bets " + dollars(bet) + ". The clue: " + c.clue[0] + " " + p.name + " says " + (ok ? c.clue[1] : pick(rng, choicesFor(c).filter(function (x) { return x !== c.clue[1]; }))) + ". " + (ok ? "Correct." : "Wrong. The answer was " + c.clue[1] + ".") + " " + scores());
    }
    // Sometimes another player rings in first.
    var first = { Easy: 0, Medium: 0.18, Hard: 0.33 }[ctx.level];
    if (rng() < first) {
      var r = players[1 + Math.floor(rng() * 2)];
      if (rng() < chance(c)) {
        r.score += c.value; control = players.indexOf(r);
        return next(lead + "The clue: " + c.clue[0] + " " + r.name + " rings in first: " + c.clue[1] + ". Correct! " + r.name + " earns " + dollars(c.value) + ".");
      }
      r.score -= c.value;
      return ask(c, lead + "The clue: " + c.clue[0] + " " + r.name + " rings in first and says " + pick(rng, choicesFor(c).filter(function (x) { return x !== c.clue[1]; })) + ". Wrong! Now it's your chance.", [r]);
    }
    return ask(c, lead + "For " + dollars(c.value) + ": " + c.clue[0], []);
  }
  function ask(c, text, tried) {
    function answered(ok) {
      if (ok) { you.score += c.value; control = 0; return next(pick(rng, CHEERS) + " " + c.clue[1] + " is right. You earn " + dollars(c.value) + ". " + scores()); }
      you.score -= c.value;
      return others(c, pick(rng, OOPS) + " That costs you " + dollars(c.value) + ".", tried.concat([you]));
    }
    var parts = answerParts(ctx, choicesFor(c), c.clue[1], accepted(c), function (ok) { return answered(ok); },
      [choice("Pass and let the others try", function () { return others(c, "You pass.", tried.concat([you])); }), choice("Hear the clue again", function () { return ask(c, c.clue[0], tried); })]);
    return screen(title + ": " + c.cat + " for " + dollars(c.value), text + (ctx.answers === "type" ? " Type your answer." : " Choose your answer."), parts.choices, { input: parts.input, sound: "reveal" });
  }
  function others(c, text, tried) {
    var rest = shuffle(rng, players.filter(function (p) { return !p.you && tried.indexOf(p) < 0; }));
    for (var i = 0; i < rest.length; i++) {
      if (rng() < chance(c) * 0.75) {
        rest[i].score += c.value; control = players.indexOf(rest[i]);
        return next(text + " " + rest[i].name + " rings in: " + c.clue[1] + ". Correct! " + scores());
      }
    }
    return next(text + " Nobody else got it. The answer was " + c.clue[1] + ". " + scores());
  }
  function luckyClue(c, bet) {
    function done(ok) {
      you.score += ok ? bet : -bet; control = 0;
      if (ok) earned.push("lucky");
      return next((ok ? pick(rng, CHEERS) + " " + c.clue[1] + " is right! You win " + dollars(bet) + "." : pick(rng, OOPS) + " The answer was " + c.clue[1] + ". You lose " + dollars(bet) + ".") + " " + scores());
    }
    var parts = answerParts(ctx, choicesFor(c), c.clue[1], accepted(c), done, [choice("Hear the clue again", function () { return luckyAgain(); })]);
    function luckyAgain() { return screen(title + ", Lucky Clue", c.clue[0], parts.choices, { input: parts.input }); }
    return screen(title + ", Lucky Clue", "You bet " + dollars(bet) + ". The clue: " + c.clue[0], parts.choices, { input: parts.input, sound: "think" });
  }
  // ---- the Last Clue
  function finalIntro(prefix) {
    var cat = finalClue[0];
    var text = prefix + " That's the end of the Double Round. " + scores() + " Now the Last Clue. The category is " + cat + ".";
    if (you.score <= 0) return finalReveal(text + " You need more than zero dollars to play the Last Clue, so you will watch this one.", null, null);
    return screen(title + ", Last Clue", text + " Bet any amount from zero to " + dollars(you.score) + ".", [], { sound: "think",
      input: { label: "Type your bet, from 0 to " + you.score + ", then press Enter", number: true, go: function (t) {
        var bet = parseInt(String(t).replace(/[^0-9]/g, ""), 10);
        if (!(bet >= 0 && bet <= you.score)) return screen(title + ", Last Clue", "Please bet a number from 0 to " + commas(you.score) + ".", [], { sound: "wrong", input: this });
        var opts = shuffle(rng, [finalClue[2]].concat(finalClue[3])), acc = [finalClue[2]].concat(finalClue.slice(4));
        var parts = answerParts(ctx, opts, finalClue[2], acc, function (ok, said) { return finalReveal("", bet, ok, said); });
        return screen(title + ", Last Clue", "You bet " + dollars(bet) + ". The Last Clue, in " + cat + ": " + finalClue[1] + " Take your time.", parts.choices, { input: parts.input, sound: "think" });
      } } });
  }
  function finalReveal(text, bet, ok) {
    var lines = [];
    if (bet !== null) { you.score += ok ? bet : -bet; lines.push("You " + (ok ? "got it right, and win " : "missed it, and lose ") + dollars(bet) + "."); }
    var lead = Math.max.apply(null, players.map(function (p) { return p.score; }));
    players.forEach(function (p) {
      if (p.you || p.score <= 0) return;
      var second = Math.max.apply(null, players.filter(function (q) { return q !== p; }).map(function (q) { return q.score; }));
      var w = p.score === lead ? Math.min(p.score, Math.max(0, second * 2 - p.score + 100)) : Math.min(p.score, Math.round(p.score * (0.4 + rng() * 0.6)));
      var right = rng() < skill * 0.8;
      p.score += right ? w : -w;
      lines.push(p.name + " bet " + dollars(w) + " and was " + (right ? "right." : "wrong."));
    });
    var top = Math.max.apply(null, players.map(function (p) { return p.score; }));
    var won = you.score === top && you.score > 0;
    var amount = Math.max(0, you.score);
    if (won) earned.push("boardwin");
    var winner = won ? "You are the Brain Board champion!" : players.filter(function (p) { return p.score === top; })[0].name + " wins the game.";
    return endScreen(ctx, "board", title, amount, won, (text ? text + " " : "") + "The answer was " + finalClue[2] + ". " + lines.join(" ") + " Final scores: " + scores() + " " + winner, earned, won ? "fanfare" : "applause");
  }
  setRound(1);
  control = 0;
  return screen(title, "Welcome to " + title + "! I'm your host, " + HOST + ". Today you play against " + players[1].name + " and " + players[2].name + ". Pick a category and an amount, and answer the clue. A wrong answer takes the money away, so you may pass. Two Lucky Clues are hidden on the boards. The first round categories are: " + listAnd(cats.slice(0, ncat).map(function (x) { return x[0]; })) + ". You pick first.",
    [choice("Let's play", function () { return boardScreen(""); })], { sound: "fanfare" });
}

// =================================================================================================
// Sona Crowd Favorites
// =================================================================================================
function crowdFavorites(ctx) {
  var rng = ctx.rng, skill = SKILL[ctx.level], title = "Sona Crowd Favorites";
  var mults = ctx.length === "Quick" ? [1, 1, 2] : [1, 1, 2, 3];
  var qs = shuffle(rng, SURVEYS), qi = 0, roundNo = 0, earned = [];
  var mine = { name: "your team", score: 0 }, theirs = { name: pick(rng, TEAMS), score: 0 };
  var partner = pick(rng, RIVALS);
  function tally() { return "Your team has " + mine.score + " points. " + theirs.name + " has " + theirs.score + "."; }
  function findAnswer(q, typed) { for (var i = 0; i < q[1].length; i++) if (matches(typed, [q[1][i][0]].concat(q[1][i].slice(2)))) return i; return -1; }
  function options(q, revealed) {
    var real = q[1].map(function (a) { return a[0]; }), all = shuffle(rng, real.concat(q[2]));
    return all.filter(function (x) { return !revealed || real.indexOf(x) < 0 || !revealed[real.indexOf(x)]; });
  }
  function rivalGuess(q, revealed) {
    var open = []; for (var i = 0; i < q[1].length; i++) if (!revealed[i]) open.push(i);
    if (!open.length) return -1;
    var p = skill * (0.55 + 0.45 * open.length / q[1].length);
    if (rng() >= p) return -1;
    return rng() < 0.6 ? open[0] : pick(rng, open);
  }
  function boardText(q, revealed) {
    var shown = [], hidden = 0;
    q[1].forEach(function (a, i) { if (revealed[i]) shown.push("number " + (i + 1) + ", " + a[0] + ", " + a[1]); else hidden++; });
    return (shown.length ? "On the board: " + shown.join("; ") + "." : "Nothing is on the board yet.") + (hidden ? " " + hidden + " answer" + (hidden > 1 ? "s are" : " is") + " still hidden." : "");
  }
  function revealAll(q) { return "Here is the whole board: " + q[1].map(function (a, i) { return (i + 1) + ", " + a[0] + ", " + a[1]; }).join("; ") + "."; }
  function startRound() {
    if (roundNo >= mults.length) return gameOver();
    var q = qs[qi++], m = mults[roundNo++], revealed = q[1].map(function () { return false; });
    var intro = "Round " + roundNo + (m > 1 ? ", where points count " + (m === 2 ? "double" : "triple") : "") + ". " + q[1].length + " answers are on the board. We asked the Sona crowd: " + q[0];
    var rivalFirst = rng() < { Easy: 0.15, Medium: 0.35, Hard: 0.5 }[ctx.level];
    var rg = rivalGuess(q, revealed);
    function faceoff(myIdx, said) {
      var text = "";
      if (myIdx >= 0) { revealed[myIdx] = true; text = "You said " + said + ". It's on the board, number " + (myIdx + 1) + ", worth " + q[1][myIdx][1] + "."; }
      else text = "You said " + said + ". Sorry, that's not on the board.";
      var bank = myIdx >= 0 ? q[1][myIdx][1] : 0;
      if (rg >= 0 && !revealed[rg]) { revealed[rg] = true; bank += q[1][rg][1]; text += " " + theirs.name + " said " + q[1][rg][0] + ", number " + (rg + 1) + "."; }
      else if (rg >= 0) text += " " + theirs.name + " said the same answer.";
      else text += " " + theirs.name + " said " + pick(rng, q[2]) + ", which is not on the board.";
      var youWin = (myIdx >= 0 && (rg < 0 || myIdx <= rg)) || (myIdx < 0 && rg < 0);
      if (youWin) return guessLoop(q, m, revealed, bank, 0, text + " Your team plays this round!");
      return rivalPlays(q, m, revealed, bank, text + " " + theirs.name + " had the higher answer, so they play this round.");
    }
    var lead = intro + (rivalFirst && rg >= 0 ? " " + theirs.name + " rang in first." : "") + " Give your best answer.";
    var opts = ctx.answers === "type" ? [] : options(q, null).map(function (o) { return choice(o, function () { return faceoff(findAnswer(q, o), o); }); });
    var inp = ctx.answers === "type" ? { label: "Type your answer, then press Enter", go: function (t) { return faceoff(findAnswer(q, t), t); } } : null;
    var again = choice("Hear the question again", function () { return screen(title + ", round " + roundNo, q[0], opts.concat([again]), { input: inp }); });
    return screen(title + ", round " + roundNo, lead, opts.concat([again]), { sound: "reveal", input: inp });
  }
  function guessLoop(q, m, revealed, bank, strikes, text) {
    if (revealed.every(Boolean)) return roundWin(mine, q, m, bank, text + " You found every answer!", true);
    function guess(typed) {
      var i = findAnswer(q, typed);
      if (i >= 0 && !revealed[i]) {
        revealed[i] = true; bank += q[1][i][1];
        return guessLoopS(q, m, revealed, bank, strikes, "Yes! " + cap(q[1][i][0]) + " is number " + (i + 1) + ", worth " + q[1][i][1] + ".", "right");
      }
      if (i >= 0 && ctx.level === "Easy") return guessLoopS(q, m, revealed, bank, strikes, cap(q[1][i][0]) + " is already on the board. Try another answer; no strike this time.", "click");
      strikes++;
      var why = i >= 0 ? cap(typed) + " was already on the board." : "Sorry, " + typed + " is not on the board.";
      if (strikes >= 3) return steal(q, m, revealed, bank, why + " That's three strikes!");
      return guessLoopS(q, m, revealed, bank, strikes, why + " Strike " + strikes + ".", "buzz");
    }
    var info = boardText(q, revealed) + " Strikes: " + strikes + ". Points in the bank: " + bank + ".";
    var opts = ctx.answers === "type" ? [] : options(q, revealed).map(function (o) { return choice(o, function () { return guess(o); }); });
    opts.push(choice("Hear the board and the question", function () { return guessLoopS(q, m, revealed, bank, strikes, q[0], null); }));
    return screen(title + ", your team's turn", (text ? text + " " : "") + info + " Give another answer.", opts,
      { input: ctx.answers === "type" ? { label: "Type an answer, then press Enter", go: guess } : null });
  }
  function guessLoopS(q, m, revealed, bank, strikes, text, sound) { var s = guessLoop(q, m, revealed, bank, strikes, text); if (sound) s.sound = sound; return s; }
  function steal(q, m, revealed, bank, text) {
    var g = rivalGuess(q, revealed);
    if (g >= 0) { revealed[g] = true; return roundWin(theirs, q, m, bank + q[1][g][1], text + " " + theirs.name + " gets one guess to steal. They say " + q[1][g][0] + ". It's on the board! They steal the points."); }
    return roundWin(mine, q, m, bank, text + " " + theirs.name + " gets one guess to steal. They say " + pick(rng, q[2]) + ". Not on the board! Your team keeps the points.");
  }
  function rivalPlays(q, m, revealed, bank, text) {
    var strikes = 0, said = [];
    while (strikes < 3 && !revealed.every(Boolean)) {
      var g = rivalGuess(q, revealed);
      if (g >= 0) { revealed[g] = true; bank += q[1][g][1]; said.push(q[1][g][0] + ", yes"); }
      else { strikes++; said.push(pick(rng, q[2]) + ", strike " + strikes); }
    }
    text += " They guess: " + said.join("; ") + ".";
    if (strikes < 3) return roundWin(theirs, q, m, bank, text + " They found every answer.");
    function stealTry(typed) {
      var i = findAnswer(q, typed);
      if (i >= 0 && !revealed[i]) { revealed[i] = true; return roundWin(mine, q, m, bank + q[1][i][1], "You said " + typed + ". It's on the board, number " + (i + 1) + "! Your team steals the points!", false, "right"); }
      return roundWin(theirs, q, m, bank, "You said " + typed + ". " + (i >= 0 ? "That was already on the board." : "Sorry, that's not on the board.") + " " + theirs.name + " keeps the points.", false, "buzz");
    }
    var opts = ctx.answers === "type" ? [] : options(q, revealed).map(function (o) { return choice(o, function () { return stealTry(o); }); });
    return screen(title + ", steal!", text + " Three strikes! Your team gets one guess to steal " + bank + " points. " + boardText(q, revealed) + " The question was: " + q[0], opts,
      { sound: "buzz", input: ctx.answers === "type" ? { label: "Type your steal answer, then press Enter", go: stealTry } : null });
  }
  function roundWin(team, q, m, bank, text, sweep, sound) {
    var pts = bank * m; team.score += pts;
    if (sweep) earned.push("sweep");
    var t = text + " " + (team === mine ? "Your team wins " : theirs.name + " wins ") + pts + " points" + (m > 1 ? ", " + (m === 2 ? "doubled" : "tripled") : "") + ". " + revealAll(q) + " " + tally();
    return screen(title, t, [choice(roundNo >= mults.length ? "See who won" : "Next round", startRound)], { sound: sound || (team === mine ? "cheer" : "aww") });
  }
  function gameOver() {
    if (mine.score > theirs.score || (mine.score === theirs.score && rng() < 0.5)) {
      earned.push("crowdwin");
      return screen(title, "Your team wins the game with " + mine.score + " points! " + theirs.name + " had " + theirs.score + ". You win " + dollars(mine.score) + ", and now it's the Lightning Round! You answer five quick questions, then your teammate " + partner + " answers the same five without hearing yours. Get 200 points together to win $20,000.",
        [choice("Start the Lightning Round", function () { return lightning(); })], { sound: "fanfare" });
    }
    return endScreen(ctx, "crowd", title, Math.round(mine.score / 2), false, theirs.name + " wins the game, " + theirs.score + " to " + mine.score + ". Thanks for playing! You still win a dollar for every two points.", earned);
  }
  function lightning() {
    var lq = qs.slice(qi, qi + 5), mineIdx = [], i = 0, total = 0, said = [];
    function ask() {
      var q = lq[i];
      function answer(typed) {
        var k = findAnswer(q, typed); mineIdx.push(k);
        var pts = k >= 0 ? q[1][k][1] : 0; total += pts;
        said.push(typed + ", " + pts); i++;
        if (i < 5) { var s = ask(); s.sound = pts ? "reveal" : "buzz"; return s; }
        return partnerTurn();
      }
      var opts = ctx.answers === "type" ? [] : shuffle(rng, q[1].slice(0, 4).map(function (a) { return a[0]; }).concat(q[2].slice(0, 2))).map(function (o) { return choice(o, function () { return answer(o); }); });
      return screen(title + ", Lightning Round", "Question " + (i + 1) + " of 5: " + q[0], opts, { input: ctx.answers === "type" ? { label: "Type your answer, then press Enter", go: answer } : null });
    }
    function partnerTurn() {
      var lines = [], ptotal = 0;
      lq.forEach(function (q, n) {
        var k = -1;
        if (rng() < skill) { var open = q[1].map(function (_, j) { return j; }).filter(function (j) { return j !== mineIdx[n]; }); k = rng() < 0.55 ? open[0] : pick(rng, open); }
        var pts = k >= 0 ? q[1][k][1] : 0; ptotal += pts;
        lines.push(k >= 0 ? q[1][k][0] + ", " + pts : pick(rng, q[2]) + ", 0");
      });
      var sum = total + ptotal, win = sum >= 200, prize = win ? 20000 : sum * 5;
      if (win) earned.push("lightning");
      var text = "Your answers: " + said.join("; ") + ". That's " + total + " points. " + partner + "'s answers: " + lines.join("; ") + ". That's " + ptotal + ". Together, " + sum + " points! " +
        (win ? "You did it! You win the $20,000 Lightning prize!" : "So close! You needed 200. You still win $5 for every point, " + dollars(prize) + ".");
      return endScreen(ctx, "crowd", title, mine.score + prize, true, text, earned, win ? "fanfare" : "applause");
    }
    return ask();
  }
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". Today your team plays against " + theirs.name + ". We asked the Sona crowd some questions, and you guess their most popular answers. The top answers are worth the most points. These answers were made up for the game; they are not from a real survey. " + mults.length + " rounds; the last ones count extra. Ready?",
    [choice("Let's play", startRound)], { sound: "fanfare" });
}

// =================================================================================================
// Sona Million Climb
// =================================================================================================
var LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
function millionClimb(ctx) {
  var rng = ctx.rng, title = "Sona Million Climb", level = 0, helps = { remove: true, crowd: true, call: true }, earned = [];
  var bands = CLIMB.map(function (b) { return shuffle(rng, b); });
  var tune = { Easy: 0.08, Medium: 0, Hard: -0.08 }[ctx.level];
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
    var raw = bands[Math.floor(level / 3)].pop();
    var q = { q: raw[0], right: raw[1], opts: shuffle(rng, raw.slice(1)) };
    var s = question(q, [], "");
    s.text = prefix + " " + s.text;
    s.sounds = [[0, "right"], [900, level >= 10 ? "think" : "reveal"]];
    return s;
  }
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". Fifteen questions stand between you and one million dollars. Reach $1,000 and $32,000 and that money is safe. You have three helps: Remove Two, Ask the Crowd and Call a Friend, each once. You can walk away at any time. Ready to climb?",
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
  var rng = ctx.rng, lv = ctx.level, info = MINIS.filter(function (m) { return m.id === id; })[0], title = info.title;
  var prizeItem = pick(rng, PRIZES), trip = pick(rng, TRIPS), car = pick(rng, CARS), carP = carPrice(rng, car);
  function lose(text) { return done(false, 0, text, []); }
  if (id === "updown") {
    var items = pickN(rng, SMALL, 4), i = 0, right = 0, need = lv === "Easy" ? 3 : 4;
    var shown = items.map(function (it) { var f = rng() < 0.5 ? 0.6 + rng() * 0.25 : 1.15 + rng() * 0.35; return Math.max(0.19, Math.round(it[1] * f * 100) / 100); });
    var step = function (text) {
      var it = items[i], up = function (sayUp) {
        var ok = sayUp === (it[1] > shown[i]); if (ok) right++;
        var t = (ok ? "Right! " : "No. ") + "The real price of " + it[0] + " is " + cents(it[1]) + ". ";
        i++;
        if (i < 4) { var s = step(t); s.sound = ok ? "right" : "wrong"; return s; }
        return right >= need ? done(true, prizeItem[1], t + "You got " + right + " of 4! You win " + prizeItem[0] + ", worth " + dollars(prizeItem[1]) + "!", []) : lose(t + "You got " + right + " of 4, and you needed " + need + ".");
      };
      return screen(title, (text || "") + "Item " + (i + 1) + " of 4: " + it[0] + ". The tag says " + cents(shown[i]) + ". Is the real price higher or lower?",
        [choice("Higher", function () { return up(true); }), choice("Lower", function () { return up(false); })]);
    };
    return step("Play " + title + " for " + prizeItem[0] + "! Get " + need + " of 4 right. ");
  }
  if (id === "tags") {
    var things = pickN(rng, PRIZES.filter(function (p) { return p !== prizeItem; }), 3), k = 0, good = 0, needT = lv === "Hard" ? 3 : 2;
    var round = function (text) {
      var it = things[k], a = it[1], fake = shuffle(rng, [0.62, 0.78, 1.25, 1.45]).slice(0, 2).map(function (f) { return Math.round(a * f / 5) * 5; });
      var tags = shuffle(rng, [a].concat(fake));
      return screen(title, (text || "") + "Round " + (k + 1) + " of 3: " + it[0] + ". Which is the right price tag?", tags.map(function (t) {
        return choice(dollars(t), function () {
          var ok = t === a; if (ok) good++; k++;
          var msg = (ok ? "Yes! " : "Sorry. ") + "The real price is " + dollars(a) + ". ";
          if (k < 3) { var s = round(msg); s.sound = ok ? "right" : "wrong"; return s; }
          return good >= needT ? done(true, prizeItem[1], msg + "You got " + good + " right! You win " + prizeItem[0] + "!", []) : lose(msg + "You got " + good + " right, and needed " + needT + ".");
        });
      }));
    };
    return round("Play " + title + " for " + prizeItem[0] + ", worth " + dollars(prizeItem[1]) + "! Get " + needT + " of 3 right. ");
  }
  if (id === "digits") {
    var ds = String(carP).split(""), pos = 1, misses = 0, allowed = { Easy: 2, Medium: 1, Hard: 0 }[lv];
    var shownD = function () { return "$" + ds.map(function (d, j) { return j < pos ? d : "blank"; }).join(" "); };
    var dstep = function (text) {
      var r = ds[pos], o; do { o = String(ri(rng, 0, 9)); } while (o === r);
      var pair = rng() < 0.5 ? [r, o] : [o, r];
      return screen(title, (text || "") + "The price so far: " + shownD() + ". Which is digit number " + (pos + 1) + "?", pair.map(function (d) {
        return choice(d, function () {
          var ok = d === r; if (!ok) misses++; pos++;
          var msg = (ok ? "Yes, " : "No, it's ") + r + ". ";
          if (misses > allowed) return lose(msg + "That's too many misses. The car cost " + dollars(carP) + ".");
          if (pos >= ds.length) return done(true, carP, msg + "That's the whole price, " + dollars(carP) + "! You win " + car[0] + "!", ["car"]);
          var s = dstep(msg); s.sound = ok ? "right" : "wrong"; return s;
        });
      }));
    };
    return dstep("Play " + title + " for " + car[0] + "! The first digit is " + ds[0] + ". " + (allowed ? "You may miss " + allowed + " time" + (allowed > 1 ? "s" : "") + "." : "You can't miss even once.") + " ");
  }
  if (id === "target") {
    var shelf = pickN(rng, SMALL.filter(function (s) { return s[1] >= 1.5 && s[1] <= 7; }), 5), total = 0, lo = 20, hi = lv === "Easy" ? 23 : 22;
    var shop = function (text) {
      var left = shelf.filter(function (s) { return !s.bought; });
      if (!left.length) return lose((text || "") + "The shelf is empty and your total is only " + cents(total) + ".");
      return screen(title, (text || "") + "Your total is " + cents(total) + ". Choose an item to buy.", left.map(function (it) {
        return choice(cap(it[0]), function () {
          return screen(title, "How many of " + it[0] + "?", [1, 2, 3].map(function (n) {
            return choice(String(n), function () {
              it.bought = true; total = Math.round((total + it[1] * n) * 100) / 100;
              var msg = n + " of " + it[0] + " at " + cents(it[1]) + " each comes to " + cents(it[1] * n) + ". ";
              if (total > hi) return lose(msg + "Your total is " + cents(total) + ". That's over " + dollars(hi) + "!");
              if (total >= lo) return done(true, trip[1], msg + "Your total is " + cents(total) + ". Right on target! You win " + trip[0] + "!", []);
              var s = shop(msg); s.sound = "cash"; return s;
            });
          }));
        });
      }));
    };
    shelf = shelf.map(function (s) { return [s[0], s[1]]; });
    return shop("Play " + title + " for " + trip[0] + "! Buy groceries, one kind at a time, until your total is between $20 and " + dollars(hi) + ". You learn each price after you buy. ");
  }
  if (id === "bounce") {
    var SLOTS = [100, 500, 1000, 0, 10000, 0, 1000, 500, 100], chips = 1, q = 0, gro = pickN(rng, SMALL, 4), cash = 0, dropped = 0, topHit = false;
    var price = function (text) {
      if (q >= 4) return dropScreen(text + "You have " + chips + " chip" + (chips > 1 ? "s" : "") + " to drop! ");
      var it = gro[q], fake = Math.max(0.19, Math.round(it[1] * (rng() < 0.5 ? 0.7 : 1.35) * 100) / 100), two = shuffle(rng, [it[1], fake]);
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
      if (dropped >= chips) return done(cash > 0, cash, t + "That was your last chip. You win " + dollars(cash) + "!", topHit ? ["topslot"] : []);
      var s = dropScreen(t); s.sounds = sounds; return s;
    };
    return price("Play " + title + "! You start with one chip. Price four groceries to earn up to four more. ");
  }
  if (id === "hiker") {
    var hItems = pickN(rng, SMALL, 3), h = 0, steps = 0, cliff = { Easy: 30, Medium: 25, Hard: 20 }[lv];
    var hstep = function (text) {
      var it = hItems[h];
      return screen(title, (text || "") + "The hiker is on step " + steps + " of " + cliff + ". Item " + (h + 1) + " of 3: " + it[0] + ". What does it cost?", [],
        { input: { label: "Type the price in dollars and cents, like 3.49, then press Enter", number: true, go: function (t) {
          var g = centsFrom(t);
          if (isNaN(g)) return screen(title, "Please type a price, like 3.49.", [], { sound: "wrong", input: this });
          var off = Math.abs(g - it[1]), n = Math.round(off * 2); steps += n; h++;
          var msg = "The real price is " + cents(it[1]) + ". You were off by " + cents(off) + ", so the hiker climbs " + n + " step" + (n === 1 ? "" : "s") + ". ";
          var snd = []; for (var j = 0; j < Math.min(n, 12); j++) snd.push([j * 110, "step"]);
          if (steps > cliff) { var l = lose(msg + "Oh no! At step " + steps + ", the hiker slips off the edge of the mountain!"); l.sounds = (l.sounds || []).concat([[0, "fall"]]); return l; }
          if (h >= 3) return done(true, trip[1], msg + "The hiker is safe at step " + steps + "! You win " + trip[0] + "!", []);
          var s = hstep(msg); s.sounds = snd; return s;
        } } });
    };
    return hstep("Play " + title + " for " + trip[0] + "! The mountain has " + cliff + " steps. For every 50 cents you are off, the hiker climbs one step. If he goes past step " + cliff + ", he falls. ");
  }
  if (id === "bargain") {
    var pool = shuffle(rng, SMALL), pairs = [];
    for (var n = 0; pairs.length < 4 && n < pool.length - 1; n += 2) if (Math.abs(pool[n][1] - pool[n + 1][1]) >= 0.4) pairs.push([pool[n], pool[n + 1]]);
    var b = 0, bgood = 0, bneed = lv === "Easy" ? 3 : 4;
    var bstep = function (text) {
      var pr = pairs[b];
      return screen(title, (text || "") + "Pair " + (b + 1) + " of 4. Which is cheaper: " + pr[0][0] + ", or " + pr[1][0] + "?", pr.map(function (it) {
        return choice(cap(it[0]), function () {
          var cheap = pr[0][1] < pr[1][1] ? pr[0] : pr[1], ok = it === cheap; if (ok) bgood++; b++;
          var msg = (ok ? "Yes! " : "No. ") + cap(pr[0][0]) + " is " + cents(pr[0][1]) + " and " + pr[1][0] + " is " + cents(pr[1][1]) + ". ";
          if (b < 4) { var s = bstep(msg); s.sound = ok ? "right" : "wrong"; return s; }
          return bgood >= bneed ? done(true, prizeItem[1], msg + "You got " + bgood + " of 4! You win " + prizeItem[0] + "!", []) : lose(msg + "You got " + bgood + " of 4, and needed " + bneed + ".");
        });
      }));
    };
    return bstep("Play " + title + " for " + prizeItem[0] + "! Get " + bneed + " of 4 right. ");
  }
  if (id === "lineup") {
    var three; do { three = pickN(rng, PRIZES, 3); three.sort(function (x, y) { return x[1] - y[1]; }); } while (three[1][1] < three[0][1] * 1.15 || three[2][1] < three[1][1] * 1.15);
    var tries = { Easy: 3, Medium: 2, Hard: 1 }[lv], tryNo = 0;
    var order = function (chosen, text) {
      var rest = shuffle(rng, three.filter(function (x) { return chosen.indexOf(x) < 0; }));
      if (rest.length === 1) {
        chosen = chosen.concat(rest); tryNo++;
        var inPlace = chosen.filter(function (x, j) { return x === three[j]; }).length;
        if (inPlace === 3) return done(true, carP, "Cheapest to most expensive: " + three.map(function (x) { return x[0] + ", " + dollars(x[1]); }).join("; ") + ". Perfect! You win " + car[0] + ", worth " + dollars(carP) + "!", ["car"]);
        if (tryNo >= tries) return lose(inPlace + " of 3 in the right place. The right order was: " + three.map(function (x) { return x[0] + ", " + dollars(x[1]); }).join("; ") + ".");
        var s = order([], inPlace + " of 3 are in the right place. Try again. "); s.sound = "wrong"; return s;
      }
      var which = chosen.length === 0 ? "cheapest" : "next cheapest";
      return screen(title, (text || "") + "Which is the " + which + "?", rest.map(function (x) { return choice(cap(x[0]), function () { return order(chosen.concat([x]), ""); }); }));
    };
    return order([], "Play " + title + " for " + car[0] + "! Put these three prizes in order, cheapest first: " + listAnd(three.slice().sort(function () { return rng() - 0.5; }).map(function (x) { return x[0]; })) + ". You have " + tries + " tr" + (tries > 1 ? "ies" : "y") + ". ");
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

function priceParty(ctx) {
  var rng = ctx.rng, skill = SKILL[ctx.level], title = "Sona Price Party";
  var segments = ctx.length === "Quick" ? 1 : 2, seg = 0, winnings = 0, won = [], earned = [], played = [];
  var rivals = rivalNames(ctx, 3), items = shuffle(rng, PRIZES), ii = 0;
  function rivalBid(price, taken) {
    var spread = { Easy: 0.5, Medium: 0.35, Hard: 0.2 }[ctx.level], b = Math.max(1, Math.round(price * (1 - spread + rng() * spread * 2) / 10) * 10);
    while (taken.indexOf(b) >= 0) b++;
    return b;
  }
  function bidding(tries, text) {
    var item = items[ii++], price = item[1], pos = ri(rng, 0, 3), bids = [], order = [];
    for (var k = 0; k < 4; k++) order.push(k === pos ? null : rivals[k < pos ? k : k - 1]);
    function rivalsUntil(stop) {
      var said = [];
      for (var k = bids.length; k < stop; k++) {
        var b;
        if (k === 3 && rng() < skill * 0.5) b = Math.max.apply(null, bids.map(function (x) { return x[1]; })) + 1;
        else b = rivalBid(price, bids.map(function (x) { return x[1]; }));
        bids.push([order[k], b]); said.push(order[k] + " bids " + dollars(b));
      }
      return said;
    }
    var before = rivalsUntil(pos);
    var lead = (text ? text + " " : "") + "Here's the next prize up for bids: " + item[0] + "! " + (before.length ? before.join(", ") + ". " : "You bid first. ") + "What's your bid, in whole dollars?";
    function result(mine) {
      bids.push([null, mine]);
      var after = rivalsUntil(4);
      var under = bids.filter(function (b) { return b[1] <= price; });
      var t = (after.length ? after.join(", ") + ". " : "") + "The real price is " + dollars(price) + ". ";
      if (!under.length) {
        ii--;
        return screen(title, t + "Everyone bid too much! Let's bid again on the same prize, and this time go lower than " + dollars(Math.min.apply(null, bids.map(function (b) { return b[1]; }))) + ".", [choice("Bid again", function () { return bidding(tries, ""); })], { sound: "aww" });
      }
      var best = under.sort(function (a, b) { return b[1] - a[1]; })[0];
      if (best[0] === null) {
        var bonus = mine === price ? 500 : 0;
        winnings += price + bonus; won.push(item[0]);
        if (bonus) earned.push("exact");
        return screen(title, t + "You win " + item[0] + "!" + (bonus ? " And you bid the exact price, so here's a $500 bonus!" : "") + " Come on up to play a pricing game!", [choice("Play the pricing game", function () { return playMini(); })], { sounds: [[0, "cheer"], [600, "cash"]] });
      }
      if (tries >= 3) return screen(title, t + best[0] + " wins that one. But you have been such a good sport that the crowd wants you up here anyway! Come on up and play a pricing game!", [choice("Play the pricing game", function () { return playMini(); })], { sound: "cheer" });
      return bidding(tries + 1, t + best[0] + " wins " + item[0] + ".");
    }
    return screen(title + ", bidding row", lead, [choice("Hear the bids again", function () { return screen(title, "The prize: " + item[0] + ". Bids so far: " + (bids.length ? bids.map(function (b) { return (b[0] || "you") + ", " + dollars(b[1]); }).join("; ") : "none") + ".", [], { input: inp }); })], {
      sound: "bid", input: (inp = { label: "Type your bid in whole dollars, then press Enter", number: true, go: function (t) {
        var b = bidFrom(t);
        if (isNaN(b)) return screen(title, "Please type a bid in whole dollars, like 450.", [], { sound: "wrong", input: inp });
        if (bids.some(function (x) { return x[1] === b; })) return screen(title, "Someone already bid " + dollars(b) + ". Please bid a different amount.", [], { sound: "wrong", input: inp });
        return result(b);
      } }) });
    var inp;
  }
  function playMini() {
    var left = MINIS.filter(function (m) { return played.indexOf(m.id) < 0; }), m = pick(rng, left);
    played.push(m.id);
    return screen(title, "Your pricing game is " + m.title + "! " + m.about, [choice("Start " + m.title, function () {
      return miniGame(m.id, ctx, function (ok, amount, text, extra) {
        if (ok) { winnings += amount; if (ctx.rec.minisWon.indexOf(m.id) < 0) ctx.rec.minisWon.push(m.id); }
        earned = earned.concat(extra || []);
        seg++;
        var after = " Your winnings so far: " + dollars(winnings) + ".";
        if (seg < segments) return screen(title, text + after, [choice("Back to the bidding row", function () { return bidding(1, ""); })], { sound: ok ? "fanfare" : "aww" });
        return screen(title, text + after + " Now it's time to spin the Big Wheel!", [choice("Go to the Big Wheel", wheel)], { sound: ok ? "fanfare" : "aww" });
      });
    })], { sound: "lucky" });
  }
  // ---- the Big Wheel
  var WHEEL = [15, 80, 35, 60, 20, 40, 75, 55, 95, 50, 85, 30, 65, 10, 45, 70, 25, 90, 5, 100];
  function spin() { return WHEEL[Math.floor(rng() * WHEEL.length)]; }
  function wheel() {
    var who = shuffle(rng, [null, rivals[0], rivals[1]]), results = [], i = 0, text = "Three players spin the Big Wheel. Get closest to one dollar without going over. Spin once or twice. Hit one dollar exactly for a $1,000 bonus! ";
    function best() { var ok = results.filter(function (r) { return r[1] <= 100; }); return ok.length ? Math.max.apply(null, ok.map(function (r) { return r[1]; })) : 0; }
    function nextPlayer(t) {
      if (i >= 3) return wheelEnd(t);
      var p = who[i];
      if (p === null) return yourSpin(t, 0, 1);
      var a = spin(), tot = a, s = t + p + " spins " + wheelText(a);
      if (a < 100 && (a < 65 || a < best())) { var b = spin(); tot = a + b; s += ", spins again, " + wheelText(b) + ", for " + (tot > 100 ? "a total over one dollar. Too much!" : "a total of " + wheelText(tot) + "."); }
      else s += " and stays.";
      results.push([p, tot]); i++;
      return nextPlayer(s + " ");
    }
    function yourSpin(t, have, n) {
      return screen(title + ", Big Wheel", t + (have ? "" : "Your turn! ") + "Pull the wheel for spin " + n + ".", [choice("Spin the wheel", function () {
        var v = spin(), tot = have + v, snd = [[0, "wheel"]];
        if (n === 1 && tot < 100) {
          var s = screen(title + ", Big Wheel", "The wheel slows down... " + wheelText(v) + "! " + (best() ? "The best so far is " + wheelText(best()) + ". " : "") + "Spin again, or stay with " + wheelText(tot) + "?", [
            choice("Spin again", function () { return yourSpin("", tot, 2); }), choice("Stay with " + wheelText(tot), function () { results.push([null, tot]); i++; return nextPlayer("You stay with " + wheelText(tot) + ". "); })]);
          s.sounds = snd; return s;
        }
        results.push([null, tot]); i++;
        var msg = "The wheel slows down... " + wheelText(v) + "! " + (tot > 100 ? "That's over one dollar. Too much! " : "Your total is " + wheelText(tot) + ". ");
        var nx = nextPlayer(msg); nx.sounds = snd.concat(tot === 100 ? [[2200, "fanfare"]] : []); return nx;
      })]);
    }
    function wheelEnd(t) {
      var b = best(), top = results.filter(function (r) { return r[1] === b; }), mine = results.filter(function (r) { return r[0] === null; })[0][1];
      if (mine === 100) { winnings += 1000; earned.push("wheel"); t += "You spun exactly one dollar! That's a $1,000 bonus! "; }
      if (top.length > 1 && top.some(function (r) { return r[0] === null; })) {
        var tie; do { tie = top.map(function (r) { return [r[0], spin()]; }); } while (tie.filter(function (r) { return r[1] === Math.max.apply(null, tie.map(function (x) { return x[1]; })); }).length > 1);
        var tb = Math.max.apply(null, tie.map(function (x) { return x[1]; })), win = tie.filter(function (r) { return r[1] === tb; })[0][0];
        t += "It's a tie! One spin each: " + tie.map(function (r) { return (r[0] || "you") + ", " + wheelText(r[1]); }).join("; ") + ". ";
        top = [[win, b]];
      }
      if (b > 0 && top[0][0] === null) return screen(title, t + "You win the Big Wheel and go on to the Showcase!", [choice("Go to the Showcase", showcase)], { sound: "cheer" });
      var w = top.length ? top[0][0] : null;
      return endScreen(ctx, "price", title, winnings, false, t + (w ? w + " wins the Big Wheel and goes to the Showcase." : "Everyone went over!") + " Your day ends here. You won: " + (won.length ? listAnd(won) + ", " : "") + "for a total of " + dollars(winnings) + ".", earned, winnings ? "applause" : "aww");
    }
    return nextPlayer(text);
  }
  // ---- the Showcase
  function showcase() {
    var rival = rivals[0];
    function make() {
      var a = pickN(rng, PRIZES, 2), t = pick(rng, TRIPS), parts = [[a[0][0], a[0][1]], [a[1][0], a[1][1]], [t[0], t[1]]];
      if (rng() < 0.5) { var c = pick(rng, CARS); parts.push([c[0], carPrice(rng, c)]); }
      return { parts: parts, total: parts.reduce(function (s, p) { return s + p[1]; }, 0) };
    }
    var mine = make(), theirs = make();
    var rb = Math.round(theirs.total * (1 - ({ Easy: 0.3, Medium: 0.2, Hard: 0.12 }[ctx.level]) + rng() * ({ Easy: 0.42, Medium: 0.3, Hard: 0.2 }[ctx.level])) / 100) * 100;
    return screen(title + ", Showcase", "Your showcase: " + listAnd(mine.parts.map(function (p) { return p[0]; })) + "! Bid on the total price. Get closer than " + rival + " without going over, and it's all yours. If you are within $250, you win both showcases!", [], { sound: "fanfare",
      input: { label: "Type your showcase bid in whole dollars, then press Enter", number: true, go: function (t) {
        var b = bidFrom(t);
        if (isNaN(b)) return screen(title, "Please type a bid in whole dollars, like 15000.", [], { sound: "wrong", input: this });
        var d1 = mine.total - b, d2 = theirs.total - rb, t1 = "You bid " + dollars(b) + ". " + rival + "'s showcase was " + listAnd(theirs.parts.map(function (p) { return p[0]; })) + ", and " + rival + " bid " + dollars(rb) + ". ";
        t1 += "The actual price of " + rival + "'s showcase: " + dollars(theirs.total) + (d2 < 0 ? ", so " + rival + " went over." : ", a difference of " + dollars(d2) + ".") + " ";
        t1 += "The actual price of your showcase: " + dollars(mine.total) + (d1 < 0 ? ". You went over." : ", a difference of " + dollars(d1) + ".") + " ";
        var youWin = d1 >= 0 && (d2 < 0 || d1 < d2), both = youWin && d1 <= 250;
        if (youWin) {
          winnings += mine.total + (both ? theirs.total : 0); earned.push("showcase");
          if (mine.parts.length > 3 || (both && theirs.parts.length > 3)) earned.push("car");
          t1 += both ? "You were within $250! You win BOTH showcases!" : "You win your showcase!";
        } else t1 += d2 >= 0 ? rival + " wins the showcase." : "You both went over, so nobody wins a showcase today.";
        return endScreen(ctx, "price", title, winnings, youWin, t1 + " Your total winnings today: " + dollars(winnings) + ".", earned, youWin ? "fanfare" : "aww");
      } } });
  }
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". Your name was picked, so come on down and join the bidding row! Bid on each prize. The closest bid without going over wins it and plays a pricing game. Then spin the Big Wheel, and the winner bids on a showcase. Prices are game prices, close to typical store prices.",
    [choice("Come on down!", function () { return bidding(1, ""); })], { sounds: [[0, "fanfare"], [1800, "cheer"]] });
}

// =================================================================================================
// Sona Back to School
// =================================================================================================
var SCHOOL_LADDER = [1000, 2000, 5000, 10000, 25000, 50000, 100000, 175000, 300000, 500000];
var GRADE_NAME = ["", "First", "Second", "Third", "Fourth", "Fifth"];
function backToSchool(ctx) {
  var rng = ctx.rng, title = "Sona Back to School", earned = [], level = 0, mate = null;
  var helps = { peek: true, copy: true, save: true }, tune = { Easy: 0.05, Medium: 0, Hard: -0.07 }[ctx.level];
  var board = [];
  for (var g = 1; g <= 5; g++) {
    var used = [];
    shuffle(rng, SCHOOL.filter(function (q) { return q[0] === g; })).forEach(function (q) { if (used.length < 2 && used.indexOf(q[1]) < 0) { used.push(q[1]); board.push(q.slice()); } });
  }
  function won() { return level ? SCHOOL_LADDER[level - 1] : 0; }
  function safe() { return level >= 5 ? 25000 : 0; }
  function label(q) { return GRADE_NAME[q[0]] + " Grade " + q[1]; }
  function pickClassmate() {
    return screen(title, "First, choose a classmate to stand by your side. Your classmate answers every question too, and can help you three ways: Peek at their answer, Copy their answer, or Save you once if you're wrong and they were right.",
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
    q.used = true;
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
    var m = pick(rng, MILLION);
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
  return screen(title, "Welcome to " + title + "! I'm " + HOST + ". Ten questions from first grade to fifth grade, two from each grade, stand between you and $500,000, and then a million dollar question. Reach $25,000 and that money is safe. Ready to go back to school?",
    [choice("Let's go to class", pickClassmate)], { sound: "fanfare" });
}

var HELP_TEXT = [
  APP_NAME + ", version " + VERSION + ". Five game shows and eight pricing mini games in one app, made for blind and sighted players. Copyright 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later.",
  "The shows: Sona Brain Board, Sona Crowd Favorites, Sona Million Climb, Sona Price Party and Sona Back to School. They play like famous TV game shows, but the names, questions, host and sounds are all our own.",
  "Every show works the same way. Your host reads everything aloud. Choose with the buttons, or press the number keys 1 to 9. When a box to type in appears, type and press Enter. Hear it again repeats what was just said. Leave the show goes back to the list; money from a show you leave is not kept.",
  "Keys: number keys choose. F1 help. F2 voice on or off. F3 sound effects on or off. F5 or R hear it again. Escape goes back. On Linux, Control plus 1 to 5 opens the tabs.",
  "Settings: Easy, Medium or Hard changes how good the other players are and how strict some games are. Quick or Standard changes how long Brain Board, Crowd Favorites and Price Party are. Answers: choose from a list, or type your answers in Brain Board and Crowd Favorites. Typed answers forgive small spelling slips.",
  "Your Sona Bank adds up everything you win, in every show. Badges are given for great moments, like winning a car or the top prize. Nothing is sent anywhere: your profile and winnings stay on this device.",
  "The crowd answers in Crowd Favorites were made up for this game. They are not from a real survey. Prices in Price Party are game prices, close to typical United States store prices, not prices from any store."
].join("\n\n");
