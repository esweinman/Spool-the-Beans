# Spool the Beans!

Print decision app. Native Android app (Capacitor),
dark theme, teal accent. Package ID: `com.esweinman.spoolthebeans`.
All data (settings, filament types, presets, history) is stored on the phone.

## What it does

- First run: pick your printer from a searchable list (Bambu Lab, Prusa,
  Creality, Elegoo, Anycubic, Flashforge, Qidi, Voron, and more, plus
  custom/other). It becomes the saved printer preset; change it any time in
  Settings. Existing installs keep their saved printer and skip the picker.
- Upload a 3MF/STL.
- Printer-specific logic applies only where your printer has that feature:
  build-volume fit always; Bambu Studio tab grouping, 3MF printer conversion,
  and live AMS/external slot reading only on Bambu Lab printers; auxiliary-
  nozzle mapping warnings only on dual-nozzle printers. Other printers get
  generic setting groups and no Bambu-only cards.
- If a 3MF is for a different Bambu printer, that check runs first: comparison,
  then a converted 3MF download, or "not possible" with the reason.
- Reads designer presets/settings from the 3MF; flags obvious geometry issues.
- Smart branching questions: simple for print types not printed before, based on
  past saved setups (successes and failures) for known types.
- Reads AMS/external slots live from the printer over LAN (read-only MQTT) as
  part of the logic path, and warns on color/nozzle mapping mismatches
  (e.g. a color assigned to the auxiliary nozzle while that spool is in the AMS).
- Results grouped by Bambu Studio tab, an "already right" list, copy settings.
- History with success/failure marking; failure info changes reprint recommendations.
- Presets page (ongoing/proven/failed, linked setups), editable filament types
  and presets, preset `.json` import/export for Bambu Studio file interchange.
- Checks GitHub Releases for a newer version on open and prompts to install.

## Push from Termux (Evan's workflow)

One-time, in Termux:

```sh
pkg install git unzip
# unzip the project zip, then:
cd spool-the-beans
git init -b main
git add -A
git commit -m "Spool the Beans! v1.1.0"
git remote add origin https://github.com/esweinman/Spool-the-Beans.git
git push -u origin main
```

GitHub will ask for credentials: username `esweinman`, password = a personal
access token (github.com → Settings → Developer settings → Personal access
tokens → generate one with `repo` scope), not the account password.

Every later update is just:

```sh
git add -A && git commit -m "update" && git push
```

Each push triggers GitHub Actions, which builds the APK and publishes it to
GitHub Releases. Opening the app then offers the update (Android asks to
confirm the install once). To bump the base version, edit `version` in
`package.json` and add a changelog entry in `www/js/app.js` (`CHANGELOG`).

## Signing (do this before relying on updates)

Without signing secrets, CI builds a **debug-signed** APK. It installs fine,
but Android treats each debug key as a different signer, so updates may not
install over the top. Set up a real keystore once:

1. On any computer with Java (or in Termux with `pkg install openjdk-17`):

   ```sh
   keytool -genkeypair -v -keystore release.keystore -alias spoolthebeans \
     -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 release.keystore > keystore.base64.txt
   ```

2. Keep `release.keystore` backed up somewhere safe. **If it's lost, updates
   can never install over the existing app again.**
3. In the GitHub repo: Settings → Secrets and variables → Actions → add:
   - `KEYSTORE_BASE64` — contents of `keystore.base64.txt`
   - `KEYSTORE_PASSWORD` — keystore password
   - `KEY_ALIAS` — `spoolthebeans`
   - `KEY_PASSWORD` — key password

After that, every push builds a properly signed release APK.

## Printer connection setup (live slots, Bambu Lab only)

In the app: Settings → Printer connection. Enter the printer IP, serial
number, and LAN access code (shown on the printer screen under network
settings). The app only reads status — it never sends print/control commands.
Phone and printer must be on the same Wi-Fi. If the printer is unreachable,
the app says so and continues with questions.

## Project layout

- `www/` — the app (HTML/CSS/JS, no build step)
  - `js/app.js` — UI, branching logic, history/learning loop, presets, settings, update check
  - `js/parse.js` — 3MF/STL parsing, geometry checks, 3MF conversion
  - `js/zip.js` — minimal zip reader/writer for 3MF
  - `js/printer.js` — live slot reading + mapping warnings
  - `js/printers.js` — printer catalog for the first-run picker
- `android/` — Capacitor Android project; `BambuMqttPlugin.java` is the native
  read-only MQTT bridge (Eclipse Paho)
- `.github/workflows/build-apk.yml` — CI: build + publish APK to Releases

## Text-only repo (generated binaries)

The repo contains only UTF-8 text files. The launcher-icon/splash PNGs and
`android/gradle/wrapper/gradle-wrapper.jar` are **not** committed; GitHub
Actions generates them on every build (`scripts/generate_assets.py` for the
PNGs, `gradle wrapper` for the jar) before building the APK. They're listed
in `.gitignore`, so a local `git add -A` won't pick them up either.

## Local development (optional)

```sh
npm install
pip install Pillow && python3 scripts/generate_assets.py  # icon/splash PNGs
npx cap sync android
# open android/ in Android Studio, or serve www/ in a browser for UI work
# (printer slot reading only works in the Android app).
# Building with ./gradlew locally also needs the wrapper jar: run
# `gradle wrapper --gradle-version 8.2.1` in android/ once (needs Gradle
# installed), or let Android Studio generate it.
```
