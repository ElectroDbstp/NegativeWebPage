# Privacy policy for Local Negative Colours

Local Negative Colours changes the colours of websites on your device. It does
not send data to the developer or to any other server, use analytics, or load
remote code. It does not collect, read, or transmit the text of your documents,
passwords, form contents, or images.

## Information used

When you open the extension popup, the extension uses the active tab's URL to
identify its website and display its hostname. When you enable a website, it
uses the website's protocol and hostname to request access, find matching open
tabs, and remember where to apply the filter. Paths in the active URL are used
only to identify pages where Chrome blocks extensions; they are not saved by
the extension.

Chrome stores the enabled website patterns as persistent content-script
registrations and stores the corresponding site permissions in your browser
profile. The extension does not use synced extension storage. The extension
adds a marker to each enabled page's root element and applies CSS to change
its appearance. Page scripts may be able to observe this marker.

## Retention and deletion

The website's registration is removed when you disable it in the extension.
The extension also asks Chrome to remove its website permission. You can manage
site permissions in Chrome's extension settings; removing a permission alone
may leave a registration until you disable the website in the extension.
Uninstalling the extension removes its extension data and permissions from
Chrome. Browser profiles, backups, and other Chrome features are managed
separately by Chrome and your settings.

## Sharing and other services

The extension itself does not transmit or share user data. The websites you
visit, including Google Docs, and Chrome itself continue to operate under
their own privacy policies and may make their normal network connections.

Use of information received from Chrome APIs is limited to providing the
extension's user-facing colour-filter feature and complies with the Chrome Web
Store User Data Policy, including its Limited Use requirements.
