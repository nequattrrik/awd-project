# Video scripts — текст + подсветка кода

**Цель:** 165–195 сек. Говори по-английски.

**Как читать время:** `[0:20]` = в этот момент переключи файл. `(~10s)` = примерно столько говоришь **этот блок**, потом сразу следующий. Не молчи 20 секунд на двух предложениях.

**Перед записью:** `deno task dev` запущен. Файлы: `Pxxxxx_video_1` … `video_4`.

---

# VIDEO 1 — Server Architecture (~2:50)

**[0:00]** (~12s) `[HIGHLIGHT app.ts:1-4]`  
Hello this is my first video which is about Server architecture of Student Course Hub an app where students browse programmes and register their interest. Server is built on Deno and Oak — routing plus MVC.

**[0:12]** (~8s) `[HIGHLIGHT app.ts:31-32]`  
`app.ts` attaches the router. Middleware above handles errors and static files.

**[0:20]** (~10s) `[HIGHLIGHT routes/routes.ts:37-48]`  
Routing maps URLs to functions. GET for pages, POST for forms. “In Oak, :id inside the URL means a variable part. For example, if the user goes to /programmes/5, Oak takes the 5 from the link and puts it into ctx.params.id, so the controller can load the correct programme from the database. The same idea works for admin routes under /admin—they also use :id to identify which record we’re editing or updating.”

**[0:30]** (~12s) `[HIGHLIGHT programme_controller.ts:97-121]`  
“Inside registerInterest: it gets id from the URL (ctx.params.id), loads the programme and its leaders/modules, then reads the form fields full_name and email and starts validation into an errors list.”

**[0:57]** (~10s) `[HIGHLIGHT utils/validation.ts:1-20]`  
“All input checks are centralized in validation.ts, so the same rules are reused everywhere. We validate on the server because browser checks like required are easy to bypass, but server validation cannot be skipped

**[1:07]** (~12s) `[HIGHLIGHT models/programme_model.ts:25-32]`  
SQL injection is blocked by db.prepare and ? placeholders: users provide only data, not SQL commands.

**[1:19]** (~12s) `[HIGHLIGHT utils/html.ts:1-8]` 
For XSS protection, all dynamic content goes through escapeHtml before rendering.

**[1:31]** (~12s) `[HIGHLIGHT controllers/admin_controller.ts:39-54]`  
Admin pages are protected by `requireAdmin`: it checks your session on the server—no session goes to `/login`, non-admins get 403. Passwords use `bcrypt`.

**[1:43]** (~12s) — critical evaluation (говори в камеру или на `app.ts`)  
**Critical evaluation:** Overall I’m happy with this setup — Deno and Oak are simple, and MVC keeps the code organised. I also like that we check input on the server, use safe SQL, and escape HTML. The weak points are sessions stored in memory and no CSRF yet, but for a real site I’d save sessions in a database and add CSRF protection.

**[1:55]** (~5s)  
That's video one. Thanks.

---

# VIDEO 2 — Authentication & Authorisation (~2:55)

**[0:00]** (~12s) `[BROWSER home, logged out]`  
Video two. Authentication = who you are. Authorisation = what you can do. Session cookie, server remembers you.

**[0:12]** (~8s) `[HIGHLIGHT models/db.ts:7-12]`  
Users: username, password hash, role. Never plain text passwords.

**[0:20]** (~18s) `[HIGHLIGHT controllers/auth_controller.ts:19-45]`  
Login: bcrypt, same error message either way, `createSession` with role from database. Admin → `/admin`, student → home.

**[0:38]** (~8s) `[BROWSER login as student]`

**[0:46]** (~12s) `[HIGHLIGHT utils/session.ts:15-29]`  
Session data in a Map on the server. Browser gets `session_id` only — httpOnly cookie.

**[0:58]** (~8s) `[BROWSER DevTools → Cookies → session_id]`

**[1:06]** (~10s) `[HIGHLIGHT controllers/admin_controller.ts:39-54]`  
`requireAdmin`: no session → login; not admin → 403.

**[1:16]** (~12s) `[BROWSER /admin as student → Forbidden]`  
Logged in but blocked — that's authorisation.

**[1:28]** (~6s) `[HIGHLIGHT programme_controller.ts:198-211]` — быстро  
Student pages block admin too — same pattern.

