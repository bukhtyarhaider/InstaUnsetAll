const attachedTabs = new Set();

function debuggerCall(method, ...args) {
  return new Promise((resolve, reject) => {
    chrome.debugger[method](...args, (result) => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve(result);
    });
  });
}

function isAllowedInstagramSender(sender) {
  try {
    const url = new URL(sender.url || "");
    return url.hostname === "www.instagram.com" && url.pathname.startsWith("/direct/t/");
  } catch {
    return false;
  }
}

async function ensureAttached(tabId) {
  if (attachedTabs.has(tabId)) return;
  try {
    await debuggerCall("sendCommand", { tabId }, "Page.getFrameTree");
    attachedTabs.add(tabId);
    return;
  } catch {
    // No debugger session owned by this extension is active yet.
  }
  await debuggerCall("attach", { tabId }, "1.3");
  attachedTabs.add(tabId);
}

async function movePointer(tabId, x, y) {
  await ensureAttached(tabId);
  const target = { tabId };

  // Move away first so Chrome emits a fresh mouse transition even when two
  // consecutive messages occupy the same screen coordinates.
  await debuggerCall("sendCommand", target, "Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: 2,
    y: 2,
    button: "none",
    buttons: 0,
    pointerType: "mouse"
  });
  await debuggerCall("sendCommand", target, "Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x,
    y,
    button: "none",
    buttons: 0,
    pointerType: "mouse"
  });
}

async function clickPointer(tabId, x, y) {
  await ensureAttached(tabId);
  const target = { tabId };
  await debuggerCall("sendCommand", target, "Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x,
    y,
    button: "none",
    buttons: 0,
    pointerType: "mouse"
  });
  await debuggerCall("sendCommand", target, "Input.dispatchMouseEvent", {
    type: "mousePressed",
    x,
    y,
    button: "left",
    buttons: 1,
    clickCount: 1,
    pointerType: "mouse"
  });
  await debuggerCall("sendCommand", target, "Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x,
    y,
    button: "left",
    buttons: 0,
    clickCount: 1,
    pointerType: "mouse"
  });
}

async function detach(tabId) {
  try {
    await debuggerCall("detach", { tabId });
  } catch (error) {
    if (!/not attached|No debugger/i.test(error?.message || "")) throw error;
  } finally {
    attachedTabs.delete(tabId);
  }
}

chrome.debugger.onDetach.addListener(({ tabId }) => attachedTabs.delete(tabId));
chrome.tabs.onRemoved.addListener((tabId) => attachedTabs.delete(tabId));

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message?.type?.startsWith("INSTA_UNSEND_POINTER_")) return false;

  const tabId = sender.tab?.id;
  if (!tabId || !isAllowedInstagramSender(sender)) {
    sendResponse({ ok: false, error: "Pointer control is restricted to an open Instagram conversation." });
    return false;
  }

  const run = async () => {
    if (message.type === "INSTA_UNSEND_POINTER_START") {
      await ensureAttached(tabId);
    } else if (message.type === "INSTA_UNSEND_POINTER_MOVE") {
      const x = Number(message.x);
      const y = Number(message.y);
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 10000 || y > 10000) {
        throw new Error("Invalid message coordinates.");
      }
      await movePointer(tabId, x, y);
    } else if (message.type === "INSTA_UNSEND_POINTER_CLICK") {
      const x = Number(message.x);
      const y = Number(message.y);
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 10000 || y > 10000) {
        throw new Error("Invalid click coordinates.");
      }
      await clickPointer(tabId, x, y);
    } else if (message.type === "INSTA_UNSEND_POINTER_STOP") {
      await detach(tabId);
    }
    return { ok: true };
  };

  run()
    .then(sendResponse)
    .catch((error) => sendResponse({ ok: false, error: error?.message || "Chrome pointer control failed." }));
  return true;
});
