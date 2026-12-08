CINEVERSE OWNER DASHBOARD — STARTER

WHAT IT DOES
- Owner dashboard with a demo PIN (2468).
- Add videos by selecting a video file from your device OR pasting a direct MP4/WebM URL.
- Play titles in the built-in HTML video player.
- Remove titles you added.
- Uploaded files and added links are stored in this browser using IndexedDB, so they can remain after a refresh on the same browser/device.

INSTALL
1. Extract this ZIP.
2. Upload index.html, styles.css, app.js and README.txt to the root of your existing GitHub repository, replacing the old files.
3. Commit the changes. Vercel should redeploy automatically.
4. Open your site, go to Owner Dashboard and enter 2468.

IMPORTANT LIMITATIONS
- The PIN is only a demo gate. It is visible in app.js and is NOT secure owner authentication. Do not treat this as private admin access on a public site.
- Files uploaded in this version are saved only in the browser/device where they were added. They do not upload to Vercel or become available to your visitors.
- To make a real owner-only dashboard for a public website, the next version needs server-side login, a database and video storage (for example, a managed storage service). Never put secret passwords or API keys in front-end JavaScript.
- Direct video links must point to an actual video file/stream and allow embedding. YouTube/Netflix/JustWatch page links will not play in this HTML video element.
- Only upload or stream videos you own or have permission/licence to distribute.
