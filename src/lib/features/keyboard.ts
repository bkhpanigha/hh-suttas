import { changeSetting, toggleQuietMode } from "./settings";

function toggleShortcutsDialog() {
  const dialog = document.getElementById("shortcuts-dialog");
  if (!(dialog instanceof HTMLDialogElement)) return;

  if (dialog.open) dialog.close();
  else dialog.showModal();
}

function toggleFullscreen() {
  const transition = document.fullscreenElement
    ? document.exitFullscreen?.()
    : document.documentElement.requestFullscreen?.();
  void transition?.catch(() => {
    // The browser can reject a fullscreen request and leave the current view in place.
    return;
  });
}

export function handleShortcut(event: KeyboardEvent) {
  const hasModifier = event.altKey || event.ctrlKey || event.metaKey;
  const target = event.target;
  const isEditing =
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"));

  if (hasModifier || isEditing) return;

  switch (event.key.toLowerCase()) {
    case "d":
      changeSetting("theme");
      return;
    case "p":
      changeSetting("pali");
      return;
    case "s":
      changeSetting("sideBySide");
      return;
    case "q":
      if (!event.repeat) toggleQuietMode();
      return;
    case "k":
      toggleShortcutsDialog();
      return;
    case "f":
      toggleFullscreen();
      return;
  }
}
