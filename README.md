# Unsend This Chat for Instagram

<p align="center">
  <img src="assets/brand-mark.png" width="112" alt="Unsend This Chat rewind-message mark" />
</p>

<p align="center">
  <strong>Count and unsend your outgoing messages from one open Instagram conversation.</strong><br />
  Chrome desktop · Manifest V3 · Local only
</p>

> [!WARNING]
> Unsending is permanent. A message removed with Instagram’s **Unsend** action cannot be restored by this extension.

Unsend This Chat for Instagram scans the currently open Instagram DM, loads older history, counts only messages sent from your profile, and unsends them with visible progress. It stays locked to the detected conversation so a tab or chat change stops the run safely.

This is an independent utility and is not affiliated with, endorsed by, or sponsored by Instagram or Meta.

| Project link | URL |
| --- | --- |
| Homepage | https://bukhtyarhaider.github.io/InstaUnsetAll/ |
| Support guide | https://bukhtyarhaider.github.io/InstaUnsetAll/support.html |
| Privacy policy | https://bukhtyarhaider.github.io/InstaUnsetAll/privacy.html |
| Developer | https://bukhtyarhaider.github.io/InstaUnsetAll/developer.html |

<p align="center">
  <img src="docs/assets/product-progress.png" width="900" alt="Unsend This Chat showing outgoing-message scan progress" />
</p>

## What it does

- Detects the display name and username in the open conversation.
- Loads older messages by automatically scrolling through the chat history.
- Counts only outgoing, right-aligned messages sent from your profile.
- Shows scan and unsend progress, including the total and completed count.
- Lets you choose a pause between removals to reduce the chance of Instagram slowing down.
- Starts with the newest outgoing message and works backward.
- Supports stopping safely and retrying a partially completed run.
- Runs locally without a server, account credentials, analytics, or stored message content.

## Requirements

- Google Chrome on desktop.
- An active Instagram session in Chrome.
- Instagram’s display language set to **English**. The extension intentionally looks for Instagram’s exact **Unsend** action.
- One specific conversation open at a URL beginning with `https://www.instagram.com/direct/t/`.

## Install

### From this folder

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `InstaUnset` folder containing `manifest.json`.
5. Pin **Unsend This Chat for Instagram** from Chrome’s Extensions menu if you want quicker access.

### From the ZIP

1. Extract `Unsend-This-Chat-for-Instagram.zip` to a permanent folder.
2. Follow the **From this folder** steps above and select the extracted folder.

Chrome cannot load the ZIP directly; it must be extracted first.

## Quick start

