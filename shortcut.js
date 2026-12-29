// Ctrl+F (Cmd+F on macOS) opens the find bar only when the page leaves the
// key alone. Sites with their own find, such as Google Docs, call
// preventDefault or stopPropagation, and then this does nothing.
//
// An extension command can't do this: the browser takes its key before the
// page sees it. So this listens in the page and runs after the page's own
// listeners.

(() => {
  const isMac = navigator.platform.startsWith("Mac");

  function onKeyDown(e) {
    if (e.defaultPrevented || e.isComposing) return;
    if (e.shiftKey || e.altKey || (isMac ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey)) return;
    if (e.key.toLowerCase() !== "f" && e.code !== "KeyF") return;
    try {
      chrome.runtime.sendMessage("show-find");
    } catch {
      // The extension was reloaded or removed, so this copy is orphaned.
      removeEventListener("keydown", onKeyDown);
      return;
    }
    e.preventDefault();
  }

  // The window's bubble phase is the last place the page can handle the key.
  // Re-adding the listener during the capture phase moves it to the end of
  // that list, so page listeners added later on window still run first.
  addEventListener(
    "keydown",
    () => {
      removeEventListener("keydown", onKeyDown);
      addEventListener("keydown", onKeyDown);
    },
    true,
  );
  addEventListener("keydown", onKeyDown);
})();
