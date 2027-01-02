# Jhake Does Photography: website

Plain HTML/CSS/JS. No build step. Content lives in `content.js`.

## Easiest way to edit: the Site Editor
Double-click `site_editor.pyw`. It now sits in this folder, so it arrives with every pull. It is harmless on the live site (a browser only downloads it if you ask for it), and you can move or delete it later if you want it out of the repository.

Two files travel together: **`site_editor.pyw`** and **`ui_glass.py`**, which paints the window's frosted glass. Keep them side by side. If `ui_glass.py` is missing the editor still runs, just without the glass.

**It pulls the latest commit from GitHub every time it opens**, so you always start from what is live. If there are unsaved edits it will not pull over them.

Tabs: **Site** (name, contacts, logo), **Home** (top collage, buttons), **About**, **Projects**, **Events**, **Pages**, **Highlights** (the photo wall), **Bookings** (days that are taken).

Every photo list is a board. Drag a photo onto another to move it, drop photos from Explorer straight onto the board to add them, or use the "Add photos" button. Photos are copied into `images/highlights/` or `images/uploads/` untouched, at full quality: nothing is resized or re-compressed.

Buttons: **Save** (Ctrl+S), **Preview** (opens this folder in your browser), **Pull latest**, and **Publish live** (saves, commits and pushes; the live site updates in about a minute).

Two optional extras make it nicer; the window tells you if they are missing:
```
pip install pillow tkinterdnd2
```
Pillow draws the photo previews, and tkinterdnd2 makes dropping files from Explorer work. Without tkinterdnd2 you can still add photos with the button.

## Photo sizes: why it loads fast now
Your photos are big: the 22 wall photos alone are 154 MB. Pages never download those unless you click one. `make_web_photos.py` writes two smaller versions of every photo into `images/web/` (900px and 1600px wide, quality 84), and the page tells each device to pick the lightest one that still looks sharp. On a phone the wall is now about **1.6 MB instead of 154 MB**, and the project galleries about 3 MB instead of 274 MB.

Your originals in `images/highlights/`, `images/uploads/` and `images/old-site/` are never modified. Clicking a photo in the viewer opens the 1600px web copy, not the full-resolution original, so the page stays fast and light.

After adding photos, run it once (or let the GitHub Action do it on push):
```
pip install pillow
python make_web_photos.py
```
Do not edit `images/web/` by hand: it is rebuilt from your originals.

## Highlights (the photo wall on the home page)
The home wall publishes the photos listed in `content.js` -> `highlights`, in that order. The current edit is 20 photos. Files stay in `images/` as before; removing a path from that list only takes the photo off the published wall.

`images/highlights/highlights.json` and `layout.json` still describe the files inside `images/highlights/`. The desktop editor's **Highlights** tab reads and rearranges that folder. Saving the editor no longer rewrites `content.js` -> `highlights`, so the curated wall list is kept. To put a newly added photo on the home wall, add its path to `content.js` -> `highlights`, and add its pixel size and alt text to the `IMG` map in `app.js`.

The GitHub Action in `.github/workflows/highlights.yml` re-runs the manifest script whenever anything under `images/` changes, and commits both the new list and the new web-sized copies.

## Get your photos back from the old Google Site (run once)
Double-click `import_old_site_photos.py`. It downloads the photos into `images/old-site/` and fills the home highlights, projects and events.

## Bookings
`booking.html` has the booking form and the availability calendar. The calendar reads `bookings.json`: every entry there is a day marked as booked, so add a booking when you confirm one. The editor's **Bookings** tab edits that file directly: press "+ Add", set the date, and the day is blocked. Set the status to `cancelled` to open the day again.

A static site cannot write to `bookings.json` by itself, so a request is not added automatically: the client fills the form, and you confirm the date and add it to `bookings.json`. Booking details in `bookings.json` are public, so put dates in it rather than your clients' personal details.

To receive requests automatically, paste a form service URL (Formspree, Web3Forms, Basin, or a serverless function that accepts a JSON POST) into `BOOKING_ENDPOINT` at the top of `booking.js`. With an endpoint set, the form sends the request and reports success or failure honestly. With `BOOKING_ENDPOINT` empty, the form says online booking is being configured and offers a ready-made email instead; it does not pretend the request was sent.

The booking page also offers other ways in: call or text, an Instagram DM, and a message to the Facebook page. Those read from the phone, Instagram and Facebook fields on the editor's **Site** tab.

## Light and dark
The site follows the visitor's device colour scheme on a first visit, and the small sun/moon button beside the logo overrides it and remembers the choice.

## Editing by hand
Open `content.js` in Notepad. Keep it valid JSON (double quotes, commas between items, none after the last).

## Publish
Use the editor's **Publish live** button, or commit and push the folder with GitHub Desktop. GitHub Pages updates in about a minute.
