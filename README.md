# Localhost Music

A self-hosted music server with its own web player. Point it at a folder of audio
files and stream your library to a browser, a phone, a desktop app or a TV.

https://github.com/user-attachments/assets/8d98ef6e-36f1-4e04-949f-2feac0ac2e4d

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/desktop-album.webp" alt="Album page"><br><sub>Album page</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/desktop-now-playing.webp" alt="Player with synced lyrics and a visualizer"><br><sub>Synced lyrics and a visualizer</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/desktop-lyrics-sync.webp" alt="Editor for timing lyrics to a song"><br><sub>Time your own lyrics to a song</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/desktop-visualizer.webp" alt="Player with the bars visualizer"><br><sub>Ten visualizer styles</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%" align="center"><img src="docs/screenshots/phone-home.webp" alt="Home on a phone" width="240"><br><sub>Home on a phone</sub></td>
    <td width="33%" align="center"><img src="docs/screenshots/phone-genres.webp" alt="Genres on a phone" width="240"><br><sub>Genres</sub></td>
    <td width="33%" align="center"><img src="docs/screenshots/phone-now-playing.webp" alt="Player on a phone" width="240"><br><sub>Player</sub></td>
  </tr>
</table>

Most music servers ship an API and leave the player to third-party clients. Localhost Music is
the server and the player in one process: one Docker image, SQLite, no other services.
It also speaks the Subsonic API, so existing Subsonic apps work with it.

## Features

Library and playback
- Scans MP3, FLAC, M4A, OGG, Opus and WAV into SQLite. New files are picked up
  automatically on a schedule, and rescans are incremental.
- Browse by artist, album or genre. Full-text search (SQLite FTS5).
- Gapless playback, crossfade, shuffle, repeat, loudness normalization.
- Range streaming for instant seeking, optional ffmpeg transcoding with a cache.
- Playlists, smart playlists, favorites, star ratings.
- Right-click menus on songs and albums, and multi-select with Ctrl, Shift or a checkbox.
- Song radio (play similar songs) and Auto DJ, which keeps the queue going when it runs out.
- Podcasts, internet radio and audiobooks, with speed control for spoken word.

Player
- Full-screen player with synced lyrics (from LRCLIB), visualizers and a waveform.
- A tap-to-sync tool for writing your own synced lyrics when no database has them.
- Nightcore and slowed modes: one dial from 0.7x with reverb up to 2x, with its own look.
- Sleep timer, keyboard shortcuts, and a Ctrl+K search from anywhere.
- OS media controls and lock-screen controls through the Media Session API.

Devices
- Installable PWA. Albums and playlists can be downloaded for offline play.
- Connect: control playback on one device from another, or hand it off.
- Listen together: start a session and other people on your server hear what you play, in sync.
- The desktop app can share its library with other devices on your network with one switch.
- Per-device stream quality, for slow connections.
- A TV interface at `/tv`, driven by a remote or by your phone.

Metadata
- Scrobbling to Last.fm and ListenBrainz, per user, opt-in.
- Artist photos, banners and bios fetched from public sources.
- A tag fixer that looks up a release on MusicBrainz and writes tags back to the file.
- Listening stats and a discovery feed.
- Every feature that calls an outside service can be turned off by the admin.

Accounts
- Multiple users, created by the admin. No public signup.
- A sign-in page with profile tiles, and an option to skip the password on devices you trust.
- Admins are told in the app when a new version is out.
- Users can request missing music and report bad metadata.

## Get started

