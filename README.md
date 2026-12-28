# 🕹 RETRO ARCADE: your 5 study apps in one console

**Start with GUIDE.md** (click-by-click, local + live).


One retro game-console menu. Ten games = your five apps plus ALGO TREE, OOPS, DEVOPS, CS CORE and INTERVIEW ROOM:

| Button | Opens |
|---|---|
| JS LAB | JSLab |
| CODE ARENA | LocalCode (practice bank) |
| SYSTEM DESIGN | SDLab |
| DSA LAB | DSALab |
| ALGO VISUAL | AlgoViz |
| ALGO TREE | Problem type to algorithm, practice mode |
| OOPS / DEVOPS / CS CORE | Topic notes, interview questions, quizzes, glossaries |
| INTERVIEW ROOM | Behavioural and HR practice, mock interviews, machine coding with tests |

Every change you make inside any app is saved to a **SQLite database** on the server (`data/arcade.db`) a second after you change it. Open the same address on another device and you get the same progress.

---
## Run it on your computer (step by step)

**Step 1. Install Node.js 22.5 or newer** (22 LTS or 24 is fine).
Download from https://nodejs.org, install, then check in a terminal:
```
node -v
```
It must print `v22.5.0` or higher. (No `npm install` is needed. There are zero dependencies.)

**Step 2. Unzip** `retro-arcade.zip` somewhere, e.g. `Documents/retro-arcade`.

**Step 3. Open a terminal inside that folder.**
- Windows: open the folder in File Explorer, click the address bar, type `cmd`, press Enter.
- Mac: right-click the folder, "New Terminal at Folder".

**Step 4. (Optional but recommended) set a password.**
Copy `.env.example` to `.env` and edit it:
```
PASSWORD=pick-something-long
PORT=3000
```
Leave `PASSWORD=` empty to run with no login (fine on your own laptop only).

**Step 5. Start it.**
```
node server.js
```
(or `npm start`). You will see:
```
This computer : http://localhost:3000
Phone / other : http://192.168.x.x:3000   (same Wi-Fi)
```
(A yellow "SQLite is experimental" warning is normal.)

**Step 6. Open http://localhost:3000** in your browser. Pick a game with the arrow keys + Enter, the on-screen D-pad/A button, or tap. Inside any game, the **⏏ MENU** pill at the bottom-right takes you back, and next to it you see **● SAVED** when the database has your changes.

**Step 7. Use it from your phone / another device (same Wi-Fi).**
Open the "Phone / other" address from Step 5 on the phone. Allow Node through the firewall if Windows asks. Progress is shared.

**Step 8. Stop it** with `Ctrl + C`. Your data stays in `data/arcade.db`.

### Moving your existing progress in
Your old progress lives in each browser's localStorage and is not automatically copied. The first time you open a game on the server it starts empty. If you want your old data, tell me and I'll add an "import from this browser" button; otherwise start fresh.

### Backups
On the menu, press **💾 SAVE FILES → DOWNLOAD BACKUP** to get one JSON file with everything. **RESTORE BACKUP** loads it back. The server also keeps the last 30 restore points per app automatically (`/api/history/<app>`).

### How conflicts are handled
If two devices edit the same app at the same time, the server notices, merges both sets of changes (the newer edit wins for the same item), and the page reloads once.

---
## Put it online
See **GUIDE.md**: free Neon Postgres database + Render web service. Set `DATABASE_URL` and the server uses Postgres instead of the local file.

## Files
```
server.js        the server + database + login
shim.js          injected into each app; saves/loads its data
public/index.html  the retro console menu
apps/*.html      your five apps, unchanged, plus algotree.html (generated, see tools/algotree/)
data/arcade.db   created on first run
```
To update an app later, just replace its file in `apps/` and restart. Your saved data is kept.
