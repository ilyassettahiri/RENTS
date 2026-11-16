import { lazy } from "react";

// Loads a dashboard page only when it is first opened (instead of putting all ~45 pages
// in one big JavaScript file that every visit had to download first).
//
// After a new deploy, the old page files are gone from the server. A tab opened before the
// deploy would then fail to load a page it has not opened yet ("ChunkLoadError"). In that
// case the page is reloaded once, which fetches the new version. The flag in sessionStorage
// stops a reload loop if the file really is missing.
const RELOAD_FLAG = "rents-page-reloaded";

export default function lazyPage(importPage) {
  return lazy(() =>
    importPage()
      .then((page) => {
        try {
          sessionStorage.removeItem(RELOAD_FLAG);
        } catch (e) {
          // storage blocked: nothing to clear
        }
        return page;
      })
      .catch((error) => {
        let alreadyReloaded = true;
        try {
          alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG) === "1";
          if (!alreadyReloaded) sessionStorage.setItem(RELOAD_FLAG, "1");
        } catch (e) {
          // storage blocked: do not risk a reload loop
        }
        if (!alreadyReloaded) {
          window.location.reload();
          return new Promise(() => {}); // keep showing the spinner while the page reloads
        }
        throw error;
      })
  );
}