Full step-by-step guide: **[localhostmusic.github.io/localhostmusic](https://localhostmusic.github.io/localhostmusic/get-started.html)**

**On one computer.** No terminal, nothing else to install.

1. Download the installer for Windows or Linux from the
   [releases page](https://github.com/localhostmusic/localhostmusic/releases/latest) and open it.
2. Click **Choose your music folder** and pick the folder that holds your music.
3. Wait for the scan. Albums appear as they are found.

The app runs its own server in the background, only reachable from your computer, and
updates itself when a new release is out.

**On your phone and TV too.** In the app, open **Settings, Other devices** and turn on
**Let other devices on my network connect**. Add a user under **Settings, Users**, then
open the address the app shows in a browser on the other device and sign in. This works
while the app is open and both devices are on the same network.

**An always-on server.** For a library that is available when your computer is off, or
reachable from outside your home, run the server with Docker (below). The desktop app can
connect to a server you already run instead of using its own.

## Apps

The web app is the main client. The others are thin shells around it.

| Target | Where | Notes |
| ------ | ----- | ----- |
| Web / PWA | any browser | Installable, works offline. |
| Desktop | [`desktop/`](desktop) | Electron. Built-in server or a remote one. Tray icon, media keys. |
| Android | [`web/android/`](web/android) | Capacitor, with native audio (Media3) and lock-screen controls. |
| Android TV | [`tv-app/`](tv-app) | WebView around `/tv` with d-pad navigation. |

The Android and TV apps ask for your server's address on first run.

## Quick start (Docker)

1. Download [`docker-compose.yml`](docker-compose.yml) into an empty folder.
2. Put your music in `./music` next to it (or edit the volume in the file).
3. Optionally set `ADMIN_PASSWORD` in the file (otherwise one is generated).
4. Start it. This downloads the ready-made image, for amd64 and arm64:
   ```bash
   docker compose up -d
   ```
5. Open <http://localhost:8585> and sign in as `admin` / your `ADMIN_PASSWORD`.
   (Leave `ADMIN_PASSWORD` unset and Localhost Music generates a random one and prints it to the
   log on first run: `docker compose logs localhostmusic`.)

The music folder is mounted read-write so Localhost Music can write metadata fixes back to
your files. Change the volume to `:ro` to keep it read-only (those admin actions are
then disabled). The library DB and art cache live in the `lhm-data` volume.

**Deployment.** To reach the server from other devices or from outside your home, follow
the [deployment guide](https://localhostmusic.github.io/localhostmusic/deploy.html): LAN
only, Tailscale, a reverse proxy with Caddy or nginx, or Cloudflare Tunnel.

> [!IMPORTANT]
> Before exposing Localhost Music outside your machine: change `ADMIN_PASSWORD`, and set
> `TRUST_PROXY=1` if it runs behind a reverse proxy (so the login throttle sees the
> real client IP and the session cookie gets its `Secure` flag).
>
> You do *not* need to pick a `JWT_SECRET`: Localhost Music generates a strong one on first run
> and stores it in `DATA_DIR/.jwt-secret`. It refuses to start on a placeholder value
> like `change-me`: a secret published in this repo would let anyone forge an admin
> session on your server.
>
> The cover and artist-image endpoints are intentionally auth-free so OS media widgets
> can fetch artwork: album, playlist and artist art is readable by anyone who can reach
> the server.


## Backup, restore and upgrade

Everything Localhost Music knows lives in `DATA_DIR` (the `lhm-data` volume in Docker):
the SQLite database (users, playlists, play history, ratings, lyrics, metadata fixes),
the session secret, and image caches. Your music files are never modified except by
explicit admin metadata fixes.

| In `DATA_DIR` | Back it up? |
| ------------- | ----------- |
| `lhm.db` (+ `-wal`, `-shm`) | Yes. This is your library state. |
| `.jwt-secret` | Yes. Without it, every device is signed out (nothing else is lost). |
| `artist-images/`, `playlist-covers/`, `user-avatars/`, `podcasts/` | Yes. Uploaded or curated, not always re-fetchable. |
| `covers/`, `thumb-cache/`, `transcode-cache/`, `disco-*` | Optional. Caches; rebuilt on demand. |

Back up. Stop Localhost Music first so the database is consistent (it runs in WAL mode;
copying a live `lhm.db` without its `-wal` file can lose recent changes):

```bash
docker compose stop localhostmusic
docker run --rm -v localhostmusic_lhm-data:/data -v "$PWD":/backup alpine \
  tar czf /backup/lhm-backup-$(date +%F).tgz -C /data .
docker compose start localhostmusic
```

(The volume name is `<project>_lhm-data`; check with `docker volume ls`.) Without
Docker, stop the service and copy the `DATA_DIR` folder.

Restore. Stop Localhost Music, empty the volume, unpack the archive into it, and start again:

```bash
docker compose stop localhostmusic
docker run --rm -v localhostmusic_lhm-data:/data -v "$PWD":/backup alpine \
  sh -c 'rm -rf /data/* /data/.[!.]* ; tar xzf /backup/lhm-backup-YYYY-MM-DD.tgz -C /data'
docker compose start localhostmusic
```

Upgrade. Back up first, then:

```bash
docker compose pull
docker compose up -d
docker compose logs -f localhostmusic     # migrations run automatically on startup
```

The server checks GitHub once a day for a newer release and tells admins in the app, with
the changes, under **Settings, Server**. It never updates itself. Turn the check off there
if you prefer. For hands-off updates, a tool such as
[Watchtower](https://containrrr.dev/watchtower/) can pull new images and restart the
container for you.

If you build the image yourself instead of using the published one:
`git pull && docker compose up -d --build`.

Database migrations are forward-only. Once a newer Localhost Music has opened your database,
an older build refuses to start on it rather than risk corrupting it. To roll back,
restore the backup you made before upgrading.


## Configuration

All configuration is via environment variables.

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `MUSIC_DIR` | `/music` | Folder to scan for audio. |
| `DATA_DIR` | `/data` | SQLite DB + cover / artist-image / thumbnail caches. |
| `JWT_SECRET` | _(generated + persisted)_ | Signing key for session cookies. Best left unset: Localhost Music mints a strong one on first run and stores it at `DATA_DIR/.jwt-secret`. Refuses to boot on a known placeholder (`change-me`). |
| `ADMIN_USER` | `admin` | Bootstrap admin username (created on first run). |
| `ADMIN_PASSWORD` | _(random, logged once)_ | Bootstrap admin password. If unset, a random one is generated and printed to the log on first run. |
| `RESET_ADMIN_PASSWORD` | _(unset)_ | Recovery for a forgotten admin password. Start once with it set (8 or more characters), sign in, then remove it. |
| `TRUST_PROXY` | _(off)_ | Set to `1` behind a reverse proxy (Caddy/nginx/Traefik/Cloudflare) to trust `X-Forwarded-For`/`-Proto`: the login throttle then sees the real client IP, and the session cookie gets `Secure` on https. Leave off if directly exposed, or clients could spoof those headers. |
| `COOKIE_SECURE` | _(auto)_ | Force the session cookie's `Secure` flag on (`1`) or off (`0`). Defaults to following the request scheme. |
| `PORT` | `8585` | HTTP port. |
| `HOST` | `0.0.0.0` | Address to listen on. `127.0.0.1` keeps the server reachable from this machine only. |
| `LASTFM_API_KEY` / `LASTFM_API_SECRET` | _(none)_ | Enable Last.fm scrobbling + its rich metadata ([get a key](https://www.last.fm/api/account/create)). ListenBrainz needs no server config. |
| `FANART_API_KEY` | _(none)_ | Optional free [fanart.tv](https://fanart.tv/get-an-api-key/) key for wide landscape banners. |
| `AUDIODB_API_KEY` | `2` | [TheAudioDB](https://www.theaudiodb.com/api_guide.php) key for artist images (defaults to the free test key). |
| `ANDROID_PACKAGE` / `ANDROID_FINGERPRINT` | _(none)_ | Enables `/.well-known/assetlinks.json` for an installed Android TWA. |

Scrobbling and online lookups are opt-in. Nothing is
sent to a third party unless a user connects an account or an admin leaves the feature
on.


## Development

The backend runs on `:3000` and Vite on `:5173`, proxying `/api` to the backend.
`ffmpeg` must be on `PATH` for transcoding.

```bash
cd server
cp .env.example .env    # set MUSIC_DIR
npm install
npm run dev

cd web
npm install
npm run dev             # http://localhost:5173

cd server && npm test
cd web && npm test
```

## How it is built

- Server: Fastify 5, better-sqlite3, argon2, music-metadata, sharp, system ffmpeg.
  TypeScript. An optional Go scanner (`server/scanner-go`) speeds up large libraries.
- Web: React 19, Vite, TypeScript. Plain CSS, no UI framework.
- One Docker image builds both and serves the web app from the Fastify process.
- Database migrations run on startup.

```
server/src/
  routes/     HTTP API, plus the Subsonic API under /rest
  realtime/   Connect: multi-device sync over WebSocket
  scanner/    filesystem scan and tag parsing
  lib/        auth, transcoding, thumbnails, metadata lookups
  db/         schema and migrations
web/src/
  player/     playback engine, queue, Now Playing, lyrics, visualizers
  library/    artists, albums, audiobooks
  ui/         shared components
  ...         one folder per page
desktop/      Electron shell
web/android/  Android shell
tv-app/       Android TV shell
```

## External services

All calls are made by the server, and each one is behind an admin switch or a user
connecting an account.

| Service | Used for |
| ------- | -------- |
| [GitHub](https://github.com/localhostmusic/localhostmusic/releases) | Daily check for a newer release (admin setting) |
| [Last.fm](https://www.last.fm/api) | Scrobbling, artist bios and tags, similar artists |
| [ListenBrainz](https://listenbrainz.org) | Scrobbling, listening stats |
| [LRCLIB](https://lrclib.net) | Synced lyrics |
| [MusicBrainz](https://musicbrainz.org) | Tag fixes, discographies |
| [Cover Art Archive](https://coverartarchive.org) | Album art |
| [Deezer](https://api.deezer.com) | Artist photos, related artists, new releases |
| [TheAudioDB](https://www.theaudiodb.com) | Artist photos and banners |
| [fanart.tv](https://webservice.fanart.tv) | Banners (optional key) |
| [Wikidata](https://www.wikidata.org) | Artist bios and photos |

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## Credits

- Four visualizers (Iris, Fracture, Siphon, Silk) are ports of presets from
  [Vissonance](https://github.com/tariqksoliman/Vissonance) by Tariq Soliman.
- The Neon and Orb visualizers are modeled on
  [webgl-music-visualizer](https://github.com/wayne-wu/webgl-music-visualizer) by Wayne Wu.
- Simplex noise in the shaders is from [webgl-noise](https://github.com/stegu/webgl-noise)
  by Ashima Arts and Stefan Gustavson.
- The now-playing layout takes after [Feishin](https://github.com/jeffvli/feishin), and the
  app as a whole after [Cider](https://cider.sh).
- The font is [Geist](https://github.com/vercel/geist-font).

Full license notices are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## License

[GNU AGPL v3](LICENSE). Use, modify and self-host it freely. If you run a modified
version as a network service, you must offer its source to its users.
