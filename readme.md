Testing a new golf game here


A cheeky, pick-up-and-play golf game for the browser. One self-contained HTML page, no dependencies.

- **Formats:** Strokeplay, Wolf, 9s, Matchplay, Foursomes, Pairs, Stableford (3, 6, 9 or 18 holes)
- **Golfers and skills:** six golfers; Driving, Approach, Chipping, Sand play and Putting level 1–10 from the shots you hit
- **Rivals:** eight NPCs, each an agent with its own persona, shot-choice policy, mood, per-hole game plan and a deep bag of stock insults. They run entirely in the page and use no model calls
- **Quick start:** pick a course and how many partners, and play strokeplay straight away
- **Gags:** water, bunkers, missed greens, putts that die or run away, monster drives and long putts each get a silly animation (rivals celebrate a long putt in character). Tap to skip; Settings turns them down or off, and mutes the synthesised sound
- **Trash talk:** on your turn, or while a rival lines up a shot, tap Trash talk. A dig tilts them and wrecks their next shot, though cool, savvy rivals (Margot, Peggy, Tom) sometimes get fired up instead. Push one too far and they chase you across the course with a club, then you're Rattled (wider swing, faster meter) for the rest of the hole and the next. Hotheads snap sooner
- **Sarcasm:** every gag now has a snide subtitle, written to you for your shots and about the rival for theirs, and there are 5 to 6 variants of each gag. The language is crude on purpose (British pub: arse, bollocks, wanker, the odd f-word). Settings has a **Language: Rude / Mild** switch (Rude is the default). Mild swaps the swearing for gentler words as the text goes on screen (`mildify()` in `01-util.js`) and leaves the insults alone, and `test/sim.mjs` checks that no swearing survives in any string. Mind the audience before putting the Rude version on itch.io.
- **Screen zones:** the text never lands on top of the animation. The top lane (under the HUD) holds the subtitle during a gag, and the toasts and rival chatter, in separate rows, the rest of the time. Animations, with their own bubbles and captions, get the stage below it. While an animation plays, toasts and chatter wait their turn. Bubbles and captions that would collide are nudged apart (`claim()` in `03b-sprites.js`; zones are set at the top of `08-game.js`).
- **Gamesmanship:** the Trash talk button is now a menu: roast, backhanded compliment, “I’ll give you that”, cough on the backswing (only while they line up) and a bribe that costs wallet money. Peggy and the Rev refuse bribes, and sometimes the sneaky ones take the money and play well.
- **Feuds:** Margot v Bunny, Peggy v Chad, Tom v Kev, the Rev v Gary. When both are in your group they snipe, and sometimes stop and have a full argument. Grudges are kept in the career save and shown on the rivals page.
- **Gary’s card:** he sometimes shaves a stroke. You can call him out when he marks it, but be right: a wrong call costs you a stroke.
- **Hazards:** a goose, a runaway buggy, sprinklers (slow greens), a gust (new wind), a dog that moves your ball, and Kev’s speaker (a faster meter).
- **Side bets:** before a drive or approach a rival may offer a punt from £1 up to a tenner on Mayhem that you will miss the fairway or green. Settled from your wallet.
- **Chaos:** Gentle, Normal or Mayhem, on the setup screens and in Settings, scales how often all of the above happens.
- **Eighteen holes everywhere:** every course now plays a full eighteen. Nine-hole courses get an invented back nine, sized to suit (Sodden’s nine are hand-written; the others are generated). The tag on the course card says so.
- **Pro shop:** spend your wallet on specialist kit. The Gunpowder Driver (£35) goes 300 yards off the tee, Sniper Irons (£30) fly about twice as straight, and the Laser Putter (£30) draws the whole putt and sets your aim on the best line. Spin-Glitter Balls (a sleeve of six for £8, one used per hole) add a fifth to full shots but about one in five swerves out of bounds. Switch any of it off from the shop.
- **Out of bounds:** a ball that leaves the course gets its own gag (a gnome, a bus, a marshal, a gull, a runaway ball), and a glitter swerve gets its own, rainbow-flavoured ones.
- **Holes in one:** aim at the pin on a tee shot and hit it decently and the odds of it dropping go up a lot (a well-aimed, decent shot at a par 3 drops about 1 time in 8, against roughly 1 in 100 before). Rivals get half the boost. An ace gets a big celebration (fireworks, sheep judges or a round of drinks), always plays unless animations are off, and counts in the Locker room.
- **Golf clubs and money:** bet up to £5 a round (everyone in the group matches it, winner takes the pot) and pay subs every 10 rounds at one of five clubs
- **Course Forger:** turns OpenStreetMap golf data, a map screenshot, or a description into a playable, shaded hole

## Build and test

```
node build.mjs        # writes dist/index.html
node test/sim.mjs     # headless rounds in every format on every course
node test/routes.mjs  # mapped hole routes, doglegs and landing corridors
```

Open `dist/index.html` in a browser to play. The Course Forger's Claude-backed parts (screenshot survey, description layout) and cross-device saves only light up when the page is published as a Claude artifact
with the `sample` (images), `db` and `user` capabilities; everywhere else the game falls back to a keyword parser and localStorage.

## Adding real courses