**[1:34]** (~15s) `[BROWSER logout → admin login → dashboard]` + `[HIGHLIGHT auth_controller.ts:86-88]`  
Logout wipes session. Same `/login`, role in DB decides where you go.

**[1:49]** (~10s)  
Trade-offs: in-memory sessions, no CSRF, checks in code not just hidden links. Done.

---

# VIDEO 3 — SSR vs Client-Side (~2:55)

**[0:00]** (~12s) `[BROWSER home]`  
Video three. SSR sends full HTML. Client-side: fetch, JSON, update part of the DOM. I use both.

**[0:12]** (~6s) `[HIGHLIGHT routes/routes.ts:40-41]`  
`GET /` = SSR. `/api/programmes` = JSON.

**[0:18]** (~14s) `[HIGHLIGHT programme_controller.ts:25-44]` + `[HIGHLIGHT views/home_view.ts:157-164]`  
`showHome` → `renderHomeView` — cards already in the HTML.

**[0:32]** (~10s) `[BROWSER Network → reload / → document]`

**[0:42]** (~10s) `[BROWSER click programme → new document]`  
Most pages work like that — full HTML each navigation.

**[0:52]** (~10s) `[HIGHLIGHT programme_controller.ts:47-66]`  
Search endpoint returns JSON — same query, different format.

**[1:02]** (~16s) `[HIGHLIGHT static/home-search.js:38-56]` + `[HIGHLIGHT home-search.js:18-35]`  
`preventDefault`, `fetch`, `innerHTML` on the grid only. `escapeHtml` in JS too.

**[1:18]** (~12s) `[BROWSER search "cyber" → Network → JSON Preview]`

**[1:30]** (~20s) — говори чуть спокойнее, это плотный блок  
SSR: works without JS, good for forms. Client: faster search, needs JS and escaping. Form is GET `/` — fallback without JS. Progressive enhancement.

**[1:50]** (~6s) `[HIGHLIGHT views/home_view.ts:123]` — мельком  
Mostly SSR, one fetch feature. Done.

---

# VIDEO 4 — Front-End UI (~3:00)

**[0:00]** (~10s) `[BROWSER home desktop]`  
Video four — HTML plus `style.css`, responsive layout, accessibility, trade-offs.

**[0:10]** (~10s) `[HIGHLIGHT views/layout.ts:35-50]`  
`header`, `nav`, `main`, `footer`, skip link, viewport, aria-label.

**[0:20]** (~6s) `[BROWSER Accessibility tree]`

**[0:26]** (~8s) `[HIGHLIGHT style.css:1-22]`  
CSS variables — colours and spacing in one place.

**[0:34]** (~8s) `[HIGHLIGHT style.css:442-446]`  
Grid, auto-fill, minmax — cards reflow.

**[0:42]** (~8s) `[HIGHLIGHT style.css:1353-1360]`  
`@media (max-width: 720px)` — nav wraps on phones.

**[0:50]** (~10s) `[BROWSER phone width in DevTools]`

**[1:00]** (~12s) `[HIGHLIGHT style.css:457-483]`  
Container query — layout reacts to **card** width.

**[1:12]** (~10s) `[HIGHLIGHT style.css:278-287]`  
Subgrid on portal cards — aligned rows.

**[1:22]** (~6s) `[BROWSER two portal cards]`

**[1:28]** (~8s) `[HIGHLIGHT style.css:45-58]` + `[HIGHLIGHT style.css:649-657]`  
Skip link on Tab. Focus outlines.

**[1:36]** (~10s) `[BROWSER Tab only, no mouse]`

**[1:46]** (~8s) `[HIGHLIGHT style.css:1338-1350]`  
`prefers-reduced-motion` — no hover bounce.

**[1:54]** (~18s)  
Student vs admin portals, status pills. One CSS file, no formal axe audit — sensible AA-style patterns. All four videos — thanks.

---

# Если вышло короче 165 сек

Добавь 5–10 сек на любое `[BROWSER …]` — покажи чуть дольше Network или Tab.

# Если вышло дольше 195 сек

Сократи последний trade-offs блок или убери `[HIGHLIGHT programme_controller.ts:198-211]` в video 2.
