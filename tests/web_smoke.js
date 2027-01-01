// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the phone, Windows and web app on a hidden display: electron tests/web_smoke.js
// (GS_URL: test the page from a web address). Speech is a list; sound is muted.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), os = require("os"), path = require("path");
app.commandLine.appendSwitch("mute-audio");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "gs-")));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 420, height: 860, show: false });
  const errors = [];
  win.webContents.on("console-message", (e, level, message) => { const m = e.message || message, l = e.level !== undefined ? e.level : level; if (l === "error" || l === 3 || l === "warning" || l === 2) errors.push(m); });
  let out;
  try {
    if (process.env.GS_URL) await win.loadURL(process.env.GS_URL); else await win.loadFile(path.join(__dirname, "..", "www", "index.html"));
    out = await win.webContents.executeJavaScript(`(async () => {
      const tick = ms => new Promise(r => setTimeout(r, ms));
      const btns = () => [...document.querySelectorAll("#main button")];
      const go = t => { const b = btns().find(b => b.textContent === t) || btns().find(b => b.textContent.startsWith(t)); if (!b) throw new Error("no button " + t + " on " + document.title + ": " + btns().map(b => b.textContent).join(" | ")); b.click(); };
      const key = k => document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
      const ok = (c, m) => { if (!c) throw new Error(m); };
      const said = []; window.speechSynthesis.speak = u => said.push(u.text); window.speechSynthesis.cancel = () => {};
      const saved = () => JSON.parse(localStorage.getItem("sonagameshows"));
      go("New profile"); const ins = document.querySelectorAll("#main input"); ins[0].value = "Sam"; ins[1].value = ins[2].value = "pw1"; go("Make my profile"); await tick(300);
      ok(document.title.startsWith("Shows"), "signed in: " + document.title);
      go("Sign In"); go("Switch profile"); go("Sam"); document.querySelector("#main input").value = "nope"; go("Sign in"); await tick(200); ok(document.title.startsWith("Password"), "wrong password refused");
      document.querySelector("#main input").value = "pw1"; go("Sign in"); await tick(200);
      ok(said.some(t => t.indexOf("Welcome back, Sam") >= 0), "the host speaks");
      // Play every show and mini game to the end, with number keys and typing.
      const ids = SHOWS.map(s => s.id).concat(MINIS.map(m => m.id));
      let screens = 0;
      for (const style of ["choose", "type"]) {
        go("Settings"); const sel = document.getElementById("s_answers"); sel.value = style; sel.dispatchEvent(new Event("change"));
        const len = document.getElementById("s_length"); len.value = "Quick"; len.dispatchEvent(new Event("change"));
        for (const id of ids) {
          go("Shows");
          if (SHOWS.some(s => s.id === id)) key(String(SHOWS.findIndex(s => s.id === id) + 1));
          else { key(String(SHOWS.length + 1)); key(String(MINIS.findIndex(m => m.id === id) + 1)); }
          const open = topLevel(rec(), id);
          ok(document.activeElement.textContent === "Play level " + open && document.querySelector("#main").textContent.indexOf("To finish this level, ") > 0, "levels page: " + document.title);
          if (style === "type") {
            // The last level, by typing its number. A level that is not open is refused.
            rec().levels[id] = 399; startPage(id);
            const box = document.getElementById("level"), enter = () => box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
            box.value = "401"; enter(); ok(document.activeElement === box, "level 401 is refused");
            box.value = "400"; enter();
          } else key("1");
          const played = style === "type" ? 400 : open;
          ok(document.title.indexOf("Sona Game Shows") > 0 && btns().some(b => b.textContent.startsWith("4 players")), "players page");
          const count = style === "choose" ? 1 : 1 + (ids.indexOf(id) % 4);
          key(String(count));
          for (let k = 2; k <= count; k++) { ok(document.title.indexOf("player " + k) >= 0, "choose player " + k + ": " + document.title); go("Play as a guest"); }
          let guard = 0;
          while (!shown.done && guard++ < 600) {
            screens++;
            ok(document.querySelector(".reading").textContent === shown.text, "the screen shows the host's words");
            const inp = document.getElementById("answer");
            if (shown.input) {
              ok(document.activeElement === inp, "the answer box has focus on " + document.title);
              inp.value = /bet|bid/i.test(shown.input.label) ? String(20 + Math.floor(Math.random() * 900)) : /cents/.test(shown.input.label) ? "2.99" : "pizza";
              inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
            } else {
              const real = shown.choices.map((c, i) => i).filter(i => i < 9 && !/^Hear |^Walk away|^Help:/.test(shown.choices[i].label));
              const i = real.length ? real[guard % real.length] : 0;
              ok(document.activeElement && document.activeElement.tagName === "BUTTON", "a button has focus on " + document.title);
              key(String(i + 1));
            }
          }
          ok(shown.done, id + " finished");
          ok(sess.game.lv === played, "played level " + played);
          if (shown.nextLevel) ok(document.activeElement.textContent === "Go on to level " + (played + 1), "the next level has focus");
          ok(btns().some(b => b.textContent === "Back to the list"), "back button at the end");
        }
      }
      const r = saved().users.Sam.record;
      ok(r.history.length === ids.length * 2, "every show saved: " + r.history.length);
      // A second profile joins a game with its password, and its winnings are saved too.
      go("Sign In"); go("Make a new profile"); { const i2 = document.querySelectorAll("#main input"); i2[0].value = "Lee"; i2[1].value = i2[2].value = "pw2"; go("Make my profile"); await tick(300); }
      go("Sign In"); go("Switch profile"); go("Sam"); document.querySelector("#main input").value = "pw1"; go("Sign in"); await tick(300);
      key("1"); key("1"); key("2"); go("Lee"); document.querySelector("#main input").value = "pw2"; go("Sign in"); await tick(300);
      ok(document.title.startsWith("Sona Brain Board"), "two player Brain Board started: " + document.title);
      // Save and leave partway, then continue.
      for (let i = 0; i < 4; i++) { if (shown.input) { const a = document.getElementById("answer"); a.value = String(20 + Math.floor(Math.random() * 900)); a.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); } else key("1"); }
      const textBefore = shown.text;
      go("Save and leave");
      ok(saved().users.Sam.saved.board && saved().users.Sam.saved.board.actions.length === 4, "game saved with its moves");
      go("Continue Sona Brain Board"); ok(shown.text === textBefore, "continued exactly where it was left");
      let g2 = 0;
      while (!shown.done && g2++ < 600) { if (shown.input) { const a = document.getElementById("answer"); a.value = String(20 + Math.floor(Math.random() * 900)); a.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); } else { const real = shown.choices.map((c, i) => i).filter(i => i < 9 && !/^Hear |^Help:/.test(shown.choices[i].label)); key(String((real[g2 % real.length] || 0) + 1)); } }
      ok(shown.done && /Final standings/.test(shown.text), "two player game finished with standings");
      ok(!saved().users.Sam.saved.board, "a finished game is no longer saved");
      ok(saved().users.Lee.record.history.length === 1, "the second player's winnings were saved");
      go("My Bank"); ok(/Sona Bank has \\$/.test(document.querySelector(".reading").textContent), "bank page");
      go("About"); ok(document.querySelector(".reading").textContent.indexOf("Crowd Favorites") > 0, "help page");
      key("Escape"); ok(document.title.startsWith("Shows"), "Escape goes back");
      return "OK: profile, password, players 1 to 4, save and continue, " + ids.length + " shows and mini games twice (" + screens + " screens), bank " + dollars(r.bank) + ", " + r.badges.length + " badges, help; " + said.length + " messages spoken";
    })()`);
  } catch (e) { out = "FAILED: " + e.message; }
  console.log(out);
  if (errors.length) console.log("Console problems: " + errors.slice(0, 5).join(" | "));
  app.exit(out.startsWith("OK") && !errors.length ? 0 : 1);
});
