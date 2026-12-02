/** Public "Choose your platform" page that the dashboard's Download app button opens. */
export const DOWNLOAD_PATH = "/download";

/** The Android app's Play Store listing, for the package id in `mobile/app.json`. */
export const GOOGLE_PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.reclaimyourbrain.app";

/**
 * The Windows installers, zipped and served from `web/public`. `installer/build.ps1` (Windows) and
 * `installer/build.sh` (Linux) write a new build to the Beta path; once it has been tested,
 * `installer/promote.ps1` or `installer/promote.sh` puts that same setup in the Stable one. An app
 * installed from either one looks for updates in the same one, through the `.json` next to it.
 */
export const WINDOWS_STABLE_PATH = "/downloads/ReclaimYourBrain-Windows.zip";

export const WINDOWS_DOWNLOADS = [
  { label: "Stable version", path: WINDOWS_STABLE_PATH },
  { label: "Beta version", path: "/downloads/ReclaimYourBrain-Windows-Beta.zip" },
] as const;

/**
 * The Chrome extension, zipped from `chrome-extension/` by `installer/build-chrome-extension.ps1`
 * or `.sh`. It is not in the Chrome Web Store yet: it is extracted and added with "Load unpacked".
 * The Stable version is the Store package, from `installer/build-chrome-store.ps1` or `.sh`, which is
 * uploaded as it is to the Chrome Web Store developer dashboard.
 */
export const CHROME_DOWNLOADS = [
  {
    label: "Beta version",
    path: "/downloads/ReclaimYourBrain-Chrome-Beta.zip",
    detail: "Extract, then Load unpacked (.zip)",
  },
  {
    label: "Stable version",
    path: "/downloads/ReclaimYourBrain-Chrome-Store.zip",
    detail: "Upload as is in the developer dashboard (.zip)",
  },
] as const;
