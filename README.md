# StudySphere – one website for teachers & students (online + offline)

## What it does
**Teachers**
- Create classes. Each class gets a join code. Set a classroom (for in-person lessons) and a meeting link (for online lessons).
- Weekly timetable where **each session is Online or In person**, so hybrid classes work too.
- Post announcements, homework (with due dates and points), and notes or materials.
- See who handed in, and grade the work.
- Take attendance for online and in-person sessions and see the history.

**Students**
- Join a class with the code.
- Today's timetable: a **Join** button for online lessons, and the room for in-person ones.
- Hand in homework, see grades, read and download notes, check attendance %.

**Works offline**
- A service worker (`sw.js`) caches the app, so it opens with no internet. It can be installed on a phone or PC ("Add to Home screen" / "Install app").
- All data is saved on the device. An "Offline" badge shows when there's no connection, and buttons that need the internet (such as Join) are disabled.

## Run it
It's plain HTML/CSS/JS with no build step.
```bash
cd eduhub
python3 -m http.server 8000      # then open http://localhost:8000
```
Demo logins (password `demo`): `teacher@demo.com`, `student@demo.com`. You can also click the demo buttons.

To put it online for free, upload the folder to **GitHub Pages**, **Netlify** or **Vercel**. Offline mode needs HTTPS, which all three provide.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page shell |
| `styles.css` | Design (light + dark mode, mobile-friendly) |
| `app.js` | All app logic: login, dashboard, classes, homework, notes, attendance |
| `sw.js` | Offline caching |
| `manifest.json`, `icon.svg` | Makes it installable as an app |

## Important limitation & next step
Right now each device keeps **its own** data (browser localStorage). A teacher's post on their laptop won't show up on a student's phone yet. Passwords are also stored unencrypted, which is fine for a demo but not for real use.

To make it a real multi-user site, add a backend for accounts and a shared database, and keep the offline cache:
- **Firebase** (Auth + Firestore, which has built-in offline sync) – the easiest fit, or
- **Supabase** (Auth + Postgres), or your own server.

The data is already organised as collections (`users`, `classes`, `assignments`, `submissions`, `materials`, `announcements`, `attendance`), so those map directly to database tables or collections.
