# Regex Lab

Live site: [https://peterkuo.github.io/regex-lab/](https://peterkuo.github.io/regex-lab/) · Public catalog: [webApps](https://peterkuo.github.io/webApps/)

An offline-first, real-time regular expression debugger for desktop browsers, iPhone, iPad, and Android devices. **Current build: `v001 · Beta`**.

Everything runs 100% locally in your browser with zero backend, zero login, zero ads, and zero external runtime CDNs.

## Key features

- **Live match & capture group highlighting**: Synchronized highlight backdrop inside the test editor with distinct muted tints for full matches and numbered/named capture groups (`$1`, `$2`, `$<name>`).
- **Plain-language regex breakdown**: Recursive-descent AST tokenizer explaining anchors, classes, quantifiers (greedy & lazy), character sets, groups, lookarounds, backreferences, and escapes. Click any row to select that slice in the pattern bar.
- **Replace preview**: Real-time substitution preview supporting `$&`, `$1`, `$<name>`, `$$`, `\n`, and `\t`, with one-click copy.
- **Curated templates & local snippets**: 12 built-in templates (Email, Taiwan mobile, international phone, URL, ISO date, SemVer, IPv4, hex color, strong password, Markdown links, duplicate words, whitespace cleanup), plus local snippet saving with **JSON backup export/import**.
- **Searchable offline cheat sheet**: Filter syntax by keyword and tap any token to insert it at the cursor.
- **Private share links**: Encodes the current pattern, flags, sample, and replacement in the URL `#hash` fragment (never sent to any server).
- **Safety guardrails**: Zero-length match infinite-loop protection, match display cap (500), and static catastrophic-backtracking (ReDoS) warnings to keep mobile browsers responsive.

## Page views & privacy

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/regex-lab/`. The request sends only the fixed path, fixed title, and a random cache buster. URL parameters, `#hash` fragments, patterns, test strings, and saved snippets are never sent. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Active edits prevent automatic reloads while updating. Both modes can run offline using their last complete cached copy.

To keep a fixed version, press `Ctrl+S` / `⌘S` or open **? → Download offline HTML**. The saved single-file HTML never updates itself even when online; download it again after updating the site.

For iPhone and iPad, use Safari’s Share menu → **Add to Home Screen**. For Android, open Chrome’s menu → **Install** or **Add to Home screen**. Launch once online to cache all assets.

## Languages

UI controls currently provide full **English (`en`)** and **Traditional Chinese (`zh-TW`)** translations, with the shell (help, install, version history, and update notices) translated in all 18 languages. Automatic mode follows the browser’s primary language (falling back to English if unsupported). Only the language preference, workspace state, and saved snippets are stored locally in `localStorage`.

## Version history

Open Help (`?`) and expand **Version history** while online. The three most recent older releases appear first; each archived release opens in a separate tab with isolated storage or downloads as a standalone HTML file.

## Development

Requires Node.js 22.15+ (or 24+) and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

`node tools/prepare-preview.mjs` ensures the preview version number (`v001` for initial release) and rebuilds `offline.html`. `tools/verify.mjs` validates 18-locale shell completeness, offline single-file integrity, GoatCounter isolation, Service Worker caching, history isolation, directory names, and control wiring.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff (繁中)](docs/HANDOFF.md)
