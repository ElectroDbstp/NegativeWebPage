const toggle = document.getElementById("toggle");
const siteLabel = document.getElementById("site");
const status = document.getElementById("status");

let site;
let enabled = false;

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function renderToggle() {
  toggle.textContent = enabled
    ? "Disable on this website"
    : "Enable on this website";
  toggle.setAttribute("aria-pressed", String(enabled));
}

async function applyToOpenTabs(turnOn, hasPermission) {
  const tabs = hasPermission
    ? await chrome.tabs.query({ url: [site.pattern] })
    : [{ id: site.tabId }];

  await Promise.all(
    tabs.filter((tab) => tab.id !== undefined && !tab.discarded).map(async (tab) => {
      const target = { tabId: tab.id };
      if (turnOn) {
        await chrome.scripting.insertCSS({ target, files: ["negative.css"] });
        await chrome.scripting.executeScript({ target, files: ["content.js"] });
      } else {
        await chrome.scripting.executeScript({
          target,
          func: () => {
            document.documentElement.removeAttribute("data-local-negative-colours");
          }
        });
        await chrome.scripting.removeCSS({ target, files: ["negative.css"] });
      }
    })
  );
}

async function initialize() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || tab.id === undefined || !tab.url) {
    throw new Error("Cannot access this tab. Open a normal website and try again.");
  }

  const url = new URL(tab.url);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.hostname === "chromewebstore.google.com" ||
    (url.hostname === "chrome.google.com" && url.pathname.startsWith("/webstore"))
  ) {
    siteLabel.textContent = "Unavailable on this page";
    toggle.textContent = "Open a normal website";
    showStatus("Chrome blocks extensions on browser pages, the Web Store and some built-in viewers.");
    return;
  }

  const pattern = `${url.protocol}//${url.hostname}/*`;
  site = {
    pattern,
    tabId: tab.id,
    id: `negative-${Array.from(pattern, (character) =>
      character.charCodeAt(0).toString(16).padStart(2, "0")).join("")}`
  };
  siteLabel.textContent = url.hostname;
  const registrations = await chrome.scripting.getRegisteredContentScripts({
    ids: [site.id]
  });
  enabled = registrations.length > 0;
  renderToggle();

  const hasPermission = await chrome.permissions.contains({ origins: [pattern] });
  showStatus(enabled
    ? hasPermission
      ? "Negative colours are on. This website is remembered."
      : "This website is remembered, but access was revoked. Disable, then enable to grant access again."
    : "Negative colours are off. Enable to allow access to this website only.");
  toggle.disabled = false;
}

toggle.addEventListener("click", async () => {
  if (!site || toggle.disabled) {
    return;
  }
  toggle.disabled = true;
  showStatus("Updating this website...");

  try {
    if (!enabled) {
      const granted = await chrome.permissions.request({ origins: [site.pattern] });
      if (!granted) {
        showStatus("Website access was not granted. No filter was applied.");
        return;
      }
      await chrome.scripting.registerContentScripts([{
        id: site.id,
        matches: [site.pattern],
        css: ["negative.css"],
        js: ["content.js"],
        runAt: "document_start",
        persistAcrossSessions: true
      }]);
      enabled = true;
      await applyToOpenTabs(true, true);
      showStatus("Negative colours are on. This website is remembered.");
    } else {
      const hasPermission = await chrome.permissions.contains({
        origins: [site.pattern]
      });
      await chrome.scripting.unregisterContentScripts({ ids: [site.id] });
      enabled = false;
      await applyToOpenTabs(false, hasPermission);
      if (hasPermission) {
        const removed = await chrome.permissions.remove({ origins: [site.pattern] });
        if (!removed) {
          throw new Error("Chrome did not remove website access. Remove it in the extension's Site access settings.");
        }
      }
      showStatus("Negative colours are off. Website access has been removed.");
    }
  } catch (error) {
    console.error("Could not update negative colours:", error);
    showStatus(
      `Could not finish updating: ${error.message} Reload affected tabs if needed; the saved setting may already have changed.`,
      true
    );
  } finally {
    renderToggle();
    toggle.disabled = false;
  }
});

initialize().catch((error) => {
  console.error("Could not initialize negative colours:", error);
  toggle.disabled = true;
  toggle.textContent = "Unavailable";
  showStatus(error.message, true);
});
