// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: 400 levels for every show and mini game.
// Each game lists the things that can change, from easy to hard. Every mix of them is scored,
// put in order, and 400 are taken from the easiest to the hardest, so no two levels are the same.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var LEVELS = 400;
function span(from, to, step) { var a = [], n = Math.round(Math.abs(to - from) / step); for (var i = 0; i <= n; i++) a.push(Math.round((from + (to < from ? -1 : 1) * i * step) * 100) / 100); return a; }
function money2(n) { return n % 1 ? "$" + n.toFixed(2) : "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function plural(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }
function andList(a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
// Which helps you have: all, two, one or none.
function helpSets(a, b, c) { return [[a, b, c], [a, b], [a, c], [b, c], [a], [b], [c], []]; }
function helpsText(list, names) { return list.length ? "You have " + (list.length === 1 ? "one help" : list.length + " helps") + ": " + andList(list.map(function (h) { return names[h]; })) + "." : "You have no helps."; }
var CLIMB_MONEY = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
var SCHOOL_MONEY = [1000, 2000, 5000, 10000, 25000, 50000, 100000, 175000, 300000, 500000, 1000000];
var CLIMB_HELPS = { remove: "Remove Two", crowd: "Ask the Crowd", call: "Call a Friend" };
var SCHOOL_HELPS = { peek: "Peek", copy: "Copy", save: "Save" };
function missText(m) { return m ? "You may miss " + plural(m, "time") + "." : "You can't miss any."; }
// parts: [name, values from easy to hard, how much it matters]
var LEVEL_SPECS = {
  board: { parts: [["least", span(0, 7980, 20), 1]],
    goal: function (p) { return p.least ? "win the game with at least " + money2(p.least) : "win the game"; }, rules: function () { return ""; } },
  crowd: { parts: [["points", span(0, 210, 7), 2], ["target", span(150, 220, 5), 1]],
    goal: function (p) { return p.points ? "win the game with at least " + p.points + " points" : "win the game"; }, rules: function (p) { return "In the Lightning Round, you need " + p.target + " points."; } },
  climb: { parts: [["rung", span(5, 15, 1), 3], ["helps", helpSets("remove", "crowd", "call"), 1], ["mix", [0, 1, 2, 3, 4], 2]],
    goal: function (p) { return "take home " + (p.rung < 15 ? "at least " : "") + money2(CLIMB_MONEY[p.rung - 1]); },
    rules: function (p) { return ["The questions are gentle.", "The questions start easy and grow a little.", "The questions go from very easy to very hard.", "The questions are tough.", "The questions are very tough."][p.mix] + " " + helpsText(p.helps, CLIMB_HELPS); } },
  price: { parts: [["least", span(250, 12220, 30), 1]], goal: function (p) { return "win at least " + money2(p.least) + " in prizes"; }, rules: function () { return ""; } },
  bee: { parts: [["rivals", span(2, 7, 1), 1.5], ["start", [0, 1, 2, 3, 4], 2], ["chances", [3, 2, 1, 0], 2], ["skill", [0, 1, 2, 3], 2]],
    goal: function () { return "win the spelling bee"; },
    rules: function (p) { return "The words start " + ["very easy", "easy", "medium", "hard", "very hard"][p.start] + ". Up to " + p.rivals + " computer spellers, who are " + ["beginners", "good spellers", "strong spellers", "champions"][p.skill] + ". " + (p.chances ? "You may miss " + plural(p.chances, "word") + " and stay in." : "Miss one word and you may be out."); } },
  highland: { parts: [["need", span(30, 60, 1), 3], ["worry", [2, 2.5, 3, 3.5], 1], ["mine", [5, 4, 3, 2], 1]],
    goal: function () { return "hear a yes and win a date"; },
    rules: function (p) { return "You need a match of " + p.need + " percent or more at the end. The thing that bothers you most counts " + p.worry + " times as much. You have " + p.mine + " suitcases of your own to choose from."; } },
  twentyone: { parts: [["rounds", [1, 2, 3], 1], ["rivals", [2, 3, 4], 1.5], ["stay", span(14, 18, 1), 1], ["hands", [0, 1, 2, 3], 2], ["skill", [0, 1, 2, 3], 2]],
    goal: function (p) { return "win the game" + (p.hands ? " and make at least " + plural(p.hands, "hand") + " of 21 in the bonus round" : ""); },
    rules: function (p) { return "Win " + plural(p.rounds, "round") + " to win the game. Up to " + p.rivals + " computer players, who are " + ["beginners", "good", "strong", "experts"][p.skill] + " and stay at " + p.stay + "."; } },
  school: { parts: [["rung", span(3, 11, 1), 3], ["helps", helpSets("peek", "copy", "save"), 1], ["mate", [0, 1, 2], 1], ["mix", [0, 1, 2], 2]],
    goal: function (p) { return p.rung === 11 ? "win the million dollar question" : p.rung === 10 ? "answer all ten questions" : "take home at least " + money2(SCHOOL_MONEY[p.rung - 1]); },
    rules: function (p) { return ["The questions are two from each grade.", "The questions are from second to fifth grade.", "The questions are from third to fifth grade."][p.mix] + " Your classmate is " + ["nearly always", "usually", "sometimes"][p.mate] + " right. " + helpsText(p.helps, SCHOOL_HELPS); } },
  updown: { parts: [["items", span(3, 8, 1), 1], ["misses", [3, 2, 1, 0], 2], ["gap", span(50, 20, 1), 2]], ok: function (p) { return p.misses * 2 < p.items; },
    rules: function (p) { return plural(p.items, "item") + ". The wrong prices are up to " + p.gap + " percent off. " + missText(p.misses); } },
  tags: { parts: [["tags", [3, 4, 5], 1.5], ["rounds", [3, 4, 5], 0.5], ["misses", [2, 1, 0], 1.5], ["gap", span(60, 35, 1), 1.5]], ok: function (p) { return p.rounds === 3 ? p.misses < 2 : p.misses > 0; },
    rules: function (p) { return plural(p.rounds, "round") + ", with " + p.tags + " price tags each time. The wrong tags are up to " + p.gap + " percent off. " + missText(p.misses); } },
  digits: { parts: [["shown", [3, 2, 1], 1.5], ["many", [2, 3, 4], 1.5], ["misses", [3, 2, 1, 0], 2], ["hints", [5, 4, 3, 2, 1], 1]], ok: function (p) { return p.shown === 3 ? p.misses < 2 : p.shown === 2 ? p.misses < 3 : p.misses > 0; },
    more: ["far", [4, 3, 2, 1], 0.5],
    rules: function (p) { return (p.shown > 1 ? "The first " + p.shown + " digits are shown." : "The first digit is shown.") + " " + p.many + " choices for each of the others, at least " + p.far + " apart from the right one where that is possible. " + missText(p.misses) + " You have " + plural(p.hints, "hint") + "."; } },
  target: { parts: [["at", span(10, 40, 1), 0.5], ["width", span(4, 1, 0.25), 3], ["shelf", [8, 7, 6, 5], 1]],
    rules: function (p) { return "Your total must be from " + money2(p.at) + " to " + money2(p.at + p.width) + ". There are " + p.shelf + " kinds of things on the shelf."; } },
  bounce: { parts: [["least", span(100, 2000, 100).concat(span(2500, 6000, 500)), 3], ["ask", [6, 5, 4, 3], 1], ["gap", span(50, 30, 5), 1]],
    goal: function (p) { return "win at least " + money2(p.least); }, rules: function (p) { return "You can earn up to " + plural(p.ask, "extra chip") + ". The wrong prices are " + p.gap + " percent off."; } },
  hiker: { parts: [["cliff", span(45, 20, 1), 2], ["items", [2, 3, 4, 5], 1.5], ["each", [100, 75, 50, 40], 1.5]],
    rules: function (p) { return p.items + " things to price. The mountain has " + p.cliff + " steps, and the hiker climbs one step for every " + (p.each === 100 ? "dollar" : p.each + " cents") + " you are off."; } },
  bargain: { parts: [["pairs", span(3, 8, 1), 1], ["misses", [2, 1, 0], 2], ["apart", span(2.5, 0.3, 0.05), 2]], ok: function (p) { return p.misses * 2 < p.pairs; },
    rules: function (p) { return plural(p.pairs, "pair") + ". The two prices are at least " + (p.apart < 1 ? Math.round(p.apart * 100) + " cents" : "$" + p.apart.toFixed(2)) + " apart. " + missText(p.misses); } },
  lineup: { parts: [["prizes", [3, 4, 5], 2], ["tries", [4, 3, 2, 1], 2], ["apart", span(50, 15, 1), 1]],
    rules: function (p) { return p.prizes + " prizes, and " + plural(p.tries, "try", "tries") + ". Each prize costs at least " + p.apart + " percent more than the one before it."; } }
};
LEVEL_SPECS.digits.parts.push(LEVEL_SPECS.digits.more);
var levelCache = {};
function levelPlans(id) {
  if (levelCache[id]) return levelCache[id];
  var spec = LEVEL_SPECS[id], all = [{ p: {}, s: 0 }];
  spec.parts.forEach(function (part) {
    var next = [];
    all.forEach(function (a) { part[1].forEach(function (v, i) { var p = {}; for (var k in a.p) p[k] = a.p[k]; p[part[0]] = v; next.push({ p: p, s: a.s + part[2] * i / (part[1].length - 1) }); }); });
    all = next;
  });
  if (spec.ok) all = all.filter(function (a) { return spec.ok(a.p); });
  all.forEach(function (a, i) { a.i = i; });
  all.sort(function (a, b) { return (Math.abs(a.s - b.s) > 1e-9 ? a.s - b.s : 0) || a.i - b.i; });
  var out = [];
  for (var n = 0; n < LEVELS; n++) out.push(all[Math.round(n * (all.length - 1) / (LEVELS - 1))].p);
  return (levelCache[id] = out);
}
function fixLevel(lv) { lv = Math.round(Number(lv)); return lv >= 1 ? Math.min(LEVELS, lv) : 1; }
function levelPlan(id, lv) { return levelPlans(id)[fixLevel(lv) - 1]; }
function goalText(id, lv) { var s = LEVEL_SPECS[id]; return s.goal ? s.goal(levelPlan(id, lv)) : "win the prize"; }
function rulesText(id, lv) { return LEVEL_SPECS[id].rules(levelPlan(id, lv)); }
function levelText(id, lv) { var r = rulesText(id, lv); return (r ? r + " " : "") + "To finish this level, " + goalText(id, lv) + "."; }
// tally: points in Crowd Favorites, or hands of 21 in Twenty-One.
function goalMet(id, lv, amount, won, earned, tally) {
  var p = levelPlan(id, lv);
  if (id === "climb") return amount >= CLIMB_MONEY[p.rung - 1];
  if (id === "school") return p.rung === 11 ? amount >= 1000000 : amount >= SCHOOL_MONEY[p.rung - 1] || (earned || []).indexOf("schoolwin") >= 0;
  if (id === "price" || id === "bounce") return amount >= p.least;
  if (id === "board") return !!won && amount >= p.least;
  if (id === "crowd") return !!won && tally >= p.points;
  if (id === "twentyone") return !!won && tally >= p.hands;
  return !!won;
}
function levelsDone(rec, id) { return Math.min(LEVELS, rec.levels[id] || 0); }
function topLevel(rec, id) { return Math.min(LEVELS, levelsDone(rec, id) + 1); }
function levelsNote(rec, id) {
  var d = levelsDone(rec, id);
  return d >= LEVELS ? "You have finished all " + LEVELS + " levels!" : d ? "You have finished " + d + " of " + LEVELS + " levels." : "There are " + LEVELS + " levels. Win one to go on to the next.";
}
