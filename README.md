# Sona Game Shows

Five game shows and eight pricing mini games in one app, made for blind and sighted players.
Your host, Sunny, reads every screen aloud. Choose with the number keys or the buttons. Everything you win goes into one Sona Bank.

It runs on Linux (GTK 3 with GJS), Android, Windows, and in any web browser, including iPhone:
https://sona-groop.github.io/sona-game-shows/

## The shows

They play like famous TV game shows, but the names, questions, host, music and sounds are all our own.

- **Sona Brain Board**: pick a category and a dollar amount, then answer the clue before the other two players. A wrong answer costs money, so you may pass. Lucky Clues are hidden on the boards, where you bet what you like. The Double Round is worth twice as much. Then everyone bets on the Last Clue. There are 28 categories of 5 clues each, and 16 Last Clues.
- **Sona Crowd Favorites**: guess the most popular answers from the Sona crowd. Win the face-off to play the round. Three strikes and the other team can steal. The last rounds count double and triple. Win the game to play the Lightning Round: you and your teammate answer five quick questions, and 200 points wins $20,000. There are 45 questions. The crowd answers were made up for the game; they are not from a real survey.
- **Sona Million Climb**: 15 questions up a money ladder from $100 to $1,000,000. $1,000 and $32,000 are safe. Three helps, each used once: Remove Two, Ask the Crowd and Call a Friend. From question 6 you lock in your answer. Walk away any time. There are 110 questions in five levels.
- **Sona Price Party**: bid on prizes in the bidding row, closest without going over. Win and you play a pricing mini game. Then spin the Big Wheel, closest to one dollar without going over, with a $1,000 bonus for exactly one dollar. The winner bids on a showcase, and within $250 wins both showcases.
- **Sona Back to School**: ten questions, two from each grade, first to fifth. Choose a classmate who can help: Peek at their answer, Copy it, or be Saved once. $25,000 is safe. Answer all ten for $500,000, then try the million dollar question. There are 100 school questions and 10 million dollar questions.

## The Pricing Mini Games

Played inside Sona Price Party, and on their own from the Mini Games tab:

- **Up or Down**: say whether the real price of four groceries is higher or lower than the tag.
- **Three Price Tags**: choose the right price tag out of three, three times.
- **Digit by Digit**: win a car by choosing each digit of its price from two choices.
- **Shopping Target**: buy groceries until your total is between $20 and $22.
- **Bounce Board**: win chips by pricing groceries, then drop them down a board of pegs into slots worth up to $10,000. You hear each bounce.
- **Mountain Hiker**: guess three prices. The hiker climbs one step for every 50 cents you are off. Don't let him fall.
- **Bargain Pick**: pick the cheaper item in four pairs.
- **Line Them Up**: put three prizes in order from cheapest to most expensive to win a car.

Prices are game prices, close to typical United States store prices around 2026, not prices from any store. No brand names are used.

## Settings

- **Level**: Easy, Medium or Hard. It changes how good the other players are, and how strict some mini games are.
- **Game length**: Quick or Standard, for Brain Board, Crowd Favorites and Price Party.
- **Answers**: choose from a list, or type your answers in Brain Board and Crowd Favorites. Typed answers forgive small spelling slips, and "what is" is fine but not needed.
- Host voice, voice speed, sound effects and their volume, large text and high contrast.

## Keys

- Number keys 1 to 9 choose. R or F5 hears it again.
- F1 help. F2 voice on or off. F3 sound effects on or off. Escape goes back.
- Control+1 to 6 open the tabs: Shows, Mini Games, My Bank, Sign In, Settings, About.
- When a box to type in appears, it has focus. Type and press Enter.

Every control has a name for screen readers (Orca and Linda on Linux, TalkBack on Android, NVDA and Narrator on Windows). With a screen reader running on Linux, the app does not read buttons itself, but the host still reads every screen.

## Profiles, the Sona Bank and badges

Make a profile with an optional password, or play as a guest. Your Sona Bank adds up your winnings from every show. My Bank lists your best in each show, your recent shows and 18 badges, like New Wheels for winning a car and Millionaire for the top prize. Everything stays on your own device. Nothing is sent anywhere.

## Sounds

Every sound is made by the app itself, with a small synthesizer, at 48,000 Hz in stereo. On Linux they are saved as 24-bit WAV files. There are 23: a doorbell, chimes, a buzzer, crowd cheers and aww, applause, trumpets, a sad slide, a cash register, a drum roll, a thinking tune, the Big Wheel clicking, chips bouncing off pegs, footsteps, a fall and a school bell.

## Build and install

- Linux with Nix (Sona, NixOS): `nix-build`, then run `result/bin/sona-game-shows`. Or `bash scripts/build-linux.sh` to build and install for your user.
- Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`. Keep `release.keystore` and its password file safe; they are not in git, and phones only accept updates signed with the same key.
- Windows: `cd windows && ./build.sh` makes the installer and a zip.
- Web: open `www/index.html`, or the GitHub Pages address above.

## Tests

- `node tests/test_shows.js`: a robot plays every show and mini game 168 times on every setting (more than 2,000 games) and checks every screen. It also checks the questions themselves. Nix runs it during the build.
- `electron tests/web_smoke.js`: plays the web app with the keyboard on a hidden display.
- `GAME_SHOWS_SELFTEST=1 GAME_SHOWS_SILENT=1 sona-game-shows`: the Linux app plays every show with the number keys on a hidden display.

## License

Sona Game Shows
Copyright (C) 2026 Carol and Josh (jhdrummer3)

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. See `LICENSE`.
