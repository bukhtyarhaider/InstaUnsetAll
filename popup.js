const elements = {
  unsupported: document.querySelector("#unsupported"),
  chatCard: document.querySelector("#chatCard"),
  chatInitial: document.querySelector("#chatInitial"),
  chatName: document.querySelector("#chatName"),
  chatUsername: document.querySelector("#chatUsername"),
  scanView: document.querySelector("#scanView"),
  scanningView: document.querySelector("#scanningView"),
  readyView: document.querySelector("#readyView"),
  runningView: document.querySelector("#runningView"),
  completeView: document.querySelector("#completeView"),
  scan: document.querySelector("#scan"),
  stopScan: document.querySelector("#stopScan"),
  scanTitle: document.querySelector("#scanTitle"),
  scanText: document.querySelector("#scanText"),
  scanPercent: document.querySelector("#scanPercent"),
  scanBar: document.querySelector("#scanBar"),
  eligibleTotal: document.querySelector("#eligibleTotal"),
  confirmation: document.querySelector("#confirmation"),
  confirmationText: document.querySelector("#confirmationText"),
  delay: document.querySelector("#delay"),
  start: document.querySelector("#start"),
  startLabel: document.querySelector("#startLabel"),
  startCount: document.querySelector("#startCount"),
  startNoun: document.querySelector("#startNoun"),
  rescan: document.querySelector("#rescan"),
  stop: document.querySelector("#stop"),
  runTitle: document.querySelector("#runTitle"),
  runText: document.querySelector("#runText"),
  runPercent: document.querySelector("#runPercent"),
  runBar: document.querySelector("#runBar"),
  removedCount: document.querySelector("#removedCount"),
  runTotal: document.querySelector("#runTotal"),
  completeIcon: document.querySelector("#completeIcon"),
  completeTitle: document.querySelector("#completeTitle"),
  completeText: document.querySelector("#completeText"),
  finalCount: document.querySelector("#finalCount"),
  finalTotal: document.querySelector("#finalTotal"),
  retryUnsend: document.querySelector("#retryUnsend"),
  checkAgain: document.querySelector("#checkAgain"),
  version: document.querySelector("#version"),
  error: document.querySelector("#error")
};

let activeTabId = null;
let pollTimer = null;

function isConversationUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "www.instagram.com" && parsed.pathname.startsWith("/direct/t/");
  } catch {
    return false;
  }
}

function showView(name) {
  for (const [viewName, element] of Object.entries({
    scan: elements.scanView,
    scanning: elements.scanningView,
    ready: elements.readyView,
    running: elements.runningView,
    complete: elements.completeView
  })) {
    element.hidden = viewName !== name;
  }
}

function showError(message) {
  elements.error.textContent = message || "";
  elements.error.hidden = !message;
}

function renderChat(status) {
  if (!status.chatName && !status.chatUsername) return;
  elements.chatCard.hidden = false;
  elements.chatName.textContent = status.chatName || status.chatUsername;
  elements.chatUsername.textContent = status.chatUsername ? `@${status.chatUsername}` : "";
  const initial = [...(status.chatName || status.chatUsername || "?")].find((character) => /[\p{L}\p{N}]/u.test(character));
  elements.chatInitial.textContent = (initial || "?").toLocaleUpperCase();
}

function setProgress(bar, percent, indeterminate = false) {
  bar.classList.toggle("progressBar__value--pulse", indeterminate);
  bar.style.width = indeterminate ? "42%" : `${Math.max(0, Math.min(100, percent || 0))}%`;
}

