const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");
const popupSource = readFileSync(join(root, "popup.js"), "utf8");
const contentSource = readFileSync(join(root, "content.js"), "utf8");

function element() {
  const attributes = new Map();
  return {
    textContent: "",
    disabled: true,
    listeners: {},
    classList: {
      toggle(name, value) {
        attributes.set(`class:${name}`, value);
      }
    },
    setAttribute(name, value) {
      attributes.set(name, value);
    },
    removeAttribute(name) {
      attributes.delete(name);
    },
    getAttribute(name) {
      return attributes.get(name);
    },
    addEventListener(name, listener) {
      this.listeners[name] = listener;
    }
  };
}

function browserState() {
  return {
    activeTab: { id: 1, url: "https://docs.google.com/document/d/example/edit" },
    tabs: [
      { id: 1, url: "https://docs.google.com/document/d/example/edit" },
      { id: 2, url: "https://docs.google.com/document/d/another/edit" },
      { id: 3, url: "https://drive.google.com/" },
      { id: 4, url: "https://docs.google.com/", discarded: true }
    ],
    registrations: [],
    permission: false,
    grant: true,
    roots: new Map(),
    styles: new Set(),
    requests: [],
    errors: [],
    failInjection: false,
    failPermissionRemoval: false
  };
}

async function openPopup(state) {
  const elements = Object.fromEntries(
    ["toggle", "site", "status"].map((id) => [id, element()])
  );
  const chrome = {
    tabs: {
      async query(query) {
        if (query.active) {
          return [state.activeTab];
        }
        assert.equal(state.permission, true, "Site-wide access needs permission");
        return state.tabs.filter((tab) => {
          const url = new URL(tab.url);
          return query.url.includes(`${url.protocol}//${url.hostname}/*`);
        });
      }
    },
    permissions: {
      async contains() {
        return state.permission;
      },
      async request(request) {
        state.requests.push(request);
        state.permission = state.grant;
        return state.grant;
      },
      async remove() {
        if (state.failPermissionRemoval) {
          return false;
        }
        state.permission = false;
        return true;
      }
    },
    scripting: {
      async getRegisteredContentScripts({ ids }) {
        return state.registrations.filter((script) => ids.includes(script.id));
      },
      async registerContentScripts(scripts) {
        assert.equal(state.permission, true);
        for (const script of scripts) {
          assert.ok(!state.registrations.some((saved) => saved.id === script.id));
          state.registrations.push(script);
        }
      },
      async unregisterContentScripts({ ids }) {
        state.registrations = state.registrations.filter(
          (script) => !ids.includes(script.id)
        );
      },
      async insertCSS({ target }) {
        state.styles.add(target.tabId);
      },
      async removeCSS({ target }) {
        state.styles.delete(target.tabId);
      },
      async executeScript({ target, files, func }) {
        if (state.failInjection) {
          throw new Error("The tab navigated away");
        }
        if (!state.roots.has(target.tabId)) {
          state.roots.set(target.tabId, element());
        }
        const document = { documentElement: state.roots.get(target.tabId) };
        if (files) {
          assert.equal(files[0], "content.js");
          vm.runInNewContext(contentSource, { document });
        } else {
          vm.runInNewContext(`(${func.toString()})()`, { document });
        }
      }
    }
  };
  vm.runInNewContext(popupSource, {
    chrome,
    document: { getElementById: (id) => elements[id] },
    URL,
    console: { error: (...args) => state.errors.push(args) }
  });
  await new Promise(setImmediate);
  return {
    ...elements,
    click: () => elements.toggle.listeners.click()
  };
}

