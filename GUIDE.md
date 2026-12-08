# RETRO ARCADE: click-by-click guide

Goal: one URL that opens a retro console. Five games (your five apps) open **inside the screen**, and your progress saves to a database automatically from any device.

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
- **First visit after idle:** Render's free plan sleeps after about 15 minutes, so the first load can take 30-60 seconds. Progress is not lost.
- **Change an app:** replace the file in `apps/` (keep the same file name), then in VS Code Source Control: **Commit** → **Sync Changes**. Render redeploys automatically and your progress stays.
- **Backup:** menu → **💾 SAVE FILES → DOWNLOAD BACKUP**. Do this now and then.
- **See an app in its original look:** add `?plain=1` to the address, e.g. `/app/jslab?plain=1`.
- **Edit the retro look:** all app styling is in `retro.css`.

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
