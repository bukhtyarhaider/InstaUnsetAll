# Reviewer test instructions

This extension performs a permanent action. Please use a reviewer-controlled Instagram test account and disposable outgoing messages.

1. Sign in to Instagram and set the site language to English.
2. Open a specific Direct conversation at `https://www.instagram.com/direct/t/...`.
3. Ensure the test account has sent at least two disposable messages in that conversation.
4. Open **Unsend This Chat for Instagram** from Chrome's extension toolbar.
5. Confirm the displayed conversation identity, then select **Scan this conversation**.
6. Wait while the extension scrolls upward and loads available history. Scanning does not remove messages.
7. Review the outgoing-message count, select a pacing option, and check the permanent-action confirmation.
8. Select **Unsend messages** and keep the Instagram tab open.
9. Chrome will briefly show a debugging banner. This is expected: the permission supplies trusted pointer input needed to reveal Instagram's native message menu.
10. Verify that only outgoing messages from the test account are removed and that progress updates in the popup.

The run can be stopped at any time. The debugging session is detached automatically on completion, stop, error, or tab close. No test credentials are required or accepted by the developer.
