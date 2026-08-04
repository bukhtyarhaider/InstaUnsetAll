(() => {
  const MESSAGE_TYPES = {
    GET_STATUS: "INSTA_UNSEND_GET_STATUS",
    SCAN: "INSTA_UNSEND_SCAN",
    START: "INSTA_UNSEND_START",
    STOP: "INSTA_UNSEND_STOP"
  };

  const state = {
    running: false,
    stopRequested: false,
    phase: "idle",
    message: "Ready to scan the open conversation.",
    conversationPath: "",
    chatName: "",
    chatUsername: "",
    selfUsername: "",
    total: 0,
    removed: 0,
    progressPercent: 0,
    delayMs: 2000,
    startedAt: null
  };

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function publicState() {
    const chat = detectChat();
    return {
      running: state.running,
      phase: state.phase,
      message: state.message,
      conversationPath: state.conversationPath || location.pathname,
      chatName: state.chatName || chat?.name || "",
      chatUsername: state.chatUsername || chat?.username || "",
      selfUsername: state.selfUsername || chat?.selfUsername || "",
      total: state.total,
      removed: state.removed,
      progressPercent: state.progressPercent,
      startedAt: state.startedAt
    };
  }

  function isVisible(element) {
    if (!(element instanceof Element)) return false;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
  }

  function normalizedText(element) {
    return (element?.textContent || "").replace(/\s+/g, " ").trim();
  }

  function usernameFromPath(pathname) {
    return (pathname || "").split("/").filter(Boolean)[0] || "";
  }

  function detectChat() {
    if (!location.pathname.startsWith("/direct/t/")) return null;
    const main = document.querySelector("main");
    if (!main) return null;

    const profileLinks = [...main.querySelectorAll('a[aria-label^="Open the profile page of"]')];
    const headerLink = profileLinks.find((link) => link.querySelector("h2")) || profileLinks[0];
    const chatUsername = usernameFromPath(headerLink?.getAttribute("href"));
    const chatName = normalizedText(headerLink?.querySelector("h2")) || chatUsername;

    const selfProfileLink = [...document.querySelectorAll('a[href][aria-label*="profile picture"]')]
      .find((link) => !link.getAttribute("aria-label")?.startsWith("Open the profile page of"));
    const threadOwner = main.querySelector('nav[aria-label="Thread list"] button h2');
    const selfUsername = usernameFromPath(selfProfileLink?.getAttribute("href")) || normalizedText(threadOwner);

    if (!chatUsername && !chatName) return null;
    return { name: chatName, username: chatUsername, selfUsername };
  }

  function ensureSameConversation() {
    if (!state.conversationPath || location.pathname !== state.conversationPath) {
      throw new Error("The open conversation changed, so the extension stopped.");
    }
  }

  async function waitFor(getValue, timeoutMs = 2000, intervalMs = 80, ignoreStop = false) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (state.stopRequested && !ignoreStop) return null;
      const value = getValue();
      if (value) return value;
      await sleep(intervalMs);
    }
    return null;
  }

  function runtimeRequest(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        const runtimeError = chrome.runtime.lastError;
        if (runtimeError) {
          reject(new Error(runtimeError.message));
          return;
        }
        if (!response?.ok) {
          reject(new Error(response?.error || "Chrome pointer control failed."));
          return;
        }
        resolve(response);
      });
    });
  }

  function messageGroups(scope) {
    const scopeRect = scope.getBoundingClientRect();
    return [...scope.querySelectorAll('[role="group"]')].filter((group) => {
      const rect = group.getBoundingClientRect();
      return rect.width > scopeRect.width * 0.7 && rect.height > 0;
    });
  }

  function isOutgoingGroup(group) {
    const groupRect = group.getBoundingClientRect();
    if (!groupRect.width) return false;

    const exactSenderControl = state.selfUsername
      ? [...group.querySelectorAll('[aria-label^="See more options for message from"]')]
        .find((element) => (element.getAttribute("aria-label") || "").endsWith(`from ${state.selfUsername}`))
      : null;
    if (exactSenderControl) return true;

    // Instagram's current layout places outgoing messages in a full-width
    // flex row aligned to the right. Incoming rows use flex-start.
    return [...group.querySelectorAll("div")].some((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return style.display === "flex" &&
        style.justifyContent === "flex-end" &&
        rect.width > groupRect.width * 0.75;
    });
  }

  function findChatScroller() {
    const main = document.querySelector("main");
    if (!main) return null;

    const visibleGroup = [...main.querySelectorAll('[role="group"]')]
      .find((group) => group.getBoundingClientRect().width > 500);
    let ancestor = visibleGroup?.parentElement;
    while (ancestor && ancestor !== main) {
      const style = getComputedStyle(ancestor);
      if (/(auto|scroll)/.test(style.overflowY) && ancestor.scrollHeight > ancestor.clientHeight + 40) {
        return ancestor;
      }
      ancestor = ancestor.parentElement;
    }

    return [...main.querySelectorAll("div")]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return /(auto|scroll)/.test(style.overflowY) &&
          element.scrollHeight > element.clientHeight + 80 &&
          rect.width > 500 && rect.height > 300;
      })
      .sort((a, b) => b.clientWidth - a.clientWidth)[0] || null;
  }

  function detectReverseScroll(scroller) {
    if (getComputedStyle(scroller).flexDirection === "column-reverse") return true;
    const original = scroller.scrollTop;
    scroller.scrollTop = 1;
    const positive = scroller.scrollTop;
    scroller.scrollTop = -1;
    const negative = scroller.scrollTop;
    scroller.scrollTop = original;
    return positive === 0 && negative < 0;
  }

  function scrollLimits(scroller, reverse) {
    const maxDistance = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    return reverse
      ? { top: -maxDistance, bottom: 0, distance: maxDistance }
      : { top: 0, bottom: maxDistance, distance: maxDistance };
  }

  function setScrollTop(scroller, value) {
    scroller.scrollTop = value;
  }

  async function waitForScrollRender(scroller, previousTop, timeoutMs = 1600) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (state.stopRequested) return;
      if (Math.abs(scroller.scrollTop - previousTop) > 2 && messageGroups(scroller).length) break;
      await sleep(60);
    }
    await sleep(180);
  }

  function countGroupsInBand(scroller, bandStart, bandEnd) {
    const scrollerRect = scroller.getBoundingClientRect();
    const top = Math.max(scrollerRect.top, bandStart);
    const bottom = Math.min(scrollerRect.bottom, bandEnd);
    return messageGroups(scroller).filter((group) => {
      const rect = group.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      return center > top && center <= bottom && isOutgoingGroup(group);
    }).length;
  }

  function upwardProgress(scroller, reverse) {
    const limits = scrollLimits(scroller, reverse);
    if (!limits.distance) return 100;
    const distanceFromBottom = reverse
      ? Math.abs(scroller.scrollTop)
      : limits.bottom - scroller.scrollTop;
    return Math.max(0, Math.min(99, Math.round((distanceFromBottom / limits.distance) * 100)));
  }

  async function moveUpOnePage(scroller, reverse) {
    const limits = scrollLimits(scroller, reverse);
    const current = scroller.scrollTop;
    const step = Math.max(220, scroller.clientHeight * 0.62);
    const target = reverse
      ? Math.max(limits.top, current - step)
      : Math.max(0, current - step);

    scroller.scrollBy({ top: target - current, left: 0, behavior: "instant" });
    await waitForScrollRender(scroller, current, 900);
    let newTop = scroller.scrollTop;

    // Instagram occasionally ignores scrollBy while recycling virtual rows.
    // Direct assignment is a safe fallback and still fires a native scroll event.
    if (Math.abs(newTop - current) < 2 && Math.abs(current - limits.top) > 8) {
      setScrollTop(scroller, target);
      await waitForScrollRender(scroller, current, 900);
      newTop = scroller.scrollTop;
    }

    if (Math.abs(newTop - current) < 2 && Math.abs(current - limits.top) > 8) {
      throw new Error("Instagram blocked automatic scrolling. Click once inside the chat, then scan again.");
    }

    return { previousTop: current, newTop };
  }

  async function scanOutgoingMessages(scroller, reverse) {
    state.phase = "scanning";
    state.message = "Scanning visible messages…";
    state.progressPercent = 0;
    state.total = 0;

    let limits = scrollLimits(scroller, reverse);
    setScrollTop(scroller, limits.bottom);
    await sleep(300);

    const scrollerRect = scroller.getBoundingClientRect();
    state.total += countGroupsInBand(scroller, scrollerRect.top - 1, scrollerRect.bottom);
    state.message = `${state.total} outgoing message${state.total === 1 ? "" : "s"} found…`;

    let stableAtTop = 0;
    let previousHeight = scroller.scrollHeight;
    const deadline = Date.now() + 5 * 60 * 1000;

    for (let pass = 0; pass < 2000 && !state.stopRequested; pass += 1) {
      ensureSameConversation();
      limits = scrollLimits(scroller, reverse);
      const current = scroller.scrollTop;
      const atTop = reverse ? current <= limits.top + 8 : current <= 8;

      if (Date.now() > deadline) {
        throw new Error("The scan reached its five-minute safety limit. Try again after Instagram finishes loading.");
      }

      if (atTop) {
        state.message = "At the oldest loaded message; checking for more…";
        await sleep(850);

        const newHeight = scroller.scrollHeight;
        const newLimits = scrollLimits(scroller, reverse);
        const heightChanged = Math.abs(newHeight - previousHeight) > 8;
        if (heightChanged || Math.abs(scroller.scrollTop - newLimits.top) > 8) {
          stableAtTop = 0;
          previousHeight = newHeight;
          state.message = "Older messages loaded; continuing upward…";
          continue;
        }

        // Instagram keeps a progressbar node mounted even when no history is
        // loading, so scroll-height stability is the reliable completion signal.
        stableAtTop += 1;
        if (stableAtTop >= 3) break;
        continue;
      }

      stableAtTop = 0;
      const movement = await moveUpOnePage(scroller, reverse);
      const actualDelta = Math.max(0, movement.previousTop - movement.newTop);
      const currentRect = scroller.getBoundingClientRect();
      state.total += countGroupsInBand(scroller, currentRect.top, currentRect.top + actualDelta);
      state.progressPercent = upwardProgress(scroller, reverse);
      state.message = `${state.total} outgoing message${state.total === 1 ? "" : "s"} found…`;
    }

    if (!state.stopRequested && stableAtTop < 3) {
      throw new Error("The scan stopped before Instagram’s oldest loaded message was confirmed.");
    }

    state.progressPercent = 100;
    setScrollTop(scroller, scrollLimits(scroller, reverse).bottom);
    await sleep(250);
  }

  async function scanConversation() {
    if (state.running) return publicState();
    const chat = detectChat();
    if (!chat) throw new Error("Open a specific Instagram conversation first.");

    state.running = true;
    state.stopRequested = false;
    state.phase = "scanning";
    state.message = "Preparing the open conversation…";
    state.conversationPath = location.pathname;
    state.chatName = chat.name;
    state.chatUsername = chat.username;
    state.selfUsername = chat.selfUsername;
    state.total = 0;
    state.removed = 0;
    state.progressPercent = 0;
    state.startedAt = new Date().toISOString();

    try {
      const scroller = await waitFor(findChatScroller, 6000, 200);
      if (!scroller) throw new Error("Couldn’t find Instagram’s message list. Reload the chat and try again.");
      const reverse = detectReverseScroll(scroller);
      await scanOutgoingMessages(scroller, reverse);

      if (state.stopRequested) {
        state.phase = "stopped";
        state.message = "Scan stopped. No messages were unsent.";
      } else {
        state.phase = "ready";
        state.message = state.total
          ? `${state.total} message${state.total === 1 ? "" : "s"} can be unsent.`
          : "No outgoing messages were found in this conversation.";
      }
    } catch (error) {
      state.phase = "error";
      state.message = error?.message || "The conversation could not be scanned.";
    } finally {
      state.running = false;
    }

    return publicState();
  }

  function triggerMessageHover(group) {
    const target = group.querySelector('[role="presentation"], [role="none"], img') || group;
    for (const type of ["pointerover", "pointerenter", "mouseover", "mouseenter", "mousemove"]) {
      const EventType = type.startsWith("pointer") && window.PointerEvent ? PointerEvent : MouseEvent;
      target.dispatchEvent(new EventType(type, {
        bubbles: type !== "pointerenter" && type !== "mouseenter",
        cancelable: true,
        view: window
      }));
    }
    group.focus({ preventScroll: true });
  }

  function trustedHoverPoint(group) {
    const groupRect = group.getBoundingClientRect();
    const candidates = [...group.querySelectorAll('[role="presentation"], [role="none"], img')]
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) =>
        rect.width > 18 && rect.height > 14 &&
        rect.left > groupRect.left + groupRect.width * 0.5 &&
        rect.top < window.innerHeight && rect.bottom > 0
      )
      .sort((a, b) => b.rect.bottom - a.rect.bottom || b.rect.width - a.rect.width);

    const rect = candidates[0]?.rect || groupRect;
    return {
      x: Math.max(1, Math.min(window.innerWidth - 2, rect.left + rect.width * 0.72)),
      y: Math.max(1, Math.min(window.innerHeight - 2, rect.top + rect.height * 0.5))
    };
  }

  async function trustedClick(element) {
    if (!isVisible(element)) throw new Error("Instagram’s action moved before it could be clicked.");
    const rect = element.getBoundingClientRect();
    await runtimeRequest({
      type: "INSTA_UNSEND_POINTER_CLICK",
      x: Math.max(1, Math.min(window.innerWidth - 2, rect.left + rect.width / 2)),
      y: Math.max(1, Math.min(window.innerHeight - 2, rect.top + rect.height / 2))
    });
  }

  function senderMenuButton(group) {
    const labelSelector = '[aria-label^="See more options for message from"]';
    const clickableFor = (labelElement) =>
      labelElement.closest('button, [role="button"]') ||
      labelElement.parentElement;
    const controls = [...document.querySelectorAll(labelSelector)]
      .map((labelElement) => ({
        labelElement,
        button: clickableFor(labelElement),
        label: labelElement.getAttribute("aria-label") || ""
      }))
      .filter(({ button }) => isVisible(button));

    // Instagram currently puts the accessible label on an SVG inside a
    // div[role="button"]. Search by that labelled descendant, then return its
    // clickable ancestor instead of assuming the label is on a <button>.
    const direct = controls.find(({ labelElement }) => group.contains(labelElement));
    if (direct) return direct.button;

    const groupRect = group.getBoundingClientRect();
    const aligned = controls.filter(({ button }) => {
      const rect = button.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      return center >= groupRect.top - 8 && center <= groupRect.bottom + 8;
    });

    const ownControl = state.selfUsername
      ? aligned.find(({ label }) => label.endsWith(`from ${state.selfUsername}`))
      : null;
    return (ownControl || aligned[0])?.button || null;
  }

  function actionNameMatches(element, text) {
    const expected = text.toLowerCase();
    const names = [
      element.getAttribute("aria-label"),
      element.getAttribute("title"),
      element.querySelector('[aria-label]')?.getAttribute("aria-label"),
      element.querySelector("title")?.textContent
    ].filter(Boolean);
    if (names.some((name) => name.trim().toLowerCase() === expected)) return true;

    const visibleText = normalizedText(element).toLowerCase();
    return visibleText === expected || visibleText === `${expected}${expected}`;
  }

  function findExactAction(text, root = document) {
    const candidates = root.querySelectorAll('button, [role="button"], [role="menuitem"]');
    return [...candidates].find((element) =>
      isVisible(element) && actionNameMatches(element, text)
    );
  }

  function pressEscape() {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
    document.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", code: "Escape", bubbles: true }));
  }

  async function unsendGroup(group) {
    triggerMessageHover(group);
    let menuButton = await waitFor(() => senderMenuButton(group), 280);
    if (!menuButton) {
      const point = trustedHoverPoint(group);
      await runtimeRequest({ type: "INSTA_UNSEND_POINTER_MOVE", ...point });
      menuButton = await waitFor(() => senderMenuButton(group), 1800);
    }
    if (state.stopRequested) return false;
    if (!menuButton) {
      throw new Error("Instagram did not expose the outgoing message menu after a trusted hover.");
    }

    await trustedClick(menuButton);
    const unsendAction = await waitFor(() => findExactAction("Unsend"), 1800);
    if (!unsendAction) {
      pressEscape();
      throw new Error("Instagram’s Unsend action was not found. Make sure Instagram is using English.");
    }

    const optionsDialog = unsendAction.closest('[role="dialog"]');
    await trustedClick(unsendAction);
    await sleep(180);
    const dialog = await waitFor(
      () => [...document.querySelectorAll('[role="dialog"]')].find((candidate) => {
        if (!isVisible(candidate)) return false;
        const confirm = findExactAction("Unsend", candidate);
        if (!confirm || confirm === unsendAction) return false;

        // The message options popover is itself exposed as a dialog. Only
        // treat a new/simplified dialog as confirmation, including when React
        // reuses the same outer dialog node with new contents.
        const actions = [...candidate.querySelectorAll('button, [role="button"], [role="menuitem"]')]
          .filter(isVisible);
        return candidate !== optionsDialog || actions.length <= 3;
      }),
      1200,
      80,
      true
    );

    if (state.stopRequested) {
      pressEscape();
      return false;
    }

    if (dialog) {
      const confirmButton = findExactAction("Unsend", dialog);
      if (!confirmButton) {
        pressEscape();
        throw new Error("Instagram’s confirmation dialog changed. The run was stopped safely.");
      }
      await trustedClick(confirmButton);
    }

    await sleep(state.delayMs);
    return true;
  }

  async function runUnsend(scroller, reverse) {
    state.phase = "unsending";
    state.progressPercent = state.total ? Math.round((state.removed / state.total) * 100) : 100;
    setScrollTop(scroller, scrollLimits(scroller, reverse).bottom);
    await sleep(250);

    let topPasses = 0;
    while (!state.stopRequested && state.removed < state.total) {
      ensureSameConversation();
      const rect = scroller.getBoundingClientRect();
      const outgoing = messageGroups(scroller)
        .filter((group) => {
          const groupRect = group.getBoundingClientRect();
          const center = groupRect.top + groupRect.height / 2;
          return center > rect.top && center <= rect.bottom && isOutgoingGroup(group);
        })
        .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);

      if (outgoing.length) {
        if (await unsendGroup(outgoing[0])) {
          state.removed += 1;
          state.progressPercent = Math.min(100, Math.round((state.removed / state.total) * 100));
          state.message = `${state.removed} of ${state.total} messages unsent.`;
          topPasses = 0;
          continue;
        }
      }

      const limits = scrollLimits(scroller, reverse);
      const current = scroller.scrollTop;
      const atTop = reverse ? current <= limits.top + 2 : current <= 2;
      if (atTop) {
        topPasses += 1;
        if (topPasses >= 2) break;
      } else {
        const step = Math.max(240, scroller.clientHeight * 0.62);
        const target = reverse
          ? Math.max(limits.top, current - step)
          : Math.max(0, current - step);
        setScrollTop(scroller, target);
        await waitForScrollRender(scroller, current);
      }
    }
  }

  async function startUnsend(delayMs) {
    if (state.running) return publicState();
    if (!state.total) throw new Error("No outgoing messages are available to unsend.");
    ensureSameConversation();

    const canStart = ["ready", "error", "stopped"].includes(state.phase) && state.removed < state.total;
    if (!canStart) throw new Error("Scan this conversation before starting.");

    state.running = true;
    state.stopRequested = false;
    if (state.phase === "ready") state.removed = 0;
    state.progressPercent = Math.round((state.removed / state.total) * 100);
    state.delayMs = Math.min(10000, Math.max(1000, Number(delayMs) || 2000));
    state.phase = "starting";
    state.message = "Connecting trusted pointer control…";

    try {
      await runtimeRequest({ type: "INSTA_UNSEND_POINTER_START" });
      const scroller = await waitFor(findChatScroller, 5000, 200);
      if (!scroller) throw new Error("Couldn’t find Instagram’s message list.");
      await runUnsend(scroller, detectReverseScroll(scroller));

      if (state.stopRequested) {
        state.phase = "stopped";
        state.message = `Stopped after unsending ${state.removed} of ${state.total} messages.`;
      } else if (state.removed >= state.total) {
        state.phase = "complete";
        state.progressPercent = 100;
        state.message = `All ${state.removed} messages were unsent.`;
      } else {
        state.phase = "error";
        state.message = `Unsent ${state.removed} of ${state.total}. Instagram did not expose the remaining messages.`;
      }
    } catch (error) {
      state.phase = "error";
      state.message = error?.message || "Instagram’s page changed and the run stopped.";
    } finally {
      state.running = false;
      pressEscape();
      try {
        await runtimeRequest({ type: "INSTA_UNSEND_POINTER_STOP" });
      } catch {
        // The tab or service worker may already be gone; Chrome detaches then.
      }
    }

    return publicState();
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === MESSAGE_TYPES.GET_STATUS) {
      sendResponse(publicState());
      return false;
    }

    if (message?.type === MESSAGE_TYPES.STOP) {
      state.stopRequested = true;
      state.phase = "stopping";
      state.message = state.removed
        ? "Stopping safely after the current message…"
        : "Stopping the scan…";
      pressEscape();
      sendResponse(publicState());
      return false;
    }

    if (message?.type === MESSAGE_TYPES.SCAN) {
      scanConversation().catch((error) => {
        state.running = false;
        state.phase = "error";
        state.message = error?.message || "The conversation could not be scanned.";
      });
      sendResponse(publicState());
      return false;
    }

    if (message?.type === MESSAGE_TYPES.START) {
      startUnsend(message.delayMs).catch((error) => {
        state.running = false;
        state.phase = "error";
        state.message = error?.message || "The unsend run could not start.";
      });
      sendResponse(publicState());
      return false;
    }

    return false;
  });
})();
