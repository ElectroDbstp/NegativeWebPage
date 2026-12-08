# Chrome Web Store listing materials

Review these materials before submitting. Google makes the final decision on
policy compliance and publication.

## Suggested description

Make bright websites easier to view with a local negative-colour filter. Enable
the filter on individual websites, including Google Docs, and switch it off
whenever you want. Enabled websites are remembered across reloads.

Ordinary images are counter-inverted to retain their colours. Images drawn
inside canvases, including some Google Docs images, as well as CSS background
images and some embedded content may still invert. Videos and other colours
are also inverted. The extension changes only the screen display, not document
contents or printouts.

The extension runs locally, with no analytics, remote code, or uploads. Sites
you visit continue to make their own normal network connections.

## Privacy tab

**Single purpose:** Provide a per-website negative-colour screen filter.

**activeTab:** Identify the current website when the user opens the popup and
allow interaction with the active tab.

**scripting:** Apply or remove the local CSS filter in open tabs and register
the filter for enabled websites across reloads.

**Optional host permissions:** Apply the filter to the selected HTTP or HTTPS
website's open tabs and future page loads. Access is requested for the selected
website only when the user enables it.

**Remote code:** No. All code and CSS are packaged in the extension.

**Data handling:** The extension uses the active tab URL locally to identify the
website and stores the enabled website pattern and permission in Chrome. It
does not transmit data. Complete the dashboard data-use questions accurately
based on the current code and Google's definitions; local-only processing
still requires disclosure.

Publish [PRIVACY.md](PRIVACY.md) at a publicly accessible URL and enter that
URL in the dashboard. Review it for accuracy and add publisher contact details
if applicable before hosting it. Do not enter a local file path as the URL.

## Listing assets and submission

- The package contains `icons/icon128.png`, a 128 x 128 PNG icon.
- Capture at least one real screenshot of the extension in use at 1280 x 800
  or 640 x 400 pixels. Use a test document or webpage without private data.
  Upload it in the listing dashboard; screenshots are not required in the ZIP.
- Load the unpacked extension in Chrome and test enabling, reloading, and
  disabling it on a normal page and Google Docs. Check the image limitations.
- In the Chrome Web Store developer dashboard, complete the Store Listing,
  Privacy, Distribution and any necessary Test instructions, and submit for
  review. Registration may require a one-time fee.

ZIP the runtime files only, with `manifest.json` at the ZIP root. Exclude the
unrelated `NegativeWebPage` repository and test files. See [README.md](README.md)
for the exact package contents.
