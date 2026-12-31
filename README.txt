little.day ♡ — Complete PWA build

FILES
- index.html, style.css, script.js: the app
- manifest.webmanifest: installable-app metadata
- sw.js: offline app-shell cache
- icon.svg, icon-192.png, icon-512.png: app icons

RUN IT
1. Keep all files together in one folder.
2. In VS Code, open this folder.
3. Install/enable the Live Server extension if you do not already have it.
4. Right-click index.html and choose Open with Live Server.
5. The app should open at a localhost address. This is important: service workers and PWA installation do not work from a file:// URL.

INSTALL
- Chrome/Edge desktop: use the Install little.day button when it appears, or the install icon/menu in the address bar.
- Android Chrome: use the browser menu and choose Install app / Add to Home screen.
- iPhone/iPad Safari: Share → Add to Home Screen.

DATA
Tasks, notes and theme are stored in this browser's localStorage. Use Settings → Download my backup before clearing browser data or moving to another browser/device. This build does not sync data between devices.

NOTE
The Google Fonts import needs an internet connection; the app layout and core features remain usable without it after the app shell has been cached.

MULTI-PAGE UPDATE
Top navigation switches between Overview, Calendar, My tasks, Notes, Insights, and Settings. Existing features are preserved.