`tools/import-course.mjs` fetches the OpenStreetMap golf layout around a Google Maps lat/long and adds it as a built-in course, optionally as a golf club's home course. The `course-creator` agent (`.claude/agents/course-creator.md`) drives it: send it coordinates, a name and a club.

```
node tools/import-course.mjs --at "51.2345, -0.5432" --id rabbit-warren --name "Rabbit Warren" --club rabbit --dry-run
```

Courses OpenStreetMap hasn't mapped can be built from their scorecard instead (`courses/scorecards/*.json`, see `tools/scorecard-course.mjs`): par, yardage and whatever is known about each hole's shape.

```
node tools/scorecard-course.mjs --all
```

Imported courses live in `courses/*.json` and are compiled into `src/js/02b-real-courses.js` (generated; don't edit it).
Map data © OpenStreetMap contributors, ODbL.

Magpie, High Trees, Rabbit Warren and Darkerthanusual Heath use routes traced from the supplied course overview maps. Their editable configurations are in `courses/scorecards/`; rebuild with `node tools/scorecard-course.mjs --all`. A hole's `route` is an ordered list of `[x, y]` image points from tee to green, including each bend. The generator rotates the opening shot upwards and scales the route to the existing card yardage, then creates the fairway along it. These are approximate playable reconstructions: widths, bunkers, trees and water shapes are illustrative rather than surveyed terrain. Rabbit Warren keeps nine physical holes, matching the map's paired 1/10–9/18 numbering.

## Publishing on the web (GitHub Pages)

`.github/workflows/pages.yml` builds the game, runs the tests and publishes `dist/index.html` to https://keanetheory.github.io/badlies/ on every push to `main`. A failing test stops the publish.

One-time setup: on github.com open the repo's **Settings -> Pages** and set **Source** to **GitHub Actions**. Then push to `main`, or run the workflow from the **Actions** tab.

The published game runs in the same offline mode as on itch.io (below). Saves stay in each player's browser.

Any other static host works too: build, then upload `dist/index.html`.

## Publishing on itch.io

1. Build: `node build.mjs`, or without Node: `powershell -ExecutionPolicy Bypass -File build.ps1`.
   Either writes `dist/badlies-itch.zip` with `index.html` at its root.
2. On itch.io, create a new project with **Kind of project: HTML** and upload the zip.
   Tick **This file will be played in the browser**.
3. Embed options:
   - Viewport: **960 × 640** (the game resizes to fit any size, so another size is fine)
   - **Mobile friendly** on, orientation **Default**; the layout works in portrait and landscape
   - **Fullscreen button** on
   - Leave **Automatically start on page load** off so the click-to-play button gives the frame keyboard focus
   - SharedArrayBuffer support is not needed

On itch the game runs in its offline mode: rivals, the map-data importer and the keyword hole parser all work.
The screenshot survey in the Course Forger needs a Claude artifact host and stays unavailable.
Saves go to localStorage, so they stay in the player's browser for itch.io and are not shared across devices.
The page loads its two display fonts from Google Fonts and falls back to system fonts if that request is blocked.

## Layout

| File | What it does |
| --- | --- |
| `src/js/01-util.js` | RNG, geometry, noise |
| `src/js/02-course.js` | Hole model, procedural generator, built-in courses |
| `src/js/02b-real-courses.js` | Courses imported from OpenStreetMap (generated) |
| `src/js/03-render.js` | The shaded course painter |
| `src/js/03b-sprites.js` | Procedural cartoon golfers and props for the gags |
| `src/js/04-engine.js` | Shot and putting physics, skills, XP |
| `src/js/05-agents.js` | Rival personas, shot policy, game plans, insults, commentary |
| `src/js/06-round.js` | Formats, turn order, scoring, wager pot, and `gagFor()` which says which gag a shot earns (no DOM) |
| `src/js/07-forger.js` | Map-data importer, survey prompts, offline hole parser |
| `src/js/08-game.js` | Play screen: camera, swing meter, turns |
| `src/js/08a-sfx.js` | Synthesised sound effects (WebAudio, no files) |
| `src/js/08b-gags.js` | The gag animations, how often they play, and the draw hook |
| `src/js/08c-chase.js` | The chase scenes and the Trash talk button |
| `src/js/02c-back-nines.js` | Invents the back nine for any built-in course with fewer than eighteen holes |
| `src/js/05c-gear.js` | The Pro shop: gear prices, buying, switching on and off, glitter balls (rules only, tested by `test/sim.mjs`) |
| `src/js/08b3-ob-ace.js` | The out-of-bounds and hole-in-one gags |
| `src/js/05b-mischief.js` | Chaos, gamesmanship, feuds, hazards, Gary’s card and side bets: rules and words only (tested by `test/sim.mjs`) |
| `src/js/08b2-more-gags.js` | Extra gag variants and the sarcastic subtitles |
| `src/js/08d-hazards.js` | The hazard and feud scenes, and when they fire |
| `src/js/08e-mischief.js` | The gamesmanship menu, Gary’s call-out and side-bet screens |
| `src/js/09-app.js` | Saves, menus, golf clubs and wallet, Course Forger screen, boot |
| `tools/import-course.mjs` | Real-course importer (OpenStreetMap) used by the course-creator agent |
| `tools/scorecard-course.mjs` | Builds a course from a scorecard when the map data is missing |
| `tools/course-lib.mjs` | Shared checks and output for both course tools |