1. Open [Instagram Direct](https://www.instagram.com/direct/inbox/) and select the conversation you want to clean.
2. Click the extension icon and verify the displayed name and username. The **Locked** label confirms which conversation is in scope.
3. Click **Scan this conversation**.
4. Keep the Instagram tab open while the extension scrolls upward and loads older history. Scanning only counts messages; it does not unsend anything.
5. Review the outgoing-message total and choose the pacing. The two-second option is the recommended default.
6. Check the confirmation acknowledging that the action cannot be undone.
7. Click **Unsend _N_ messages** and leave the Instagram tab open until the run finishes.

You can reopen the popup to check progress or select **Stop**. If Instagram interrupts a partially completed run, select **Retry unsend** to continue from the preserved count. Rescan when the conversation changed or messages were removed outside the extension.

## About Chrome’s debugging banner

Chrome displays a banner similar to:

> “Unsend This Chat for Instagram started debugging this browser”

This is expected during the unsend phase. Instagram reveals each message’s menu only after a trusted pointer hover, so the extension uses Chrome’s debugging input command to move and click the pointer on the active message controls.

The debugging session:

- Starts only when an unsend run begins.
- Accepts commands only from an open Instagram conversation at `www.instagram.com/direct/t/...`.
- Validates pointer coordinates before dispatching an action.
- Detaches when the run completes, stops, errors, or the tab closes.
- Is not used while merely scanning the conversation.

## Permissions

| Permission | Why it is needed |
| --- | --- |
| `debugger` | Sends trusted pointer hover and click events required to reveal and use Instagram’s message menu. |
| `https://www.instagram.com/*` | Runs the conversation scanner and unsend workflow on Instagram pages only. |

The extension does not request access to browsing history, downloads, cookies, passwords, or storage.

## Troubleshooting

### The popup asks me to open a conversation

- Open a specific DM rather than the general inbox.
- Confirm the URL starts with `https://www.instagram.com/direct/t/`.
- Reload Instagram once, then reopen the extension.

### Scanning continues without finishing

- Wait for Instagram to finish loading, then try again.
- Click once inside the message area before scanning.
- Keep the conversation tab visible and avoid switching chats during the scan.
- The scanner stops automatically after its five-minute safety limit if Instagram never confirms the oldest loaded message.

### The chat does not scroll upward

- Click inside the open message list and run the scan again.
- Confirm that the conversation contains enough history to require scrolling.
- Reload Instagram and verify that the extension was refreshed after an update.

### No messages are being unsent

- Confirm Instagram is set to English.
- Keep the Chrome debugging banner active until the run finishes.
- Do not move to another conversation while unsending.
- If a previous attempt stopped, select **Retry unsend** rather than starting from an unrelated chat.

### The extension reports that Instagram changed

Instagram frequently updates its page structure. Reload the conversation and try again. If the same selector or menu error continues, the extension may need an update for Instagram’s latest interface.

### I updated the source but still see the old version

1. Open `chrome://extensions`.
2. Click the refresh icon on **Unsend This Chat for Instagram**.
3. Reload the Instagram tab. Existing tabs retain the previous content script until they are reloaded.
4. Reopen the popup and confirm the footer shows the expected version.

## Safety and limitations

- **Unsend cannot be reversed.** Test with a small conversation before using the extension on important history.
- The popup locks to the detected conversation. Changing its `/direct/t/...` path stops the run.
- Outgoing messages are identified from Instagram’s current right-aligned message layout and sender-specific menu label.
- The scan supports Instagram’s reverse-scrolling list, including negative scroll positions and recycled message rows.
- Completion is confirmed only after the oldest scroll position and loaded height remain stable for three checks.
- Instagram may rate-limit repeated actions. Increase the pacing if menus become slow or actions begin failing.
- The extension depends on Instagram’s current web interface. Future markup or label changes may require maintenance.
- One-to-one conversations are the primary supported workflow; group-chat layouts may behave differently.

## Privacy

All processing happens inside Chrome on the open Instagram page. The extension:

- Has no backend server or analytics.
- Does not ask for your Instagram password.
- Does not store or export message text.
- Does not send conversation data to the extension author or another service.
- Reads only the visible conversation interface needed to find message rows and Instagram’s own **Unsend** controls.

The complete policy is available in [PRIVACY.md](PRIVACY.md) and on the [public privacy page](https://bukhtyarhaider.github.io/InstaUnsetAll/privacy.html).

## Developer and support

Unsend This Chat for Instagram is developed and maintained by [Bukhtyar Haider](https://github.com/bukhtyarhaider).

- Read the [support guide](https://bukhtyarhaider.github.io/InstaUnsetAll/support.html) before filing a report.
- Use the repository’s [guided bug-report form](https://github.com/bukhtyarhaider/InstaUnsetAll/issues/new?template=bug_report.yml) for reproducible extension problems.
- Review [SECURITY.md](SECURITY.md) before reporting a security concern. Never place Instagram credentials, private messages, or other sensitive account information in a public issue.
- See [CHANGELOG.md](CHANGELOG.md) for release history.

## Project structure

```text
InstaUnset/
├── .github/
│   ├── ISSUE_TEMPLATE/      # Guided, privacy-aware support forms
│   └── workflows/           # GitHub Pages deployment
├── assets/
│   ├── brand-mark.png       # Popup identity
│   ├── icon-*.png           # Exact Chrome toolbar and store icon sizes
│   └── paper-texture.png    # Popup background texture
├── chrome-web-store/        # Store artwork, listing copy, and package tools
├── docs/                    # Homepage, support, developer, privacy, and terms pages
├── background.js            # Trusted pointer control and debugger lifecycle
├── CHANGELOG.md             # Release history
├── content.js               # Chat detection, scrolling, counting, and unsend workflow
├── manifest.json            # Chrome Manifest V3 configuration
├── PRIVACY.md               # Public privacy policy
├── popup.html               # Popup structure and accessibility labels
├── popup.css                # Editorial visual system and interaction states
├── popup.js                 # Popup state rendering and user controls
├── SECURITY.md              # Private security-reporting guidance
└── README.md
```

The installable archive is `Unsend-This-Chat-for-Instagram.zip`.

## Development

The extension uses plain HTML, CSS, and JavaScript. There is no framework, dependency installation, or remote script. Reproducible store assets and ZIP packages are built by the scripts in `chrome-web-store/`.

After editing:

1. Check the JavaScript and manifest:

   ```sh
   node --check background.js
   node --check content.js
   node --check popup.js
   jq empty manifest.json
   ```

2. Refresh the unpacked extension at `chrome://extensions`.
3. Reload the Instagram tab.
4. Test scanning before testing a permanent unsend action.

To regenerate the store artwork and rebuild both ZIP archives from the project root:

```sh
./chrome-web-store/build_package.sh
```

Chrome Web Store submission files and paste-ready listing copy are in `chrome-web-store/`.

## Version

Current documented release: **v1.0.0**.
