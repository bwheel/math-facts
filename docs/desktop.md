# Desktop app (Linux)

Read this to build, change or release the desktop app. What the player sees
(window, Fullscreen switch, Quit) is in [SPEC.md](SPEC.md#desktop-app-linux).

`src-tauri/` wraps the same `dist/` build in a [Tauri 2](https://tauri.app)
window using the system's WebKitGTK. The Rust code is only the Tauri setup and
the window-state plugin, with no game logic. Packages: `.deb`, `.rpm` and
`.AppImage`, for 64-bit x86.

## Rules that must hold

- **The app identifier `com.mathfactsadventures.app` must never change.**
  Saves live in the app's own `localStorage` under
  `~/.local/share/com.mathfactsadventures.app/`, and a new identifier would
  open with empty saves. Uninstalling the app does not delete them.
- **`src/platform/` is the only code that knows which platform it runs on.** It
  tells desktop from browser by Tauri's global API (`window.__TAURI__`, with
  `withGlobalTauri` on) and provides `isDesktop`, `quit()`, `isFullscreen()`
  and `setFullscreen(on)`. The rest of the game asks this module and never
  checks for Tauri itself, so the game has no npm runtime dependencies.
- **No network, files or shell.** A strict Content Security Policy allows only
  the app's own files. Tauri permissions (`src-tauri/capabilities/`) are only
  closing the window, fullscreen and window state.
- The app's version comes from `package.json`, so there is one version number.
- The generated icon PNGs (`src-tauri/icons/`) and Rust's `target/` folder are
  not committed.

## Build

Building needs the stable Rust toolchain ([rustup](https://rustup.rs)) and the
WebKitGTK development packages:

```sh
# Fedora
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel rpm-build
sudo dnf group install c-development
# Ubuntu / Debian
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf rpm
```

```sh
npm run desktop          # the app on the dev server, with live reload
npm run desktop:build    # packages in src-tauri/target/release/bundle/
npm run desktop:icons    # the icon PNGs from assets/app-icon.svg
```

Without the development packages on the host, build in a container, e.g.
`registry.fedoraproject.org/fedora:44` with podman, the packages above, and
`~/.cargo/registry` mounted.

## Release

Pushing a version tag (e.g. `v4.0.0`), or running
`.github/workflows/desktop.yml` by hand (a draft release), builds the three
packages on Ubuntu and attaches them to a GitHub Release. Ordinary pushes and
pull requests don't build the desktop app.

The packages are not signed and don't update themselves: the player installs
a newer one over the old one, and the saves are kept.

**Before a release, check the desktop app by hand:** it installs, music starts
when Play is pressed, a level can be played, Quit works, and after a relaunch the
saves, window size and fullscreen state are kept.

## Later: app stores

Flathub, Microsoft Store, Mac App Store, Google Play and the Apple App Store
are planned but not built. The design keeps that door open: Tauri 2 can build
Windows, macOS, iOS and Android apps from the same `dist/` and `src-tauri/`,
only `src/platform/` knows the platform, all art is SVG, and the app
identifier is fixed, as the stores require.