test("enables only the selected website, updates open tabs, and remembers it", async () => {
  const state = browserState();
  const popup = await openPopup(state);
  assert.equal(popup.toggle.getAttribute("aria-pressed"), "false");

  await popup.click();

  assert.equal(state.requests.length, 1);
  assert.deepEqual(Array.from(state.requests[0].origins), ["https://docs.google.com/*"]);
  const [registration] = state.registrations;
  assert.deepEqual(Array.from(registration.matches), ["https://docs.google.com/*"]);
  assert.equal(registration.runAt, "document_start");
  assert.equal(registration.persistAcrossSessions, true);
  assert.deepEqual(Array.from(registration.css), ["negative.css"]);
  assert.deepEqual(Array.from(registration.js), ["content.js"]);
  assert.deepEqual(Array.from(state.styles), [1, 2]);
  for (const id of [1, 2]) {
    assert.equal(state.roots.get(id).getAttribute("data-local-negative-colours"), "enabled");
  }
  assert.equal(state.roots.has(3), false);
  assert.equal(state.roots.has(4), false);

  const reopened = await openPopup(state);
  assert.equal(reopened.toggle.getAttribute("aria-pressed"), "true");
  assert.equal(state.requests.length, 1, "Opening the popup must not request permission");

  await reopened.click();
  assert.equal(state.permission, false);
  assert.equal(state.registrations.length, 0);
  assert.equal(state.styles.size, 0);
  for (const id of [1, 2]) {
    assert.equal(state.roots.get(id).getAttribute("data-local-negative-colours"), undefined);
  }
  assert.equal(reopened.toggle.getAttribute("aria-pressed"), "false");

  await reopened.click();
  assert.equal(state.registrations.length, 1, "Re-enabling must not duplicate registrations");
});

test("denied website access leaves pages unchanged and allows retry", async () => {
  const state = browserState();
  state.grant = false;
  const popup = await openPopup(state);
  await popup.click();
  assert.equal(state.registrations.length, 0);
  assert.equal(state.styles.size, 0);
  assert.match(popup.status.textContent, /not granted/);
  assert.equal(popup.toggle.disabled, false);
  state.grant = true;
  await popup.click();
  assert.equal(state.registrations.length, 1);
});

test("browser pages, local files and both Chrome Web Store URLs stay disabled", async () => {
  for (const url of [
    "chrome://extensions/",
    "file:///C:/example.html",
    "https://chromewebstore.google.com/detail/example",
    "https://chrome.google.com/webstore/detail/example"
  ]) {
    const state = browserState();
    state.activeTab.url = url;
    const popup = await openPopup(state);
    assert.equal(popup.toggle.disabled, true, url);
    await popup.click();
    assert.equal(state.requests.length, 0);
    assert.equal(state.registrations.length, 0);
  }
});

test("injection errors are visible and the saved state can be disabled afterwards", async () => {
  const state = browserState();
  state.failInjection = true;
  const popup = await openPopup(state);
  await popup.click();
  assert.match(popup.status.textContent, /Could not finish updating.*tab navigated away/);
  assert.ok(state.errors.length > 0);
  assert.equal(popup.toggle.getAttribute("aria-pressed"), "true");
  assert.equal(popup.toggle.disabled, false);
  state.failInjection = false;
  await popup.click();
  assert.equal(state.registrations.length, 0);
  assert.equal(state.permission, false);
});

test("revoked permission can be cleared using only the active tab grant", async () => {
  const state = browserState();
  const popup = await openPopup(state);
  await popup.click();
  state.permission = false;
  const reopened = await openPopup(state);
  assert.match(reopened.status.textContent, /access was revoked/);
  await reopened.click();
  assert.equal(state.registrations.length, 0);
  assert.equal(state.roots.get(1).getAttribute("data-local-negative-colours"), undefined);
  assert.equal(reopened.toggle.getAttribute("aria-pressed"), "false");
});

test("permission removal failure is reported rather than claiming success", async () => {
  const state = browserState();
  const popup = await openPopup(state);
  await popup.click();
  state.failPermissionRemoval = true;
  await popup.click();
  assert.equal(state.registrations.length, 0);
  assert.equal(state.permission, true);
  assert.match(popup.status.textContent, /Chrome did not remove website access/);
  assert.equal(popup.toggle.getAttribute("aria-pressed"), "false");
});
