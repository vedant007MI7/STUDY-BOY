# RETRO ARCADE: click-by-click guide

Goal: one URL that opens a retro console. Ten games (your five apps plus ALGO TREE, OOPS, DEVOPS, CS CORE and INTERVIEW ROOM) open **inside the screen**, and your progress saves to a database automatically from any device.

Do **Part A first** (runs on your PC, 10 minutes). Do **Part B** when you want the live URL (30 minutes, free).

---
## PART A: Run on your computer with VS Code

1. **Install Node.js.** Go to https://nodejs.org → click the **LTS** download (must be version 22 or higher) → run the installer → keep clicking Next.
2. **Install VS Code** from https://code.visualstudio.com if you don't have it.
3. **Unzip** `retro-arcade.zip`. Right-click → Extract All. You get a folder called `arcade`. Move it to Documents.
4. In VS Code: **File → Open Folder…** → choose that `arcade` folder → click **Yes, I trust the authors**.
5. Open the terminal: **Terminal → New Terminal** (or press Ctrl+\`).
6. Type `node -v` and press Enter. It must show `v22.…` or higher. If it says "not recognized", close and reopen VS Code (Node was just installed).
7. **Create the password file (recommended).**
   - In the left file list, right-click `.env.example` → **Copy**; right-click empty space → **Paste**.
   - Right-click the copy → **Rename** → type exactly `.env` → Enter.
   - Open `.env`; change the line to `PASSWORD=mypassword123` (your own password, no spaces or quotes). Press Ctrl+S.
8. In the terminal type `node server.js` and press Enter. You should see "RETRO ARCADE is running", the address `http://localhost:3000`, and "Login: password required".
9. **Open http://localhost:3000** in your browser, enter your password, and press Enter on the console. Use arrow keys + Enter, the on-screen buttons, or tap a game. The game zooms open inside the screen.
10. To go back: the yellow **B · EXIT TO MENU** button under the screen, the **⏏ MENU** pill inside the game, or the browser Back button.
11. To stop the server: click in the terminal and press **Ctrl+C**.

The corner pill in each game shows **● SAVED** when the database has your latest change.

---
## PART B: Make it live (free), Neon + GitHub + Render

### B1. Database (Neon)
1. Open https://neon.tech → **Sign up** (Google or GitHub is fastest).
2. **Create project** → name `retro-arcade` → pick the region nearest India (Singapore if offered) → **Create**.
3. On the dashboard click **Connect**. Tick **Show password**. Copy the whole connection string starting with `postgresql://`.
4. Paste it into a Notepad file for now. **Keep it private.** You do not need to create any tables; the server makes them itself.

### B2. Code on GitHub
1. Go to https://github.com → **Sign up** or sign in → click **+** (top right) → **New repository**.
2. Name `retro-arcade` → choose **Private** → **Create repository**.
3. Back in VS Code, click the **Source Control** icon in the left bar (the branch symbol) → **Initialize Repository**.
4. Type a message such as `first version` in the box → click **Commit** → if it asks to stage all changes, choose **Yes**.
5. Click **Publish Branch** → choose **Publish to GitHub private repository** → sign in to GitHub when the browser opens → confirm.
   The `.gitignore` file already keeps `.env`, `data/` and `node_modules/` out, so your password and data are not uploaded.

### B3. Server (Render)
1. Open https://render.com → **Get Started** → **Sign in with GitHub** → allow access to the `retro-arcade` repo.
2. Click **New +** → **Web Service** → pick `retro-arcade` → **Connect**.
3. Fill in:
   - **Name:** retro-arcade (this becomes your URL)
   - **Region:** Singapore
   - **Branch:** main
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
4. Open **Environment Variables** → **Add** three:
   - `NODE_VERSION` = `22`
   - `PASSWORD` = your password
   - `DATABASE_URL` = the Neon string from B1
5. Click **Create Web Service**. Wait 2-4 minutes until the log says **Your service is live**.
6. Click the `https://retro-arcade-xxxx.onrender.com` link. That is your permanent URL: bookmark it, and on your phone use the browser menu → **Add to Home screen**.

### B4. Check that it saves
1. On the laptop open your URL, play any game, and do something (solve a problem, tick a topic). Wait for **● SAVED**.
2. On your phone open the same URL, log in, open the same game. Your change should be there.

---
## Daily use and updating
- **First visit after idle:** Render's free plan sleeps after about 15 minutes. Opening the app then shows the Study-Boy console with Render's own start screen inside it, and the app opens by itself. Progress is not lost. **FULL SCREEN** on the console shows Render's page on its own.
- **This comes from `public/sw.js`.** A device gets a new version of it only when it opens the app while the server is awake, so open the app once on each device right after deploying. A browser that has never opened the app shows Render's plain page the first time (now and then a 502: refresh once or twice, a few seconds apart).
- **Change an app:** replace the file in `apps/` (keep the same file name), then in VS Code Source Control: **Commit** → **Sync Changes**. Render redeploys automatically and your progress stays.
- **Backup:** menu → **💾 SAVE FILES → DOWNLOAD BACKUP**. Do this now and then.
- **See an app in its original look:** add `?plain=1` to the address, e.g. `/app/jslab?plain=1`.
- **Edit the look:** all app styling is in `retro.css` (cream + ink + terracotta tokens at the top); the hub's own skin is the CLEAN SKIN block in `public/index.html`.
- **Animated lessons:** `viz/core.js` is the engine, `viz/viz.css` its styles, and `viz/lessons-*.js` hold the lessons. Each lesson is `ARCVIZ.lesson('<app>', '<topic-id>', {...})` and appears above the first heading of that topic. Add a file named `lessons-<x>.js` and restart; no other wiring. Add `?plain=1` to an app URL to see it without styling or lessons.

## Problems?
| Symptom | Fix |
|---|---|
| `node` is not recognized | Reinstall Node 22 LTS, restart VS Code |
| `Cannot find module 'node:sqlite'` | Node is older than 22.5, update it |
| Page asks for a password you forgot | Change `PASSWORD` in `.env` (local) or in Render → Environment, then restart |
| Render says build failed | Open Logs and send me the last 20 lines |
| Phone can't open the local address | Same Wi-Fi? Allow Node in the Windows firewall prompt |
| Progress missing on a new device | Pill must say ● SAVED on the first device; check you used the same URL |

---
## Split screen (open several games at once)
- Menu: press **⧉ SPLIT SCREEN** (or the **S** key), tick 2-4 games, press **OPEN**.
- Inside a game: **⧉ ADD SCREEN** (under the screen) or the **＋** in a screen's title bar adds another one side by side.
- Close any single screen with its **✕** (or its ⏏ MENU pill). Closing the last one goes back to the menu.
- Drag the thin bar between screens to resize them. On a phone the screens stack top and bottom (max 2).

## Hide / show the left column
Every app has a small panel button at the top-left (same icon as Claude's sidebar button). Click it, or press **Ctrl+B**, to hide the left topic column and give the content the full width. Click again to bring it back. It remembers your choice on each device. On narrow screens (phones, or a narrow split-screen pane) the app's own ☰ menu is used instead.

## Notes (on every screen)
- **📝 button** (bottom-right of every game, above the SAVED pill): opens a floating note card for the screen you are on. Press **＋** to write a note.
- **✂ SELECT AREA** works like the Windows snipping tool: click it, drag a box around anything on the screen, and that area becomes the note's picture. **📸 FULL** captures the whole screen. **🖥 SCREEN** takes an exact capture of the browser tab (PC browsers, asks permission). **🖼 IMAGE** adds a picture file.
- **Windows snip works too:** press **Win+Shift+S**, drag, then **Ctrl+V** on the page (or in the note box). The snip is added to a note.
- **❝ TEXT** (or the **📝 NOTE THIS** pop-up that appears when you select text) keeps selected text as a quote.
- Notes belong to the exact topic/problem/algorithm you were on. Whenever you come back to that screen, its notes pop up again. **—** minimizes them to the small 📝 button, and you can drag the card by its yellow title bar.
- **Left column → 📝 NOTES tab** (next to 📚 TOPICS): every note from all games, grouped by game → section → topic. Click a note to jump to its screen (it opens the right game for you). Use the search box, or switch to THIS GAME.
- Notes are stored in your database, so they appear on every device. They are included in the SAVE FILES backup.
- On the CODE ARENA problem pages there is no left column, so use the floating 📝 there; the NOTES tab shows on its topic list page.


---

## ALGO TREE (the 6th game)

Open ALGO TREE from the console (press **5**). It answers: "which algorithm does this problem need?"

1. **Walk the tree.** Start at the big green START HERE bubble and click the card that matches the main thing in your problem (Array, String, Graph, "What does the question ask for?", "Use the constraints"...). Keep clicking the clue that matches until you reach a coloured pill: that is the algorithm. Click a card to go deeper, use the crumbs at the top to go back.
2. **Or search.** Paste the problem statement (or just its name) in the box on the start page and press FIND THE ALGORITHM. You get the best matching algorithms, the path in the tree, and (if the title is in your bank) which sub-topic it is filed under.
3. **On an algorithm page** you get: when to use it, the core idea, complexity, what to watch out for, a JavaScript template (for the common ones), every way to reach it in the tree, and the real problems from your 3,161-problem bank for that topic. Click a problem to open it in CODE ARENA (it opens next to ALGO TREE in split screen).
4. **MARK AS LEARNED** (top and bottom of an algorithm page) ticks it off; the bar in the left column counts your progress and syncs across devices like everything else.

### Editing or extending the tree later

The tree is generated from text files in `tools/algotree/`:

- `tree.txt`: the branches. One line per node, indented with two spaces per level: `Label | example words => algorithm-id, algorithm-id`
- `leaves1.txt`, `leaves2.txt`, `leaves3.txt`: the algorithms (`id|Name|bank sub-topics|use when|core idea|time|watch out`)
- `code.txt`: JavaScript templates (`@@algorithm-id` then the code)

After editing, run `python tools/algotree/build.py` once (it rewrites `apps/algotree.html`), then commit and push as usual. Or just send me the additions and I will do it.

## Topic pages in OOPS, DEVOPS and CS CORE

- **MARK AS LEARNED** is at the top and the bottom of every topic. Press either one again to un-mark.
- **QUICK CHECK** answers are saved and sync across devices. **RETAKE QUESTIONS** clears that page's answers so you can try again (the topic stays learned).
- Answering the last question on a page marks the topic as learned, even if an answer was wrong.

## OOPS (7th game)
Object-oriented concepts from A to Z: 99 topics in 13 sections (foundations, four pillars, class mechanics, relationships, SOLID, JavaScript OOP, design patterns, LLD, smells, concurrency, language comparison, interview bank), JavaScript, C++, C#, Java and Python examples (JavaScript ones can be run), interview questions, quiz, flashcards, A to Z index and glossary. To edit: change the text files in `tools/oops/` (`c*.txt`, `d*.txt`, `j1.txt` Java, `p1.txt` Python, `q1.txt` quiz, `glossary.txt`) and run `python tools/oops/build.py`, which regenerates `apps/oops.html`. Restart the server after rebuilding. Topic format: `=S Section`, `=T id | Title | summary | keywords`, body text, `:code js ... :end`, `:iq question` + answer, `:mcq question` with `-`/`+` options, `:trap`.

### OOPS content files (updated)
`tools/oops/c*.txt` define topics (`=S Section`, `=T id | Title | summary | keywords`). Later files (`d1.txt` ...) can append to an existing topic with `=A topic-id` followed by extra `:code cpp` / `:code cs` blocks (each ends with `:end`), `:mcq` and `:iq` entries, and can add new topics to an existing section by repeating its `=S` name. Language tab keys: `js`, `cpp`, `cs`, `java`, `py`. Only JavaScript has a RUN button. After editing run `python tools/oops/build.py` and restart the server.

## DEVOPS (8th game)
Tracks: Backend and APIs, C# and .NET, SQL Server and SSMS, Azure services, Docker, Kubernetes, CI/CD + IaC + Git, Linux/networking/SRE. Each topic has a description, optional example code, interview questions with a SHOW ANSWER button and a quick check; quiz and flashcards work for all tracks or per track.
Content lives in tools/devops/g1..g9.txt and glossary.txt (`term|meaning` per line), same format as OOPS; g9 holds extra quiz questions. The build script mixes the order of quiz options, so write the right answer with `+` in any position. Edit, then `cd tools/devops && python3 build.py` and restart the server.

## CS CORE (9th game)
Tracks: Operating Systems, Computer Networks, DBMS Theory, Computer Organization, Programming Fundamentals, Software Engineering and Security. Same format as DEVOPS (topic description, interview questions with SHOW ANSWER, quick check, per-track quiz and flashcards). Content: tools/cscore/g1..g9.txt and glossary.txt; rebuild with `cd tools/cscore && python3 build.py`, restart the server.

## INTERVIEW ROOM (10th game)
- **Question bank:** behavioural and HR questions with what is being tested, how to answer, an example to adapt, and an answer builder (Situation, Task, Action, Result) that saves as you type. **Practise** gives you two minutes to say it aloud.
- **Mock interview:** HR, behavioural, technical rapid fire, full loop, system design, or your own questions, with a timer and your own rating. Past sessions are under History.
- **Machine coding:** timed problems with tests that run in your browser, hints, a reference solution and a design checklist.
- **My questions:** add the questions you were asked so they show up in mocks.
- **To edit:** `tools/interview/questions.py` (questions), `tools/interview/problems.js` (problems; check them with `node verify.js`), then `python3 tools/interview/build.py` and restart the server. The technical and system design rounds are copied from CS CORE, OOPS, DEVOPS and SYSTEM DESIGN at build time, so rebuild this after changing those.

