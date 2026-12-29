# Test setup: Safari on iPhone
Checked 2026-12-29 on this Mac (macOS 26.7.3), by the project coordinator.

## What is there
- Xcode: missing. xcode-select points to the Command Line Tools only, so there is no simctl and no iPhone Simulator.
- safaridriver: present (/usr/bin/safaridriver). It drives the Simulator only once Xcode is installed.
- Playwright WebKit: a WebKit build is in ~/Library/Caches/ms-playwright (used by the Playwright MCP). This is the fallback until the Simulator works; QA says so under "Not tested".

## What I (the person) do to make the Simulator work
1. Install Xcode from the App Store (or the internal software catalog), open it once and accept the licence.
2. Xcode > Settings > Components: download the latest iOS Simulator runtime.
3. In Terminal: sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
4. In Terminal: safaridriver --enable (asks for the Mac password once).
5. Safari on the Mac: Settings > Advanced > Show features for web developers; then Develop menu > Allow Remote Automation.
6. Tell the coordinator; it runs the check below and fills in "How to test".

## Check, once Xcode is there
- xcode-select -p shows .../Xcode.app/Contents/Developer.
- xcrun simctl list devices available lists recent iPhones.
- Boot one (xcrun simctl boot "<iPhone name>"), open a public page (xcrun simctl openurl booted <url>).
- safaridriver session with "platformName": "ios" and "safari:useSimulator": true: tap a menu, scroll, take a screenshot (xcrun simctl io booted screenshot <file>).

## How to test
Not set up yet (see above).
