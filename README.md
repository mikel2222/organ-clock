# Meridian organ clock

A traditional organ clock, 361 acupuncture points and a very good dog called Mochi, in 3D. Free, in your browser or as an app.

This is a guide to a tradition. It is not medical or veterinary advice.

## For maintainers

- `docs/` is the whole website. There is no build step. After changing a file, change the `organ-clock-…` name at the top of `docs/sw.js` so installed apps pick up the new version.
- `desktop/` makes the Windows installer from the same files. On Windows, with Node installed: `cd desktop`, `npm install`, `npm run installer`. The result is `desktop/dist/Meridian-Organ-Clock-Setup.exe`.
- The "Download for Windows" button points at the newest release of this repository, so attach the installer to a release under exactly that name. On a custom domain, put the installer's address in `data-windows` on the `getBtn` button in `docs/index.html`.

Third-party licences are in `LICENCES.txt`.
