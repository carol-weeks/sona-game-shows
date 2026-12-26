// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: every sound is made here, by a small
// synthesizer, at 48,000 samples a second in stereo. The Linux app saves them
// as 24-bit WAV files; the phone, Windows and web app plays them with Web Audio.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
function SonaSoundKit() {
var SOUND_RATE = 48000;
function sbuf(sec) { var n = Math.max(1, Math.ceil(sec * SOUND_RATE)); return { l: new Float32Array(n), r: new Float32Array(n) }; }
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
var WAVES = {
  square: function (x) { return x < 0.5 ? 0.55 : -0.55; },
  pulse: function (x) { return x < 0.25 ? 0.55 : -0.55; },
  tri: function (x) { return 4 * Math.abs(x - 0.5) - 1; },
  saw: function (x) { return 2 * x - 1; },
  sine: function (x) { return Math.sin(6.2832 * x); }
};
function tone(b, t0, dur, f0, f1, kind, vol, pan, env, vib) {
  var R = SOUND_RATE, s0 = Math.floor(t0 * R), n = Math.min(Math.floor(dur * R), b.l.length - s0);
  if (n <= 0) return;
  var w = WAVES[kind] || WAVES.sine, L = b.l, Rr = b.r;
  var gl = vol * Math.min(1, 1 - (pan || 0)), gr = vol * Math.min(1, 1 + (pan || 0));
  var full = Math.floor(dur * R);
  var att = env === "pad" ? Math.min(0.25, dur / 3) * R : 0.004 * R, rel = Math.min(0.06, dur / 4) * R;
  var decay = env === "pluck" ? Math.exp(-5 / full) : 1, df = (f1 - f0) / full / R;
  var ph = 0, e2 = 1, f = f0 / R, vm = 1;
  for (var i = 0; i < n; i++) {
    if (vib && (i & 31) === 0) vm = 1 + vib * Math.sin(2 * Math.PI * 5.5 * i / R);
    ph += f * vm; if (ph >= 1) ph -= 1;
    f += df;
    var e = e2; e2 *= decay;
    if (i < att) e *= i / att;
    if (i > full - rel) e *= (full - i) / rel;
    var v = w(ph) * e, k = s0 + i;
    L[k] += v * gl; Rr[k] += v * gr;
  }
}
function noise(b, t0, dur, vol, pan, bright, decay) {
  var R = SOUND_RATE, s0 = Math.floor(t0 * R), n = Math.floor(dur * R);
  var last = 0, seed = 12345 + s0;
  var gl = vol * Math.min(1, 1 - (pan || 0)), gr = vol * Math.min(1, 1 + (pan || 0));
  for (var i = 0; i < n; i++) {
    var k = s0 + i; if (k >= b.l.length) break;
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    var w = seed / 0x3fffffff - 1;
    var v = bright ? w - last * 0.9 : last * 0.9 + w * 0.1 * 3;
    last = w;
    var e = Math.exp(-(decay || 8) * i / R) * (i < 48 ? i / 48 : 1) * (i > n - 200 ? (n - i) / 200 : 1);
    b.l[k] += v * e * gl; b.r[k] += v * e * gr;
  }
}
function arp(b, t0, notes, step, kind, vol, pan, len) { notes.forEach(function (m, i) { tone(b, t0 + i * step, len || step * 1.6, mtof(m), mtof(m), kind, vol, pan, "pluck"); }); }

// ---- Sound effects (all made here; the tunes are our own) ----------------------------------
var SOUND_GUIDE = {
  click: "a soft tick when you press a button", hello: "a doorbell chime when you sign in", right: "a bright chime for a right answer",
  wrong: "a low boing for a wrong answer", buzz: "a buzzer for a strike or a miss", reveal: "a ding as a clue, question or board appears",
  cheer: "a crowd cheering", aww: "a crowd saying aww", applause: "applause", fanfare: "trumpets for a big win or the start of a show",
  lose: "a sad slide down for losing", badge: "a pop and chimes for a new badge", bid: "a soft bell for the bidding row",
  cash: "a cash register", drum: "a drum roll before a big answer", fall: "a long falling whistle when the hiker falls",
  levelup: "a rising scale for a new round", lucky: "a magic whoosh for a Lucky Clue or a new game", think: "a calm thinking tune",
  wheel: "the Big Wheel clicking as it slows down", plink: "a chip bouncing off a peg", step: "a footstep on the mountain", bell: "a school bell"
};
// Each show's own sounds (the games pick them through SHOW_SOUNDS in shows.js).
var SHOW_GUIDE = {
  "Sona Brain Board": "bright mallets to open, a quick sweep as the board fills, a two-note ding for right, a low double tone for wrong, a ticking music box while you think, a zap for a Lucky Clue",
  "Sona Crowd Favorites": "funky brass to open, a card flip and bell as an answer shows on the board, a loud honking buzzer for a strike, a big studio crowd",
  "Sona Million Climb": "a deep dramatic swell to open, a low hit with each question, a heartbeat while you think, a big boom when you lock in, a rising sting for right and a deep fall for wrong",
  "Sona Price Party and the mini games": "a bouncy brass jingle to open, a bell for bids and right answers, a short horn for wrong, a sad trombone for losing, the Big Wheel, pegs, footsteps and a falling whistle",
  "Sona Irish Spelling Bee": "a tin whistle jig with a frame drum to open, a hand bell before each word, a harp for right, the judge's desk bell for a wrong spelling",
  "Sona Highland Suitcases": "bagpipes to open, a pipe band drum roll, suitcase latches clicking open, a drone sigh when someone goes home",
  "Sona Twenty-One Trivia": "a card shuffle to open, cards dealt and flipped, chips for right, a bust buzzer over 21, jackpot bells for 21",
  "Sona Back to School": "a school bell and xylophone to open, chalk taps on the board, a xylophone for right, a cartoon boing for wrong, a classroom of kids cheering"
};
var SOUNDS = {
  click: function (b) { tone(b, 0, 0.04, 1400, 1200, "sine", 0.25, 0, "pluck"); },
  hello: function (b) { tone(b, 0, 0.6, mtof(76), mtof(76), "sine", 0.3, -0.3, "pluck"); tone(b, 0.3, 0.9, mtof(72), mtof(72), "sine", 0.3, 0.3, "pluck"); },
  right: function (b) { arp(b, 0, [72, 76, 79, 84], 0.07, "tri", 0.35, 0.2); tone(b, 0.28, 0.35, mtof(88), mtof(88), "sine", 0.18, -0.2, "pluck"); },
  wrong: function (b) { tone(b, 0, 0.3, 330, 180, "tri", 0.35, 0, "pluck", 0.03); tone(b, 0.05, 0.3, 335, 185, "tri", 0.2, 0.3, "pluck", 0.03); },
  buzz: function (b) { tone(b, 0, 0.55, 110, 108, "saw", 0.3, -0.2); tone(b, 0, 0.55, 147, 145, "square", 0.18, 0.2); },
  reveal: function (b) { tone(b, 0, 0.5, mtof(88), mtof(88), "sine", 0.3, 0, "pluck"); tone(b, 0, 0.5, mtof(100), mtof(100), "sine", 0.08, 0.3, "pluck"); },
  cheer: function (b) { for (var i = 0; i < 90; i++) { var t = (i * 0.019) % 1.5; noise(b, t, 0.09, 0.07, ((i * 53) % 20) / 10 - 1, true, 25); } for (var k = 0; k < 6; k++) tone(b, 0.1 + k * 0.17, 0.3, 500 + k * 60, 800 + k * 40, "sine", 0.05, k % 2 ? 0.6 : -0.6, "pluck"); },
  aww: function (b) { for (var k = 0; k < 8; k++) tone(b, k * 0.02, 0.9, 330 + k * 9, 230 + k * 7, "tri", 0.06, -0.8 + k * 0.22, "pad", 0.02); },
  applause: function (b) { for (var i = 0; i < 70; i++) { var t = (i * 0.0277) % 1.6 + (i % 7) * 0.005; noise(b, t, 0.05, 0.12, ((i * 37) % 20) / 10 - 1, true, 60); } },
  fanfare: function (b) {
    var m = [[60, 0, 0.12], [64, 0.12, 0.12], [67, 0.24, 0.12], [72, 0.36, 0.36], [69, 0.72, 0.12], [72, 0.84, 0.12], [76, 0.96, 0.7]];
    m.forEach(function (x) { tone(b, x[1], x[2], mtof(x[0]), mtof(x[0]), "saw", 0.15, -0.3, "", 0.006); tone(b, x[1], x[2], mtof(x[0] - 12), mtof(x[0] - 12), "square", 0.09, 0.3); });
    kick(b, 0, 0.6); snare(b, 0.36, 0.25); kick(b, 0.72, 0.6); snare(b, 0.96, 0.3); noise(b, 0.96, 0.9, 0.12, 0, true, 3);
  },
  lose: function (b) { [67, 66, 65].forEach(function (m, i) { tone(b, i * 0.35, 0.33, mtof(m), mtof(m), "saw", 0.16, 0, "", 0.01); }); tone(b, 1.05, 0.9, mtof(64), mtof(62.5), "saw", 0.16, 0, "", 0.04); },
  badge: function (b) { tone(b, 0, 0.08, 300, 900, "sine", 0.4, 0, "pluck"); arp(b, 0.08, [84, 88, 91, 96], 0.06, "tri", 0.22, 0.3); },
  bid: function (b) { tone(b, 0, 0.7, mtof(81), mtof(81), "sine", 0.25, -0.2, "pluck"); tone(b, 0.12, 0.7, mtof(76), mtof(76), "sine", 0.2, 0.2, "pluck"); },
  cash: function (b) { noise(b, 0, 0.06, 0.25, 0, true, 50); tone(b, 0.08, 0.6, mtof(96), mtof(96), "sine", 0.3, 0.2, "pluck"); tone(b, 0.08, 0.6, mtof(91), mtof(91), "sine", 0.2, -0.2, "pluck"); for (var i = 0; i < 6; i++) tone(b, 0.25 + i * 0.05, 0.12, 2500 + i * 300, 2400 + i * 300, "sine", 0.06, i % 2 ? 0.5 : -0.5, "pluck"); },
  drum: function (b) { for (var i = 0; i < 40; i++) snare(b, i * 0.035, 0.08 + i * 0.004, i % 2 ? 0.2 : -0.2); kick(b, 1.42, 0.7); noise(b, 1.42, 0.5, 0.15, 0, true, 6); },
  fall: function (b) { tone(b, 0, 1.4, 1800, 300, "sine", 0.25, -0.6); tone(b, 0, 1.4, 1810, 305, "sine", 0.2, 0.6); noise(b, 1.4, 0.3, 0.3, 0, false, 12); },
  levelup: function (b) { for (var i = 0; i < 12; i++) tone(b, i * 0.06, 0.12, mtof(60 + i * 2), mtof(60 + i * 2), "square", 0.12, -0.8 + i * 0.15, "pluck"); tone(b, 0.72, 0.6, mtof(84), mtof(84), "saw", 0.12, 0, "", 0.01); },
  lucky: function (b) { noise(b, 0, 0.6, 0.12, -0.5, true, 5); for (var i = 0; i < 10; i++) tone(b, 0.1 + i * 0.05, 0.3, mtof(79 + (i % 5) * 3), mtof(79 + (i % 5) * 3), "sine", 0.15, -0.8 + i * 0.17, "pluck"); },
  think: function (b) {
    var tune = [67, 71, 74, 72, 71, 69, 67, 69, 71, 74, 76, 74], t = 0;
    tune.forEach(function (m, i) { tone(b, t, 0.3, mtof(m), mtof(m), "tri", 0.15, i % 2 ? 0.25 : -0.25, "pluck"); if (i % 4 === 0) tone(b, t, 1.1, mtof(m - 24), mtof(m - 24), "sine", 0.12, 0, "pad"); tone(b, t, 0.05, 2000, 2000, "sine", 0.03, 0.6, "pluck"); t += 0.3; });
  },
  wheel: function (b) { var t = 0, gap = 0.03; for (var i = 0; i < 40 && t < 2.1; i++) { noise(b, t, 0.02, 0.25, (i % 2 ? 0.3 : -0.3), true, 120); tone(b, t, 0.03, 1800, 1500, "sine", 0.08, 0, "pluck"); t += gap; gap *= 1.08; } },
  plink: function (b) { tone(b, 0, 0.12, mtof(93), mtof(93), "sine", 0.3, 0, "pluck"); tone(b, 0, 0.12, mtof(100), mtof(100), "sine", 0.1, 0, "pluck"); },
  step: function (b) { noise(b, 0, 0.08, 0.35, 0, false, 40); tone(b, 0, 0.08, 120, 80, "sine", 0.3, 0, "pluck"); },
  bell: function (b) { for (var i = 0; i < 14; i++) { tone(b, i * 0.07, 0.07, 1900, 1900, "square", 0.08, -0.3, "pluck"); tone(b, i * 0.07, 0.07, 2500, 2500, "sine", 0.06, 0.3, "pluck"); } },
  // ---- Sona Brain Board ----
  board_open: function (b) { [[72, 0], [79, 0.14], [84, 0.28], [88, 0.42], [91, 0.56]].forEach(function (x, i) { xylo(b, x[1], mtof(x[0]), 0.3, i % 2 ? 0.4 : -0.4); }); [60, 64, 67, 72].forEach(function (m) { tone(b, 0.7, 1.0, mtof(m), mtof(m), "saw", 0.07, 0, "", 0.006); }); kick(b, 0.7, 0.5); noise(b, 0.7, 0.8, 0.08, 0, true, 4); },
  board_reveal: function (b) { for (var i = 0; i < 18; i++) tone(b, i * 0.025, 0.05, 900 + i * 90, 900 + i * 90, "square", 0.06, -0.85 + i * 0.1, "pluck"); tone(b, 0.45, 0.4, mtof(84), mtof(84), "sine", 0.22, 0, "pluck"); },
  board_right: function (b) { tone(b, 0, 0.35, mtof(81), mtof(81), "sine", 0.3, -0.2, "pluck"); tone(b, 0.12, 0.5, mtof(88), mtof(88), "sine", 0.3, 0.2, "pluck"); tone(b, 0.12, 0.5, mtof(100), mtof(100), "sine", 0.06, 0.2, "pluck"); },
  board_wrong: function (b) { tone(b, 0, 0.22, 196, 196, "square", 0.16, -0.2); tone(b, 0.24, 0.35, 165, 160, "square", 0.16, 0.2); },
  board_lucky: function (b) { tone(b, 0, 0.5, 300, 2400, "saw", 0.12, -0.5); tone(b, 0, 0.5, 305, 2420, "saw", 0.12, 0.5); for (var i = 0; i < 6; i++) xylo(b, 0.5 + i * 0.06, mtof(84 + (i % 3) * 4), 0.2, i % 2 ? 0.5 : -0.5); },
  board_double: function (b) { for (var i = 0; i < 16; i++) tone(b, i * 0.04, 0.1, mtof(60 + i * 2), mtof(60 + i * 2), "square", 0.1, -0.8 + i * 0.1, "pluck"); [72, 76, 79, 84].forEach(function (m) { tone(b, 0.66, 0.7, mtof(m), mtof(m), "saw", 0.06, 0, "", 0.006); }); },
  board_think: function (b) {
    var tune = [76, 79, 84, 83, 79, 76, 77, 81, 79, 76, 74, 72], t = 0;
    tune.forEach(function (m, i) { musicbox(b, t, mtof(m), i % 2 ? 0.3 : -0.3); if (i % 3 === 0) tone(b, t, 0.9, mtof(m - 24), mtof(m - 24), "sine", 0.09, 0, "pad"); t += 0.33; });
    for (var k = 0; k < 12; k++) { noise(b, k * 0.33, 0.015, 0.12, k % 2 ? 0.6 : -0.6, true, 300); }
  },
  board_win: function (b) { SOUNDS.applause(b); [72, 76, 79, 84].forEach(function (m, i) { xylo(b, i * 0.1, mtof(m), 0.25, 0); }); },
  // ---- Sona Crowd Favorites ----
  crowd_open: function (b) { var riff = [[55, 0], [58, 0.15], [60, 0.3], [62, 0.45], [65, 0.6], [67, 0.9]]; riff.forEach(function (x) { tone(b, x[1], 0.14, mtof(x[0]), mtof(x[0]), "saw", 0.14, -0.3, "", 0.008); tone(b, x[1], 0.14, mtof(x[0] + 7), mtof(x[0] + 7), "square", 0.06, 0.3); }); tone(b, 0.9, 0.8, mtof(79), mtof(79), "saw", 0.12, 0, "", 0.01); kick(b, 0, 0.5); snare(b, 0.3, 0.2); kick(b, 0.6, 0.5); snare(b, 0.9, 0.3); noise(b, 0.9, 0.8, 0.1, 0, true, 4); },
  crowd_flip: function (b) { flip(b, 0, 0); },
  crowd_reveal: function (b) { flip(b, 0, -0.3); flip(b, 0.06, 0.3); tone(b, 0.12, 0.7, mtof(84), mtof(84), "sine", 0.3, 0, "pluck"); tone(b, 0.12, 0.7, mtof(91), mtof(91), "sine", 0.1, 0, "pluck"); },
  crowd_ding: function (b) { flip(b, 0, 0); for (var i = 0; i < 2; i++) { tone(b, 0.08 + i * 0.16, 0.5, mtof(88), mtof(88), "sine", 0.3, i ? 0.3 : -0.3, "pluck"); tone(b, 0.08 + i * 0.16, 0.5, mtof(95), mtof(95), "sine", 0.1, 0, "pluck"); } },
  crowd_strike: function (b) { tone(b, 0, 0.75, 92, 90, "saw", 0.3, -0.15); tone(b, 0, 0.75, 138, 136, "square", 0.2, 0.15); tone(b, 0, 0.75, 185, 182, "saw", 0.1, 0); noise(b, 0, 0.75, 0.05, 0, false, 1); },
  crowd_cheer: function (b) { for (var i = 0; i < 140; i++) { var t = (i * 0.0157) % 2.0; noise(b, t, 0.08, 0.08, ((i * 53) % 20) / 10 - 1, true, 30); } for (var k = 0; k < 10; k++) tone(b, 0.1 + k * 0.15, 0.35, 450 + k * 50, 750 + k * 30, "sine", 0.045, k % 2 ? 0.7 : -0.7, "pluck"); },
  // ---- Sona Million Climb ----
  climb_open: function (b) { [45, 52, 57, 60, 64].forEach(function (m, i) { tone(b, i * 0.12, 2.2 - i * 0.12, mtof(m), mtof(m), "saw", 0.07, -0.6 + i * 0.3, "pad", 0.004); }); tone(b, 0, 2.4, 55, 55, "sine", 0.3, 0, "pad"); boom(b, 1.4, 0.8); noise(b, 0, 1.4, 0.06, 0, false, 0.5); },
  climb_question: function (b) { boom(b, 0, 0.6); tone(b, 0, 0.9, mtof(57), mtof(57), "saw", 0.08, -0.4, "pluck"); tone(b, 0, 0.9, mtof(64), mtof(64), "saw", 0.08, 0.4, "pluck"); for (var i = 0; i < 4; i++) tone(b, 0.3 + i * 0.2, 0.12, mtof(45), mtof(45), "tri", 0.15, 0, "pluck"); },
  climb_think: function (b) { for (var i = 0; i < 5; i++) { var t = i * 0.8; tone(b, t, 0.12, 70, 45, "sine", 0.55, 0, "pluck"); tone(b, t + 0.2, 0.12, 62, 40, "sine", 0.4, 0, "pluck"); } tone(b, 0, 4.0, mtof(45), mtof(45), "saw", 0.04, -0.4, "pad", 0.003); tone(b, 0, 4.0, mtof(52), mtof(52.3), "saw", 0.04, 0.4, "pad", 0.003); for (var k = 0; k < 16; k++) tone(b, k * 0.25, 0.06, mtof(81), mtof(81), "sine", 0.03, k % 2 ? 0.7 : -0.7, "pluck"); },
  climb_lock: function (b) { noise(b, 0, 0.6, 0.1, 0, false, 2); tone(b, 0, 0.6, 200, 900, "saw", 0.06, 0, ""); boom(b, 0.6, 1.0); [45, 52, 57].forEach(function (m) { tone(b, 0.6, 1.2, mtof(m), mtof(m), "saw", 0.08, 0, "pluck", 0.004); }); },
  climb_right: function (b) { [57, 61, 64, 69].forEach(function (m, i) { tone(b, i * 0.08, 1.2 - i * 0.08, mtof(m), mtof(m), "saw", 0.08, -0.4 + i * 0.25, "pluck", 0.005); }); boom(b, 0, 0.5); tone(b, 0.32, 0.9, mtof(81), mtof(81), "sine", 0.2, 0, "pluck"); noise(b, 0.3, 0.8, 0.08, 0, true, 4); },
  climb_wrong: function (b) { boom(b, 0, 1.0); [57, 56, 55, 53].forEach(function (m, i) { tone(b, i * 0.25, 0.4, mtof(m - 12), mtof(m - 12), "saw", 0.12, 0, "", 0.01); }); tone(b, 1.0, 1.0, mtof(40), mtof(38), "saw", 0.12, 0, "pad"); },
  climb_win: function (b) { SOUNDS.climb_right(b); SOUNDS.applause(b); },
  // ---- Sona Price Party (also the mini games) ----
  price_open: function (b) { var m = [[67, 0, 0.1], [72, 0.1, 0.1], [76, 0.2, 0.1], [79, 0.3, 0.2], [76, 0.5, 0.1], [79, 0.6, 0.1], [84, 0.7, 0.6]]; m.forEach(function (x) { tone(b, x[1], x[2], mtof(x[0]), mtof(x[0]), "saw", 0.13, -0.3, "", 0.006); tone(b, x[1], x[2], mtof(x[0] - 5), mtof(x[0] - 5), "square", 0.07, 0.3); }); [0, 0.2, 0.4, 0.7].forEach(function (t, i) { if (i % 2) snare(b, t, 0.22); else kick(b, t, 0.55); }); bellRing(b, 0.7, mtof(96), 0.2, 0); noise(b, 0.7, 0.9, 0.1, 0, true, 3); },
  price_bid: function (b) { bellRing(b, 0, mtof(84), 0.25, -0.2); bellRing(b, 0.14, mtof(91), 0.2, 0.2); },
  price_ding: function (b) { bellRing(b, 0, mtof(96), 0.3, -0.3); bellRing(b, 0.15, mtof(96), 0.3, 0.3); bellRing(b, 0.3, mtof(101), 0.3, 0); },
  price_horn: function (b) { horn(b, 0, 0.25, 64, 64); horn(b, 0.28, 0.45, 63, 61.5); },
  price_lose: function (b) { horn(b, 0, 0.35, 64, 64); horn(b, 0.4, 0.35, 63, 63); horn(b, 0.8, 0.35, 62, 62); horn(b, 1.2, 1.0, 61, 60, 0.05); },
  price_cheer: function (b) { SOUNDS.crowd_cheer(b); bellRing(b, 0, mtof(91), 0.15, 0); },
  price_lucky: function (b) { for (var i = 0; i < 8; i++) bellRing(b, i * 0.07, mtof(84 + [0, 4, 7, 12, 7, 12, 16, 19][i]), 0.15, -0.7 + i * 0.2); noise(b, 0, 0.7, 0.07, 0, true, 5); },
  // ---- Sona Irish Spelling Bee ----
  bee_open: function (b) { var jig = [74, 76, 78, 79, 78, 76, 74, 71, 74, 76, 78, 81, 79, 78, 76, 74], t = 0; jig.forEach(function (m, i) { whistle(b, t, 0.16, mtof(m + 12), i % 3 === 0 ? 0.15 : 0.11); if (i % 3 === 0) bodhran(b, t, 0.5); else if (i % 3 === 2) bodhran(b, t, 0.2); t += 0.155; }); tone(b, 0, t + 0.3, mtof(50), mtof(50), "tri", 0.06, 0, "pad"); },
  bee_word: function (b) { bellRing(b, 0, mtof(88), 0.25, 0); bellRing(b, 0.25, mtof(88), 0.18, 0); },
  bee_right: function (b) { [62, 66, 69, 74, 78, 81, 86].forEach(function (m, i) { harp(b, i * 0.05, mtof(m), 0.2, -0.6 + i * 0.2); }); },
  bee_wrong: function (b) { bellRing(b, 0, mtof(81), 0.35, 0); bellRing(b, 0, mtof(81) * 2.76, 0.06, 0); harp(b, 0.3, mtof(50), 0.25, 0); harp(b, 0.42, mtof(45), 0.25, 0); },
  bee_cheer: function (b) { SOUNDS.applause(b); [74, 78, 81, 86].forEach(function (m, i) { whistle(b, i * 0.12, 0.2, mtof(m + 12), 0.1); }); },
  // ---- Sona Highland Suitcases ----
  highland_open: function (b) { var tune = [69, 71, 73, 76, 73, 71, 69, 66, 69, 73, 76, 78], t = 0; tone(b, 0, 3.0, mtof(45), mtof(45), "saw", 0.08, -0.3, "pad"); tone(b, 0, 3.0, mtof(57), mtof(57), "saw", 0.06, 0.3, "pad"); tune.forEach(function (m, i) { var d = i % 4 === 3 ? 0.36 : 0.2; chanter(b, t, d, mtof(m)); t += d; }); },
  highland_drum: function (b) { for (var i = 0; i < 48; i++) snare(b, i * 0.03, 0.06 + i * 0.003, i % 2 ? 0.3 : -0.3); snare(b, 1.45, 0.4, 0); kick(b, 1.45, 0.7); },
  highland_latch: function (b) { [0, 0.18].forEach(function (t, i) { noise(b, t, 0.03, 0.4, i ? 0.4 : -0.4, true, 200); tone(b, t, 0.05, 2200, 1800, "square", 0.08, i ? 0.4 : -0.4, "pluck"); }); tone(b, 0.32, 0.5, 180, 260, "saw", 0.05, 0, "pad", 0.04); chanter(b, 0.6, 0.4, mtof(76)); },
  highland_aww: function (b) { tone(b, 0, 1.4, mtof(57), mtof(52), "saw", 0.1, -0.3, "pad"); tone(b, 0, 1.4, mtof(45), mtof(40), "saw", 0.08, 0.3, "pad"); SOUNDS.aww(b); },
  highland_win: function (b) { SOUNDS.applause(b); [69, 73, 76, 81].forEach(function (m, i) { chanter(b, i * 0.18, 0.2, mtof(m)); }); },
  // ---- Sona Twenty-One Trivia ----
  cards_open: function (b) { for (var i = 0; i < 26; i++) flip(b, i * 0.022, i % 2 ? 0.5 : -0.5, 0.18); flip(b, 0.7, 0, 0.4); [64, 68, 71, 76].forEach(function (m, i) { bellRing(b, 0.8 + i * 0.09, mtof(m + 12), 0.15, -0.4 + i * 0.25); }); },
  cards_deal: function (b) { flip(b, 0, -0.4, 0.35); flip(b, 0.12, 0.4, 0.3); },
  cards_flip: function (b) { flip(b, 0, 0, 0.35); },
  cards_right: function (b) { chips(b, 0); tone(b, 0.15, 0.4, mtof(84), mtof(84), "sine", 0.2, 0, "pluck"); },
  cards_wrong: function (b) { tone(b, 0, 0.35, 220, 150, "tri", 0.3, 0, "pluck"); },
  cards_bust: function (b) { tone(b, 0, 0.6, 104, 100, "square", 0.22, -0.2); tone(b, 0, 0.6, 156, 150, "saw", 0.15, 0.2); tone(b, 0.6, 0.4, 98, 80, "square", 0.18, 0, "pluck"); },
  cards_21: function (b) { chips(b, 0); chips(b, 0.15); for (var i = 0; i < 10; i++) bellRing(b, 0.25 + i * 0.06, mtof(84 + [0, 4, 7, 12][i % 4]), 0.15, i % 2 ? 0.5 : -0.5); },
  cards_cheer: function (b) { SOUNDS.cheer(b); chips(b, 0.1); },
  // ---- Sona Back to School ----
  school_open: function (b) { SOUNDS.bell(b); [72, 74, 76, 79, 76, 79, 84].forEach(function (m, i) { xylo(b, 1.1 + i * 0.13, mtof(m), 0.3, i % 2 ? 0.3 : -0.3); }); },
  school_chalk: function (b) { [0, 0.11, 0.2].forEach(function (t, i) { noise(b, t, 0.05, 0.25, -0.2 + i * 0.2, true, 70); tone(b, t, 0.03, 3000, 2600, "sine", 0.03, 0, "pluck"); }); },
  school_right: function (b) { [72, 76, 79, 84].forEach(function (m, i) { xylo(b, i * 0.08, mtof(m), 0.3, -0.3 + i * 0.2); }); },
  school_wrong: function (b) { tone(b, 0, 0.5, 400, 120, "sine", 0.35, 0, "", 0.08); tone(b, 0, 0.5, 404, 122, "tri", 0.12, 0.3, "", 0.08); },
  school_think: function (b) { var tune = [72, 74, 76, 72, 76, 77, 79, 79, 77, 76, 74, 72], t = 0; tune.forEach(function (m, i) { xylo(b, t, mtof(m), 0.18, i % 2 ? 0.3 : -0.3); if (i % 2 === 0) tone(b, t, 0.3, mtof(m - 24), mtof(m - 24), "tri", 0.08, 0, "pluck"); t += 0.32; }); },
  school_kids: function (b) { for (var i = 0; i < 90; i++) { var t = (i * 0.019) % 1.5; noise(b, t, 0.06, 0.05, ((i * 53) % 20) / 10 - 1, true, 40); } for (var k = 0; k < 10; k++) tone(b, 0.05 + k * 0.12, 0.3, 700 + k * 60, 1100 + k * 40, "sine", 0.05, k % 2 ? 0.7 : -0.7, "pluck", 0.04); }
};
var SOUND_LEN = { board_open: 1.7, board_reveal: 0.9, board_right: 0.7, board_wrong: 0.65, board_lucky: 1.0, board_double: 1.4, board_think: 4.2, board_win: 1.8,
  crowd_open: 1.8, crowd_flip: 0.12, crowd_reveal: 0.9, crowd_ding: 0.8, crowd_strike: 0.8, crowd_cheer: 2.2,
  climb_open: 2.6, climb_question: 1.2, climb_think: 4.1, climb_lock: 2.0, climb_right: 1.4, climb_wrong: 2.1, climb_win: 1.8,
  price_open: 1.7, price_bid: 0.9, price_ding: 1.0, price_horn: 0.8, price_lose: 2.4, price_cheer: 2.2, price_lucky: 1.1,
  bee_open: 2.9, bee_word: 0.8, bee_right: 1.1, bee_wrong: 1.3, bee_cheer: 1.8,
  highland_open: 3.1, highland_drum: 2.0, highland_latch: 1.1, highland_aww: 1.5, highland_win: 1.8,
  cards_open: 1.5, cards_deal: 0.3, cards_flip: 0.15, cards_right: 0.7, cards_wrong: 0.4, cards_bust: 1.1, cards_21: 1.2, cards_cheer: 1.7,
  school_open: 2.4, school_chalk: 0.3, school_right: 0.7, school_wrong: 0.55, school_think: 4.0, school_kids: 1.6,
  fanfare: 2.0, applause: 1.8, cheer: 1.7, aww: 1.0, lose: 2.1, levelup: 1.4, hello: 1.3, drum: 2.0, fall: 1.8, think: 4.0, wheel: 2.3, cash: 0.9, lucky: 0.9, bid: 0.9, buzz: 0.6, reveal: 0.6, right: 0.7, wrong: 0.4, badge: 0.5, plink: 0.15, step: 0.12, bell: 1.1 };
var SOUND_NAMES = Object.keys(SOUNDS);
function finish(b) { for (var c = 0; c < 2; c++) { var ch = c ? b.r : b.l; for (var i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 1.1) * 0.92; } return b; }
function makeSound(name) { var b = sbuf(SOUND_LEN[name] || 0.6); if (SOUNDS[name]) SOUNDS[name](b); return finish(b); }

function kick(b, t, v) { tone(b, t, 0.18, 120, 40, "sine", v || 0.7, 0, "pluck"); }
function snare(b, t, v, p) { noise(b, t, 0.14, v || 0.25, p || 0, true, 22); tone(b, t, 0.08, 220, 180, "tri", (v || 0.25) * 0.6, 0, "pluck"); }

// Instruments for the shows' own sounds.
function xylo(b, t, f, v, p) { tone(b, t, 0.35, f, f, "sine", v, p, "pluck"); tone(b, t, 0.12, f * 4, f * 4, "sine", v * 0.25, p, "pluck"); }
function musicbox(b, t, f, p) { tone(b, t, 0.6, f, f, "sine", 0.18, p, "pluck"); tone(b, t, 0.3, f * 3, f * 3, "sine", 0.05, p, "pluck"); }
function bellRing(b, t, f, v, p) { tone(b, t, 0.8, f, f, "sine", v, p, "pluck"); tone(b, t, 0.5, f * 2.4, f * 2.4, "sine", v * 0.3, p, "pluck"); tone(b, t, 0.3, f * 5.95, f * 5.95, "sine", v * 0.1, p, "pluck"); }
function harp(b, t, f, v, p) { tone(b, t, 0.9, f, f, "tri", v, p, "pluck"); tone(b, t, 0.5, f * 2, f * 2, "sine", v * 0.3, p, "pluck"); }
function whistle(b, t, d, f, v) { tone(b, t, d, f, f, "sine", v, 0.2, "", 0.008); noise(b, t, d, v * 0.08, 0.2, true, 10); }
function bodhran(b, t, v) { tone(b, t, 0.2, 140, 70, "sine", v, -0.2, "pluck"); noise(b, t, 0.05, v * 0.2, -0.2, false, 40); }
function chanter(b, t, d, f) { tone(b, t, d, f, f, "saw", 0.09, 0, "", 0.004); tone(b, t, d, f * 2, f * 2, "pulse", 0.03, 0.1); tone(b, t, 0.03, f * 1.5, f * 1.5, "saw", 0.06, 0, "pluck"); }
function horn(b, t, d, m0, m1, vib) { tone(b, t, d, mtof(m0 - 12), mtof(m1 - 12), "saw", 0.16, -0.1, "", vib || 0.012); tone(b, t, d, mtof(m0), mtof(m1), "saw", 0.06, 0.1, "", vib || 0.012); }
function flip(b, t, p, v) { noise(b, t, 0.04, v || 0.3, p, true, 90); tone(b, t, 0.03, 900, 500, "tri", (v || 0.3) * 0.3, p, "pluck"); }
function chips(b, t) { for (var i = 0; i < 5; i++) { tone(b, t + i * 0.025, 0.08, 3200 + i * 250, 3100 + i * 250, "sine", 0.08, i % 2 ? 0.4 : -0.4, "pluck"); noise(b, t + i * 0.025, 0.02, 0.15, 0, true, 200); } }
function boom(b, t, v) { tone(b, t, 1.0, 90, 30, "sine", v, 0, "pluck"); noise(b, t, 0.6, v * 0.2, 0, false, 5); }

// 24-bit PCM WAV, 48,000 Hz, two channels.
function wavBytes(b) {
  var n = b.l.length, data = n * 6, out = new Uint8Array(44 + data), v = new DataView(out.buffer);
  var str = function (o, s) { for (var i = 0; i < s.length; i++) out[o + i] = s.charCodeAt(i); };
  str(0, "RIFF"); v.setUint32(4, 36 + data, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, SOUND_RATE, true); v.setUint32(28, SOUND_RATE * 6, true); v.setUint16(32, 6, true); v.setUint16(34, 24, true);
  str(36, "data"); v.setUint32(40, data, true);
  var o = 44;
  for (var i = 0; i < n; i++) for (var c = 0; c < 2; c++) {
    var ch = c ? b.r : b.l;
    var s = Math.round(Math.max(-1, Math.min(1, ch[i])) * 8388607); if (s < 0) s += 16777216;
    out[o++] = s & 255; out[o++] = (s >> 8) & 255; out[o++] = (s >> 16) & 255;
  }
  return out;
}
return { SOUND_RATE: SOUND_RATE, SOUND_GUIDE: SOUND_GUIDE, SHOW_GUIDE: SHOW_GUIDE, SOUND_NAMES: SOUND_NAMES, makeSound: makeSound, wavBytes: wavBytes };
}
var SK = SonaSoundKit();
