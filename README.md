# Lavagna

A shared chalkboard for texts, links, photos and documents, in the same style as the shared balance app.
Anything can be given a date after which it disappears by itself.

It uses the **same Firebase project, login and database rules** as the balance app,
so there's nothing new to set up in Firebase.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app |
| `config.js` | Firebase settings: a copy of the balance app's `config.js` |
| `manifest.json` | Name and icon when installed |
| `sw.js` | Makes it open instantly, install like an app, and receive things shared from other apps (Android) |
| `icons/` | Home screen icons |

## Setup in its own repository (about 10 minutes)

1. On GitHub, open the new repository (it must be **Public** on a free account).
2. Click **Add file → Upload files** and drag in **everything inside** the lavagna folder:
   `index.html`, `config.js`, `manifest.json`, `sw.js` and the **icons** folder.
   `index.html` must end up at the top level of the repository. Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Branch*, choose `main` and `/ (root)`, then **Save**.
4. After a minute or two the page shows the address, e.g. `https://yourname.github.io/lavagna/`
   (the last part is the repository name).
5. Open it on each phone and sign in with the same email and password as the balance app.
6. Install it: Android → Chrome ⋮ → **Install app**; iPhone → Safari → Share → **Add to Home Screen**.

The repository should look like this:

```
index.html
config.js
manifest.json
sw.js
icons/
  icon-192.png
  icon-512.png
  apple-touch-icon.png
```

No changes in Firebase are needed: the address is on the same `yourname.github.io` domain that's
already authorized, and the database rules already allow your accounts.

If you change `config.js` in the balance app's repository, copy the change here too.

## Using it

- **Testo / Link / Foto / File:** add a note, a web link (with an optional title), a photo
  or a document (PDF, Word, Excel, anything up to 7 MB), each with an optional description.
  Links inside texts are clickable.
- **Tap a document** to open it: on Android **Scarica** downloads it (then open it from the
  notification or Downloads) and **Condividi** sends it to another app; on iPhone **Apri o salva**
  opens the share sheet, where you can preview it, open it in another app or save it to Files.
- **Si cancella da sola:** choose **Mai**, **Domani**, **Tra 1 settimana** or **Scegli data**.
  The item stays visible until the end of that day, then disappears from both phones.
- **⋯ on a card** (or tap a text): edit it, change or remove its date, or **Cancella dalla lavagna**.
- **Tap a photo** to see it full-screen.
- **Tap "Lavagna" at the top:** phone name, sign out, and **Cancella tutta la lavagna…**
  (deletes every item; the balance app is not touched).

## Sharing into Lavagna from other apps

**Android:** Lavagna appears in the system **Share** menu (Gallery, screenshots, WhatsApp, Chrome,
Files…). Share a photo, a document, a link or some text, and Lavagna opens with it ready to publish.
Several items shared at once open one after another.
This only works when Lavagna is **installed** (Chrome ⋮ → **Install app**), not as a shortcut.
If you installed it before this version, remove it from the home screen and install it again,
because Android reads the share settings only at install time.

**iPhone:** Apple doesn't let web apps appear in the Share menu, so this isn't possible on iOS.
Use **Foto** or **File** inside Lavagna instead: they offer Photo Library, Take Photo and Choose File.

## Photos and the free plan

Firebase's file storage now requires a billing account, so to keep everything free the app
shrinks each photo on the phone (longest side 1280 px) and stores it in the Realtime Database.
Documents are stored as they are, so they're limited to 7 MB each.
A photo usually takes 100–300 KB, so the free 1 GB holds thousands of them,
and items that expire are deleted together with their photos.

## Where the data lives

In the same database as the balance, under a separate branch:

```
board/items/<id>    the item: type ("text", "link", "image"), text, url, title, by, at, expires
board/images/<id>   the compressed photo, for photo items
board/files/<id>    the document, for document items
```

"Azzera tutti i dati" in the balance app deletes only the balance and its movements,
never the chalkboard.
