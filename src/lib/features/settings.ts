export const settingDefinitions = {
  theme: { key: "theme", className: "dark", on: "dark", off: "light" },
  pali: { key: "paliToggle", className: "show-pali", on: "show", off: "hide" },
  sideBySide: { key: "sideBySide", className: "side-by-side", on: "true", off: "false" },
  left: {
    key: "isLeftSidebarHidden",
    className: "left-sidebar-is-collapsed",
    on: "true",
    off: "false",
  },
  right: {
    key: "isRightSidebarHidden",
    className: "right-sidebar-is-collapsed",
    on: "true",
    off: "false",
  },
} as const;

type Setting = keyof typeof settingDefinitions;
type Side = "left" | "right";
type ReaderSetting = "theme" | "pali" | "sideBySide";

declare global {
  interface Window {
    readerSettings: {
      restore(skip?: ReadonlySet<Setting>): void;
      syncControls(): void;
    };
  }
}

const unsavedSettings = new Set<Setting>();

export function isReaderSetting(value: string): value is ReaderSetting {
  return value === "theme" || value === "pali" || value === "sideBySide";
}

function isSettingEnabled(name: Setting) {
  return document.documentElement.classList.contains(settingDefinitions[name].className);
}

function writeSetting(name: Setting, value: boolean) {
  const { key, className, on, off } = settingDefinitions[name];
  document.documentElement.classList.toggle(className, value);

  try {
    localStorage.setItem(key, value ? on : off);
    unsavedSettings.delete(name);
  } catch {
    unsavedSettings.add(name);
  }
}

function visiblePassage() {
  const article = document.getElementById("sutta");
  if (!article) return undefined;

  const elements = article.querySelectorAll<HTMLElement>(
    ".eng-lang, .sutta-comment, .suttaNavigation",
  );

  return Array.from(elements).find((element) => {
    const rect = element.getBoundingClientRect();
    return (
      element.textContent?.trim() && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight
    );
  });
}

export function changeSetting(name: ReaderSetting, value = !isSettingEnabled(name)) {
  if (name === "sideBySide" && !isSettingEnabled("pali")) return;

  const anchor = name === "theme" ? undefined : visiblePassage();
  const previousTop = anchor?.getBoundingClientRect().top;

  writeSetting(name, value);
  window.readerSettings.syncControls();

  if (!anchor || previousTop === undefined) return;

  window.scrollBy({
    top: anchor.getBoundingClientRect().top - previousTop,
    behavior: "instant",
  });
}

export function toggleSidebar(side: Side, collapsed = !isSettingEnabled(side)) {
  writeSetting(side, collapsed);
  window.readerSettings.syncControls();
}

export function toggleQuietMode() {
  const collapse = !(isSettingEnabled("left") && isSettingEnabled("right"));
  writeSetting("left", collapse);
  writeSetting("right", collapse);
  window.readerSettings.syncControls();
}

export function resetSettings() {
  for (const { key } of Object.values(settingDefinitions)) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Keep resetting any remaining keys if a storage operation fails.
      continue;
    }
  }

  location.assign("/");
}

export function syncSettings() {
  window.readerSettings.restore(unsavedSettings);
  window.readerSettings.syncControls();
}
