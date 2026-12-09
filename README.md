<p align="center">
  <img src="icons/icon-128.png" alt="" width="96" height="96">
</p>

<h1 align="center">Trawl</h1>

<p align="center">
  <strong>Find, check and export the email addresses on any web page, without leaving your browser.<br>A free, local-only alternative to Hunter.io: no account, no API key, no quota.</strong>
</p>

<p align="center">
  <a href="https://github.com/meysam81/trawl/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/meysam81/trawl/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white&style=flat-square"></a>
  <a href="https://github.com/meysam81/trawl/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/meysam81/trawl?label=release&logo=github&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/meysam81/trawl?style=flat-square"></a>
  <a href="https://developer.mend.io/github/meysam81/trawl"><img alt="Renovate" src="https://img.shields.io/badge/renovate-enabled-1f8b4c?logo=renovatebot&logoColor=white&style=flat-square"></a>
  <br>
  <a href="https://chromewebstore.google.com/detail/oceiggipjdnciogokidgkopppgmlobmg?utm_source=github&utm_medium=readme&utm_campaign=badge"><img alt="Chrome Web Store version" src="https://img.shields.io/chrome-web-store/v/oceiggipjdnciogokidgkopppgmlobmg?label=chrome%20web%20store&logo=googlechrome&logoColor=white&style=flat-square"></a>
  <a href="https://chromewebstore.google.com/detail/oceiggipjdnciogokidgkopppgmlobmg?utm_source=github&utm_medium=readme&utm_campaign=badge"><img alt="Chrome Web Store users" src="https://img.shields.io/chrome-web-store/users/oceiggipjdnciogokidgkopppgmlobmg?label=users&logo=googlechrome&logoColor=white&style=flat-square"></a>
  <a href="https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3"><img alt="Manifest V3" src="https://img.shields.io/badge/manifest-v3-4285F4?logo=googlechrome&logoColor=white&style=flat-square"></a>
  <a href="#privacy"><img alt="No account, no telemetry" src="https://img.shields.io/badge/data-stays%20in%20your%20browser-2ea44f?style=flat-square"></a>
</p>

Email finders are hosted services: you sign up, they keep the list of who you looked up, and the
free tier runs out. Trawl does the same job as a Chrome extension. It reads the page you are on,
pulls out every address (including the ones written as `name [at] example [dot] com`), checks that
each domain can receive mail, and keeps the result in your browser until you export it.

![The Trawl dashboard: a table of found addresses with type, confidence score and tags](./assets/dashboard.png)

## Install

[**Add Trawl from the Chrome Web Store**](https://chromewebstore.google.com/detail/oceiggipjdnciogokidgkopppgmlobmg?utm_source=github&utm_medium=readme&utm_campaign=install),
open any page and press `Alt+E`.

Prefer not to use the store? Each [release](https://github.com/meysam81/trawl/releases/latest)
has a `trawl.zip`: unpack it, open `chrome://extensions`, turn on Developer mode and choose
**Load unpacked**.

## What it does

- **Extract.** Finds addresses in page text, `mailto:` links, `data-email` attributes and
  JSON-LD blocks, and decodes the usual disguises: `[at]`, `(dot)`, `&#64;` and the like. It
  collects phone numbers and social profile links (LinkedIn, X, GitHub, Facebook, Instagram,
  YouTube) on the way.
- **Check.** Looks up each domain's MX records over DNS-over-HTTPS, flags disposable-mail domains,
  and sorts addresses into personal, role (`info@`, `support@`) and disposable. Every address gets
  a confidence score from 0 to 100.
- **Discover.** Given a name and a domain, proposes the 7 common patterns (`first.last@`,
  `flast@`, …) and 14 role addresses. Points out the site's contact, about and team pages, and
  can read the public commit emails of a GitHub username.
- **Export.** CSV (guarded against formula injection), JSON, vCard, or a tab-separated copy to the
  clipboard. Each address has a compose link for Gmail and Outlook.
- **Dashboard.** A full-tab view with search, filters by domain and type, bulk delete and tag,
  notes, stars and the history of scanned pages.
- **Auto-scan.** Optionally extract as you browse, limited by a domain allowlist and blocklist. The
  toolbar badge shows how many addresses the current page has.
- **Page details.** Classifies the page (company, blog, directory, shop, personal, government,
  education) and looks up the domain's registrar, creation and expiry dates.

| Shortcut    | Action                                  |
| ----------- | --------------------------------------- |
| `Alt+E`     | Extract addresses from the current page |
| `Alt+D`     | Open the dashboard                      |
| Right-click | Extract from the selected text          |

## Privacy

There is no Trawl server, no account and no telemetry. What Trawl finds is kept in
`chrome.storage.local` on your machine and is not synced.

The extension does talk to three public services, each for one feature and each sent only what
that feature needs:

| Service                                                           | Sent                     | For                  |
| ----------------------------------------------------------------- | ------------------------ | -------------------- |
| Cloudflare DNS-over-HTTPS (Google's resolver if Cloudflare fails) | the domain of an address | MX lookup            |
| GitHub API                                                        | a username you type in   | public commit emails |
| rdap.org                                                          | the domain of the page   | registrar and dates  |

The whole extension is in this repository, under the [MIT license](LICENSE): read it, or build it
yourself.

## Contributing and security

Bug reports and fixes are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) covers the build and how the
code is laid out. Please report vulnerabilities privately, as [SECURITY.md](SECURITY.md)
describes.

## Sponsors

[![GitHub Sponsors](https://img.shields.io/badge/GitHub-Sponsors-ea4aaa?logo=github)](https://github.com/sponsors/meysam81)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/meysam)
[![Patreon](https://img.shields.io/badge/Patreon-support-F96854?logo=patreon&logoColor=white)](https://patreon.com/meysam81)

## License

[MIT](LICENSE). Copyright 2026 Meysam.

---

If Trawl saved you a subscription, a [star](https://github.com/meysam81/trawl) helps other people
find it.