function renderStatus(status) {
  if (!status) return;
  renderChat(status);
  const total = Number(status.total) || 0;
  const removed = Number(status.removed) || 0;
  const percent = Math.max(0, Math.min(100, Number(status.progressPercent) || 0));

  elements.eligibleTotal.textContent = String(total);
  elements.removedCount.textContent = String(removed);
  elements.runTotal.textContent = String(total);
  elements.finalCount.textContent = String(removed);
  elements.finalTotal.textContent = String(total);
  elements.startLabel.textContent = total ? "Unsend" : "Nothing to unsend";
  elements.startCount.textContent = total ? String(total) : "";
  elements.startNoun.textContent = total ? `message${total === 1 ? "" : "s"}` : "";
  elements.runPercent.textContent = `${percent}%`;
  elements.runBar.parentElement.setAttribute("aria-valuenow", String(percent));
  setProgress(elements.runBar, percent);

  if (status.running && ["loading", "counting", "scanning"].includes(status.phase)) {
    showView("scanning");
    const counting = ["counting", "scanning"].includes(status.phase);
    elements.scanTitle.textContent = counting ? "Scanning upward through chat…" : "Loading complete history…";
    elements.scanText.textContent = status.message || "Keep this Instagram tab open.";
    elements.scanPercent.textContent = counting ? `${percent}%` : "…";
    setProgress(elements.scanBar, percent, !counting);
    startPolling();
    return;
  }

  if (status.running && ["starting", "unsending", "stopping"].includes(status.phase)) {
    showView("running");
    const stopping = status.phase === "stopping";
    const starting = status.phase === "starting";
    elements.runTitle.textContent = stopping ? "Stopping safely…" : starting ? "Connecting to this tab…" : "Unsending messages…";
    elements.runText.textContent = status.message || "Keep this Instagram tab open.";
    elements.stop.disabled = stopping;
    startPolling();
    return;
  }

  stopPolling();
  if (status.phase === "ready") {
    showView("ready");
    elements.confirmation.checked = false;
    elements.start.disabled = true;
    elements.confirmationText.textContent = `I understand ${total === 1 ? "this message" : `these ${total} messages`} can’t be restored.`;
    if (!total) {
      elements.confirmation.disabled = true;
      elements.start.disabled = true;
    } else {
      elements.confirmation.disabled = false;
    }
    return;
  }

  if (["complete", "stopped", "error"].includes(status.phase)) {
    showView("complete");
    elements.completeIcon.classList.toggle("completeIcon--error", status.phase === "error");
    elements.completeIcon.classList.toggle("completeIcon--stopped", status.phase === "stopped");
    elements.completeIcon.textContent = status.phase === "complete" ? "Done" : status.phase === "stopped" ? "Stopped" : "Error";
    elements.completeTitle.textContent = status.phase === "complete" ? "Finished" : status.phase === "stopped" ? "Stopped" : "Couldn’t finish";
    elements.completeText.textContent = status.message || "The run has ended.";
    elements.retryUnsend.hidden = !(total > removed && ["error", "stopped"].includes(status.phase));
    return;
  }

  showView("scan");
}

async function sendToTab(message) {
  if (!activeTabId) throw new Error("No active Instagram tab was found.");
  return chrome.tabs.sendMessage(activeTabId, message);
}

async function refreshStatus() {
  try {
    renderStatus(await sendToTab({ type: "INSTA_UNSEND_GET_STATUS" }));
  } catch {
    stopPolling();
    showError("Reload the Instagram conversation once, then reopen this extension.");
  }
}

function startPolling() {
  if (pollTimer) return;
  pollTimer = window.setInterval(refreshStatus, 700);
}

function stopPolling() {
  if (!pollTimer) return;
  window.clearInterval(pollTimer);
  pollTimer = null;
}

async function beginScan() {
  showError("");
  elements.scan.disabled = true;
  elements.rescan.disabled = true;
  elements.checkAgain.disabled = true;
  try {
    renderStatus(await sendToTab({ type: "INSTA_UNSEND_SCAN" }));
  } catch (error) {
    showError(error?.message || "The scan could not start.");
  } finally {
    elements.scan.disabled = false;
    elements.rescan.disabled = false;
    elements.checkAgain.disabled = false;
  }
}

async function stopCurrentRun() {
  showError("");
  try {
    renderStatus(await sendToTab({ type: "INSTA_UNSEND_STOP" }));
  } catch (error) {
    showError(error?.message || "The extension could not stop cleanly.");
  }
}

elements.scan.addEventListener("click", beginScan);
elements.rescan.addEventListener("click", beginScan);
elements.checkAgain.addEventListener("click", beginScan);
elements.stopScan.addEventListener("click", stopCurrentRun);
elements.stop.addEventListener("click", stopCurrentRun);

elements.confirmation.addEventListener("change", () => {
  elements.start.disabled = !elements.confirmation.checked;
});

async function beginUnsend() {
  showError("");
  elements.start.disabled = true;
  elements.retryUnsend.disabled = true;
  try {
    renderStatus(await sendToTab({
      type: "INSTA_UNSEND_START",
      delayMs: Number(elements.delay.value)
    }));
  } catch (error) {
    elements.start.disabled = !elements.confirmation.checked;
    showError(error?.message || "The unsend run could not start.");
  } finally {
    elements.retryUnsend.disabled = false;
  }
}

elements.start.addEventListener("click", beginUnsend);
elements.retryUnsend.addEventListener("click", beginUnsend);

document.addEventListener("DOMContentLoaded", async () => {
  elements.version.textContent = `v${chrome.runtime.getManifest().version}`;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTabId = tab?.id ?? null;
  if (!tab || !isConversationUrl(tab.url)) {
    elements.unsupported.hidden = false;
    showView("");
    return;
  }
  await refreshStatus();
});

window.addEventListener("unload", stopPolling);
