# CCNUST Robotics & EEE Club (Static Site)

A fully static, responsive website built with HTML, CSS, and JavaScript only. No backend required. Two independent club sections (Robotics and EEE) under one site, each with its own pages and localStorage-based demo auth.

## Run Locally
- Open the `ccnust-club` folder in VS Code
- Install "Live Server" extension (recommended)
- Right-click `index.html` → "Open with Live Server"
- Or simply open `index.html` in your browser directly

## Structure
```
/ccnust-club/
  index.html             # Landing page
  /assets/
    /css/style.css       # Shared styles + themes
    /js/app.js           # Shared JS (auth, storage, UI)
    /images/logo.svg     # Placeholder logo
  /robotics/             # Robotics sub-site (independent data)
    index.html
    register.html
    login.html
    members.html
    events.html
    gallery.html
    notice.html
    about.html
    /admin/index.html
  /eee/                  # EEE sub-site (independent data)
    index.html
    register.html
    login.html
    members.html
    events.html
    gallery.html
    notice.html
    about.html
    /admin/index.html
```

## Demo Auth (localStorage)
- Admin (Robotics): `admin@robotics.com` / `12345`
- Admin (EEE): `admin@eee.com` / `12345`
- User Flow: Register → Login → Redirect to Members page
- Admin Flow: Login with admin account → Redirect to Admin Panel
- Session key: `loggedInUser`
- Users keys: `roboticsUsers`, `eeeUsers`

## Features
- Responsive fixed navbar, mobile hamburger menu
- Independent Robotics & EEE data using localStorage namespaces
- Members listing with search
- Events and Notices lists with admin add forms (demo)
- Gallery with modal lightbox
- Modern UI, Inter font, Font Awesome icons

## Notes
- Images are loaded from Unsplash (internet required). Replace with local images in `/assets/images/` if needed.
- Logo provided as `logo.svg`. If you need a PNG, place `logo.png` in `/assets/images/` and update image paths.


