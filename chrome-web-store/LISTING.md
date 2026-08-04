# Chrome Web Store listing copy

## Product details

- **Name:** Unsend This Chat for Instagram
- **Summary:** Scan and unsend your outgoing messages from the currently open Instagram conversation.
- **Category:** Productivity
- **Language:** English
- **Mature content:** No
- **Homepage:** https://github.com/bukhtyarhaider/InstaUnsetAll
- **Support:** https://github.com/bukhtyarhaider/InstaUnsetAll/issues
- **Privacy policy:** https://github.com/bukhtyarhaider/InstaUnsetAll/blob/main/PRIVACY.md

## Detailed description

Clear your side of one Instagram conversation with a count-first, confirmation-first workflow.

Unsend This Chat for Instagram works only with the specific Direct conversation you intentionally open. It loads older chat history, identifies messages sent from your profile, and shows the total before anything is removed. When you confirm, it uses Instagram's native Unsend action one message at a time and shows visible progress.

What it does:

- Detects and locks to the currently open Instagram conversation.
- Loads older messages while scanning the chat history.
- Counts only outgoing messages that Instagram currently allows you to unsend.
- Requires confirmation before permanently removing anything.
- Shows live progress and lets you stop at any time.
- Processes conversation information locally in the current browser tab.
- Reads only the current Instagram Direct thread URL to keep the run locked to that conversation; it does not save or transmit browsing history.

What it does not do:

- It does not unsend the other person's messages.
- It does not send conversation data to a server.
- It does not store message content, account credentials, or browsing history.
- It does not run on websites other than Instagram.

Unsending is permanent and cannot be reversed. Keep the Instagram tab open while the extension is scanning or unsending. Instagram must be displayed in English so the extension can verify the native action labels.

This is an independent utility and is not affiliated with, endorsed by, or sponsored by Instagram or Meta.

## Single-purpose statement

The extension's single purpose is to count and unsend the user's own outgoing messages from the one Instagram Direct conversation the user intentionally opens.

## Permission justifications

### `debugger`

Instagram exposes each outgoing message's native action menu only after trusted pointer input. After the user scans the selected conversation, reviews the count, and confirms the permanent action, the extension temporarily attaches Chrome's debugger input domain to that Instagram tab. It uses trusted mouse-move and click commands to reveal and operate Instagram's own Unsend menu. It does not inspect network traffic, execute remote code, or attach to other sites. The session detaches when the run completes, stops, errors, or the tab closes.

### Host access: `https://www.instagram.com/*`

The local content script needs Instagram host access to identify the Direct conversation the user opened, scroll and load its history, distinguish outgoing message rows, count eligible messages, and operate Instagram's native message menu. The extension validates that an unsend run stays locked to the selected `/direct/t/` conversation and does not run on other websites.

## Data-use disclosure

The extension handles personally identifiable information (the visible display name and username), personal communications, the current Instagram Direct thread URL, and website content locally because those items are required to identify, lock, scan, and operate the selected conversation. It does not transmit, sell, share, or persist this information. It has no analytics, advertising, tracking, remote code, or developer-operated server.

Recommended initial visibility: **Unlisted** while completing reviewer and small-group testing. Change to **Public** once the reviewed build has been verified.
