# Local Negative Colours

A Chrome Manifest V3 extension that inverts website colours for a darker view,
including the white document canvas in Google Docs, while preserving ordinary
image colours. Everything runs locally.

## Install

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select `Z:\ChromeExtension`.
4. Open Chrome's Extensions menu (the puzzle-piece icon) and pin
   **Local Negative Colours** for easy access.

If you already loaded the tutorial from this folder, click its **Reload** button
on `chrome://extensions` instead.

After updating the extension, click **Reload** on `chrome://extensions` and
reload enabled website tabs so they use the updated filter.

## Use

1. Open your Google Docs document, or another normal HTTP/HTTPS website.
2. Click the extension icon, then **Enable on this website**.
3. Accept Chrome's request to access that website.
4. To restore the original appearance, click **Disable on this website**.

The setting applies to all open tabs on that website and is remembered across
page reloads and Chrome restarts. Discarded (sleeping) tabs pick up the setting
when reloaded. Enablement covers the exact hostname and protocol, all paths and
ports, but not other subdomains. For example, enabling `https://docs.google.com`
does not enable `https://drive.google.com` or unrelated websites.

Disabling also removes the requested website permission. If you manually revoke
permission in Chrome, disable and re-enable the website to restore access.
Reload any still-inverted tabs after manually revoking access, since Chrome
prevents the extension from updating other tabs without that permission.

## Privacy and permissions

- No network requests, uploads, analytics, accounts, remote code or dependencies.
- No reading or collecting document text, browsing history, passwords or images.
- Only a CSS colour filter and a marker on the page's root element are applied.
- `activeTab` identifies the website when you click the extension.
- `scripting` applies/removes the filter and saves per-website content-script
  registrations locally in Chrome. No synced storage is used.
- Optional HTTP/HTTPS access is requested only for the website you enable.
  The extension does not request access to every website at installation.
- The extension popup's content security policy blocks network connections.

This extension sends nothing off your PC. Google Docs and other websites still
make their own normal connections; this extension does not make them offline.

## Limitations

- This is a negative-colour filter, not a document editor theme. Ordinary images
  (`img`, including those inside `picture`), image buttons and SVG `image`
  elements receive a second inversion to restore their original colours.
  Newly loaded images are handled automatically.
- Images painted into a canvas (including Google Docs document images), CSS
  background images and images inside embedded pages or shadow roots may still
  invert. Text and images drawn together on one canvas cannot be separated
  reliably with this CSS filter; canvases are deliberately not counter-inverted
  so that the Google Docs document itself stays dark.
- Videos, highlights and other colours are still inverted. Already-dark websites
  may become light; leave the extension off on those sites.
- Document contents, sharing, exports and printing are unchanged. The filter
  applies only to screen media. Screenshots/screen recordings capture the
  inverted view.
- Chrome does not allow this on `chrome://` pages, the Chrome Web Store or some
  built-in viewers such as its PDF viewer. Local files are not supported.
- A page-wide CSS filter can affect fixed-position elements on some websites.
- If a page is navigating while you toggle, an error is shown. Reload affected
  tabs to reconcile them with the saved setting.

Built from Google's Hello World extension tutorial. The unused tutorial image
is retained but is not loaded by the extension.

## Chrome Web Store packaging

The package must contain these files at its root:

- `manifest.json`, `hello.html`, `popup.js`, `popup.css`, `content.js`,
  `negative.css`
- `icons/icon16.png`, `icons/icon32.png`, `icons/icon48.png`,
  `icons/icon128.png`

Do not include the unrelated `NegativeWebPage` repository or tests in the
upload. See [STORE-LISTING.md](STORE-LISTING.md) for suggested listing text,
privacy disclosures and the remaining publishing steps. The
[privacy policy](PRIVACY.md) must be hosted at a public URL for the dashboard.

## Development checks

No build step or packages are required. With Node.js installed, run:

```powershell
node --test .\tests\popup.test.cjs
```

These tests use a mock Chrome API to cover site-scoped permissions, remembered
settings, toggling across tabs, denied/revoked access and visible failures.
For a browser check, load the unpacked extension, enable it on a white page,
and check that ordinary image colours stay the same while the page becomes
dark. Check a dynamically loaded image as well. Reload the page, then disable
the filter: both images and page should return to their original appearance.
Print preview should retain the original colours without either inversion.