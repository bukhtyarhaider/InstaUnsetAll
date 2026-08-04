# Chrome Web Store — exact copy/paste sheet

Use this file from top to bottom. Text inside each code block is the complete field value; do not include the field label or the backticks.

## Important correction before saving

Under **Are you using remote code?**, select:

**No, I am not using remote code**

The extension contains all JavaScript in its ZIP and has no `fetch`, external scripts, `eval`, analytics, or developer-operated server. Delete the existing remote-code justification; it belongs to neither field when **No** is selected.

## Store listing

### Summary

```text
Scan and unsend your outgoing messages from the currently open Instagram conversation.
```

### Detailed description

```text
Clear your side of one Instagram conversation with a count-first, confirmation-first workflow.

Unsend This Chat for Instagram works only with the specific Direct conversation you intentionally open. It loads older chat history, identifies messages sent from your profile, and shows the total before anything is removed. When you confirm, it uses Instagram's native Unsend action one message at a time and shows visible progress.

What it does:

• Detects and locks to the currently open Instagram conversation.
• Loads older messages while scanning the chat history.
• Counts only outgoing messages that Instagram currently allows you to unsend.
• Requires confirmation before permanently removing anything.
• Shows live progress and lets you stop at any time.
• Processes conversation information locally in the current browser tab.
• Reads only the current Instagram Direct thread URL to keep the run locked to that conversation; it does not save or transmit browsing history.

What it does not do:

• It does not unsend the other person's messages.
• It does not send conversation data to a server.
• It does not store message content, account credentials, or browsing history.
• It does not run on websites other than Instagram.

Unsending is permanent and cannot be reversed. Keep the Instagram tab open while the extension is scanning or unsending. Instagram must be displayed in English so the extension can verify the native action labels.

This is an independent utility and is not affiliated with, endorsed by, or sponsored by Instagram or Meta.
```

### Remaining listing fields

- **Category:** Productivity
- **Language:** English
- **Mature content:** No
- **Homepage URL:** `https://bukhtyarhaider.github.io/InstaUnsetAll/`
- **Support URL:** `https://bukhtyarhaider.github.io/InstaUnsetAll/support.html`

### Listing artwork

- **Screenshot 1:** `/Users/bukhtyarhaider/Documents/InstaUnset/chrome-web-store/assets/screenshot-ready-1280x800.png`
- **Screenshot 2:** `/Users/bukhtyarhaider/Documents/InstaUnset/chrome-web-store/assets/screenshot-progress-1280x800.png`
- **Small promo tile:** `/Users/bukhtyarhaider/Documents/InstaUnset/chrome-web-store/assets/promo-small-440x280.png`
- **Marquee promo tile:** `/Users/bukhtyarhaider/Documents/InstaUnset/chrome-web-store/assets/promo-marquee-1400x560.png`

The required 128×128 icon is already inside the uploaded extension package.

## Privacy

### Single purpose description

```text
The extension's single purpose is to count and unsend the user's own outgoing messages from the one Instagram Direct conversation the user intentionally opens.
```

### Debugger justification

```text
Instagram reveals an outgoing message's native action menu only after trusted pointer input. After the user scans the selected conversation, reviews the count, and confirms the permanent action, the extension temporarily attaches the Chrome debugger API to that Instagram tab. It sends only trusted mouse-move and click commands through Input.dispatchMouseEvent to reveal and operate Instagram's own Unsend menu. It does not inspect network traffic, execute remote code, or attach to other sites. The debugger session detaches when the run completes, stops, errors, or the tab closes.
```

### Host permission justification

Paste only this paragraph. Do not include a Markdown heading such as `### Host access`.

```text
The local content script needs access to https://www.instagram.com/* to identify the Direct conversation the user intentionally opened, scroll and load its history, distinguish outgoing message rows, count eligible messages, and operate Instagram's native message menu. The extension validates that every scan and unsend run remains locked to the selected /direct/t/ conversation. It does not run on or request access to any other website.
```

### Remote code

Select **No, I am not using remote code**. No justification is required.

### Data usage checkboxes

Select only these four:

- [x] **Personally identifiable information** — the visible conversation display name and username are read locally to identify and lock the selected chat.
- [x] **Personal communications** — visible message rows are read locally to distinguish and count the user's outgoing messages.
- [x] **Web history** — the current Instagram Direct thread URL is read locally only to verify that the run stays in the selected conversation; no history list is created or stored.
- [x] **Website content** — the visible Instagram conversation interface and native message-menu labels are read locally to perform the requested feature.

Leave these unchecked:

- [ ] Health information
- [ ] Financial and payment information
- [ ] Authentication information
- [ ] Location
- [ ] User activity

### Data-use certifications

Check all three required certifications:

- [x] I do not sell or transfer user data to third parties, apart from the approved use cases.
- [x] I do not use or transfer user data for purposes unrelated to the item's single purpose.
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes.

### Privacy policy URL

```text
https://bukhtyarhaider.github.io/InstaUnsetAll/privacy.html
```

This policy URL is public and presents the same disclosures as the repository policy.

## Distribution

- **Visibility:** Public
- **Regions:** All regions, unless you intentionally want to limit availability
- **Pricing:** Free

Use **Unlisted** instead of Public only if you want a private launch link before making the listing discoverable. Public and Unlisted submissions receive the same policy review.

## Test instructions

### Reviewer instructions

```text
This extension performs a permanent action. Please use a reviewer-controlled Instagram test account and disposable outgoing messages.

1. Sign in to Instagram and set the site language to English.
2. Open a specific Direct conversation at https://www.instagram.com/direct/t/...
3. Send at least two disposable messages from the test account.
4. Open Unsend This Chat for Instagram and verify the detected conversation.
5. Select Scan this conversation and wait while older history loads. Scanning removes nothing.
6. Review the outgoing-message count, choose pacing, and check the permanent-action confirmation.
7. Select Unsend messages and keep the Instagram tab open.
8. Chrome will show a debugging banner while trusted pointer input operates Instagram's native menu.
9. Verify that only messages sent by the test account are removed and that progress updates in the popup.

The run can be stopped at any time. The debugger detaches on completion, stop, error, or tab close. The developer does not require or accept test credentials.
```

If the dashboard asks whether credentials are supplied, select **No** and explain that reviewers should use a reviewer-controlled Instagram test account. Do not provide a personal Instagram password.

## Final checks

1. Save the Store listing, Privacy, Distribution, and Test instructions tabs.
2. Select **Why can't I submit?** and resolve every remaining required-field message.
3. Confirm the uploaded package version is **1.0.0**.
4. Submit for review.

Upload package:

`/Users/bukhtyarhaider/Documents/InstaUnset/chrome-web-store/Unsend-This-Chat-for-Instagram-v1.0.0.zip`
