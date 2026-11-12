// biome-ignore-all lint/style/noNonNullAssertion: These selectors reference markup constructed by this app.
import "./style.css";
import { devDependencies } from "../package.json";
import { initCards } from "./cards";
import { initCompositions } from "./compositions";
import { demoCard, demoHTML, demos, initDemos } from "./demos";
import {
  build,
  config,
  DATA,
  parseImport,
  pick,
  radius,
  STYLE_NAMES,
  sourceTokens,
  type ThemeConfig,
  TITLES,
  themeName,
} from "./engine";
import { guideHTML } from "./guide";
import { i18n, isLocale, t, translateDOM } from "./locales";
import {
  describeError,
  type Message,
  type MessageKey,
  type TextMessage,
} from "./locales/messages";
import { decodePreset, encodePreset } from "./presets";

const SAFE_NAME = /^[a-z][a-z0-9-]{0,47}$/;
const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element: ${id}`);
  return element as T;
};
let state: ThemeConfig;
try {
  state = config(JSON.parse(localStorage.getItem("daisy-create-v1") || "{}"));
} catch {
  state = config();
}
let codeFormat = "plugin";
let activeCSS = "";
const undoStack: ThemeConfig[] = [];
const redoStack: ThemeConfig[] = [];
let appliedState = structuredClone(state);
let startupError: Message | null = null;
let importError: Message | null = null;
let presetError: Message | null = null;
let toastMessage: TextMessage | null = null;
try {
  const preset = new URLSearchParams(location.hash.slice(1)).get("preset");
  if (preset) state = decodePreset(preset);
} catch {
  startupError = { key: "error.sharedPreset" };
}
let toastTimer: ReturnType<typeof setTimeout>;
function toast(message: TextMessage) {
  toastMessage = message;
  $("toast").textContent = t(message);
  $("toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $("toast").classList.remove("visible");
    toastMessage = null;
    $("toast").textContent = "";
  }, 2600);
}
function persist() {
  try {
    localStorage.setItem("daisy-create-v1", JSON.stringify(state));
  } catch {}
  if (new URLSearchParams(location.hash.slice(1)).has("preset")) {
    const url = new URL(location.href);
    url.hash = new URLSearchParams({ preset: encodePreset(state) }).toString();
    history.replaceState(null, "", url);
  }
}
function option(value: string, label: string) {
  const e = document.createElement("option");
  e.value = value;
  e.textContent = label;
  return e;
}
function colorTitle(color: string) {
  return t(`color.${color}` as MessageKey);
}
function populate() {
  const selectedComponent = $("component-select-export").value;
  $("component-select-export").replaceChildren(
    ...demos.map((d) => option(d.id, t(`component.${d.id}` as MessageKey))),
  );
  $("style-select").replaceChildren(
    ...STYLE_NAMES.map((s) => option(s, TITLES[s])),
  );
  $("base-select").replaceChildren(
    ...DATA.baseColorNames.map((s) => option(s, colorTitle(s))),
  );
  $<HTMLSelectElement>("theme-select").replaceChildren(
    option(
      "base",
      t({
        key: "control.baseOption",
        values: { color: colorTitle(state.baseColor) },
      }),
    ),
    ...DATA.accentNames.map((s) => option(s, colorTitle(s))),
  );
  $<HTMLSelectElement>("radius-select").replaceChildren(
    ...DATA.radiusOptions.map((r) =>
      option(r.name, t(`radius.${r.name}` as MessageKey)),
    ),
  );
  if (selectedComponent) $("component-select-export").value = selectedComponent;
}
const binding = {
  "style-select": "style",
  "base-select": "baseColor",
  "theme-select": "theme",
  "radius-select": "radius",
  "menu-select": "menuColor",
  "accent-select": "menuAccent",
} as const;
function syncControls() {
  document
    .querySelectorAll<HTMLInputElement>("#preview-frame .theme-controller")
    .forEach((control) => {
      control.checked = state.mode === "dark";
      control.value = `${themeName(state)}-dark`;
    });
  $("rtl-option").checked = state.rtl;
  $("pointer-option").checked = state.pointer;
  $("undo").disabled = !undoStack.length;
  $("redo").disabled = !redoStack.length;
  document
    .querySelectorAll<HTMLButtonElement>("[data-preview]")
    .forEach(
      (b) =>
        void b.setAttribute(
          "aria-pressed",
          String(b.dataset.preview === state.preview),
        ),
    );
  for (const [id, key] of Object.entries(binding)) $(id).value = state[key];
  $<HTMLSelectElement>("theme-select").options[0].textContent = t({
    key: "control.baseOption",
    values: { color: colorTitle(state.baseColor) },
  });
  $<HTMLSelectElement>("radius-select").disabled = ["lyra", "sera"].includes(
    state.style,
  );
  $("theme-name").value = state.name;
  $("theme-name").placeholder = themeName({ ...state, name: "" });
  $("name-hint").textContent = `data-theme="${themeName(state)}"`;
  $("name-hint").style.color =
    state.name && !SAFE_NAME.test(state.name) ? "#fbbf24" : "";
  if (state.name && !SAFE_NAME.test(state.name))
    $("name-hint").textContent = t({
      key: "control.invalidName",
      values: { name: themeName(state) },
    });
  document.querySelectorAll<HTMLButtonElement>("[data-lock]").forEach((btn) => {
    const on = state.locks.includes(btn.dataset.lock ?? "");
    btn.setAttribute("aria-pressed", String(on));
    btn.innerHTML =
      '<svg class="icon"><use href="#i-' +
      (on ? "lock" : "unlock") +
      '"/></svg>';
  });
  $("mode-light").setAttribute("aria-pressed", String(state.mode === "light"));
  $("mode-dark").setAttribute("aria-pressed", String(state.mode === "dark"));
  $<HTMLElement>("import-status").hidden = !state.custom;
}
function renderTokens() {
  const t = sourceTokens(state, state.mode),
    fragment = document.createDocumentFragment();
  for (const [name, color] of Object.entries(t)) {
    if (name === "radius") continue;
    const tile = document.createElement("div");
    tile.className = "token-tile";
    const paint = document.createElement("div");
    paint.className = "token-paint";
    paint.style.background = color;
    const text = document.createElement("div");
    text.className = "token-copy";
    const label = document.createElement("strong");
    label.textContent = `--${name}`;
    const value = document.createElement("code");
    value.textContent = color;
    text.append(label, value);
    tile.append(paint, text);
    fragment.append(tile);
  }
  $("token-grid").replaceChildren(fragment);
  $("token-count").textContent = i18n.text({
    key: "studio.colorCount",
    values: { count: Object.keys(t).length - 1 },
  });
}
function setView(view: string) {
  state.view = view;
  appliedState.view = view;
  $("preview-layout").hidden = view !== "cards";
  for (const v of ["cards", "components", "tokens"]) {
    $<HTMLElement>(`panel-${v}`).hidden = v !== view;
    $(`tab-${v}`).setAttribute("aria-selected", String(v === view));
  }
  $("panel-cards").hidden = view !== "cards" || state.preview !== "01";
  $("panel-dashboard").hidden = view !== "cards" || state.preview !== "02";
  if (view === "tokens") renderTokens();
  if (view === "components") requestAnimationFrame(measure);
  persist();
}
function measure() {
  for (const size of ["xs", "sm", "md", "lg"]) {
    const el = $(`sample-${size}`),
      r = el.getBoundingClientRect();
    if (r.height)
      $(`measure-${size}`).textContent =
        (size === "md" ? "btn / md" : `btn-${size}`) +
        " · " +
        Math.round(r.height * 10) / 10 +
        "px";
  }
}
function apply(record = true) {
  state = config(state);
  if (record && JSON.stringify(state) !== JSON.stringify(appliedState)) {
    undoStack.push(appliedState);
    if (undoStack.length > 100) undoStack.shift();
    redoStack.length = 0;
  }
  appliedState = structuredClone(state);
  syncControls();
  const name = themeName(state);
  activeCSS = build(state, "plain", {
    defaultTheme: false,
    header: false,
    controllers: false,
  });
  $("live-theme").textContent = activeCSS;
  // Chart and menu showcase surfaces are not exported daisyUI theme roles.
  const previewTokens = sourceTokens(state, state.mode);
  for (const name of [...DATA.chartTokenNames, "sidebar"])
    $("preview-frame").style.setProperty(`--sc-${name}`, previewTokens[name]);
  $("preview-frame").dataset.theme =
    name + (state.mode === "dark" ? "-dark" : "");
  $("preview-frame").dir = state.rtl ? "rtl" : "ltr";
  $("panel-cards").hidden = state.view !== "cards" || state.preview !== "01";
  document.documentElement.dataset.uiMode = state.mode;
  renderSummary();
  setView(state.view);
  if ($<HTMLDialogElement>("code-dialog").open) renderCode();
  persist();
}
function renderSummary() {
  $("preset-description").textContent =
    TITLES[state.style] +
    " · " +
    (state.custom
      ? t("studio.imported")
      : colorTitle(state.theme === "base" ? state.baseColor : state.theme));
  $("preview-caption").textContent = t({
    key: "studio.caption",
    values: {
      style: TITLES[state.style],
      description: t(`style.${state.style}` as MessageKey),
      radius: radius(state),
    },
  });
}
function renderDemoTab() {
  const tab =
    document.querySelector<HTMLElement>('[data-demo-tab][aria-selected="true"]')
      ?.dataset.demoTab ?? "overview";
  const key = (
    {
      overview: "preview.tabOverview",
      activity: "preview.tabActivity",
      settings: "preview.tabSettings",
    } as const
  )[tab as "overview" | "activity" | "settings"];
  $("demo-tab-panel").textContent = t(key);
}
function filterActions() {
  const query = $("navigate-search").value.toLowerCase();
  $("navigate-actions")
    .querySelectorAll<HTMLButtonElement>("button")
    .forEach((button) => {
      button.hidden = !button.textContent!.toLowerCase().includes(query);
    });
}
function renderLocale() {
  document.documentElement.lang = i18n.locale;
  translateDOM(document);
  document
    .querySelectorAll<HTMLButtonElement>("[data-locale]")
    .forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.locale === i18n.locale),
      );
    });
  populate();
  syncControls();
  renderSummary();
  renderDemoTab();
  filterActions();
  if (state.view === "tokens") renderTokens();
  if ($<HTMLDialogElement>("code-dialog").open) renderCode();
  $("import-error").textContent = t(importError);
  $("preset-error").textContent = t(presetError);
  if (toastMessage) $("toast").textContent = t(toastMessage);
  $("threshold-value").textContent = new Intl.NumberFormat(i18n.locale, {
    style: "currency",
    currency: "USD",
  }).format(Number($("demo-threshold").value));
}
function codeOptions() {
  return {
    defaultTheme: $("export-default").checked,
    themeOnly: $("export-theme-only").checked,
  };
}
function renderCode() {
  const guide = codeFormat === "guide";
  $("component-options").hidden = codeFormat !== "components";
  $("download-css").textContent = t(
    codeFormat === "components" ? "action.saveHTML" : "action.saveCSS",
  );
  $("copy-css").textContent = t(
    codeFormat === "components" ? "action.copyHTML" : "action.copyCSS",
  );
  document
    .querySelectorAll<HTMLButtonElement>("[data-code]")
    .forEach(
      (b) =>
        void b.setAttribute(
          "aria-selected",
          String(b.dataset.code === codeFormat),
        ),
    );
  $("code-container").hidden = guide;
  $("guide-content").hidden = !guide;
  $("copy-css").disabled = guide;
  $("download-css").disabled = guide;
  if (guide) {
    $("guide-content").innerHTML = guideHTML(state);
    $("export-note").textContent = t("export.keepStyles");
    $("code-count").textContent = t("export.cssOnly");
    return;
  }
  if (codeFormat === "components") {
    $("export-code").value = demoHTML(
      demos.find((d) => d.id === $("component-select-export").value)!,
      "sample",
      true,
    );
    if ($("component-select-export").value === "theme-controller")
      $("export-code").value = $("export-code").value.replace(
        'value="dark"',
        `value="${themeName(state)}-dark"`,
      );
    $("code-count").textContent = "daisyUI HTML";
    $("export-note").textContent = t("export.snippetNote");
    return;
  }
  const css = build(state, codeFormat, codeOptions());
  $("export-code").value = css;
  $("code-count").textContent = t({
    key: "export.count",
    values: {
      size: (new TextEncoder().encode(css).length / 1024).toFixed(1),
      style: TITLES[state.style],
    },
  });
  $("export-note").textContent = t(
    codeFormat === "plugin" ? "export.pluginNote" : "export.plainNote",
  );
}
function openCode() {
  renderCode();
  $<HTMLDialogElement>("code-dialog").showModal();
}
function download(text: string, name: string, type = "text/css") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function copyCSS() {
  const text = $("export-code").value;
  try {
    if (!navigator.clipboard?.writeText)
      throw new Error("clipboard unavailable");
    await navigator.clipboard.writeText(text);
    toast("notice.copied");
  } catch {
    const el = $("export-code");
    el.focus();
    el.select();
    el.setSelectionRange(0, el.value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {}
    toast(copied ? "notice.cssCopied" : "notice.selectToCopy");
  }
}
function shuffle() {
  const unlocked = (k: string) => !state.locks.includes(k);
  if (unlocked("style")) state.style = pick(STYLE_NAMES);
  if (unlocked("baseColor")) state.baseColor = pick(DATA.baseColorNames);
  if (unlocked("theme")) state.theme = pick(["base", ...DATA.accentNames]);
  if (unlocked("radius"))
    state.radius = pick(DATA.radiusOptions.map((x) => x.name));
  if (unlocked("menuAccent")) state.menuAccent = pick(["subtle", "bold"]);
  if (unlocked("menuColor"))
    state.menuColor = pick([
      "default",
      "inverted",
      "default-translucent",
      "inverted-translucent",
    ]);
  state.custom = null;
  apply();
  toast("notice.shuffled");
}
function init() {
  document.querySelectorAll(".studio-dialog .dialog-head").forEach((head) => {
    const label = document
      .querySelector<HTMLElement>(".language-selector")
      ?.cloneNode(true) as HTMLElement;
    label.classList.add("dialog-language");
    const menu = label.querySelector<HTMLElement>("[popover]")!;
    menu.id = `${head.closest("dialog")!.id}-language-menu`;
    const trigger = label.querySelector("button")!;
    trigger.removeAttribute("id");
    trigger.setAttribute("popovertarget", menu.id);
    head.insertBefore(label, head.lastElementChild);
  });
  document.addEventListener("change", (event) => {
    if ((event.target as Element).matches("#preview-frame .theme-controller")) {
      state.mode = (event.target as HTMLInputElement).checked
        ? "dark"
        : "light";
      apply();
      return;
    }
  });
  document.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>(
      "button[data-locale]",
    );
    const locale = button?.dataset.locale;
    if (button && locale && isLocale(locale)) {
      i18n.setLocale(locale);
      button.closest<HTMLElement>("[popover]")?.hidePopover();
      renderLocale();
    }
  });
  document
    .querySelector("#panel-components .component-grid")!
    .insertAdjacentHTML(
      "beforeend",
      demos
        .filter((d) => d.id === "buttons")
        .map((d) => demoCard(d, "gallery"))
        .join("") +
        `<div class="compact-demos">${demos
          .filter((d) => d.compact)
          .map((d) => demoCard(d, "gallery"))
          .join("")}</div>` +
        `<div class="component-detail-grid">${demos
          .filter((d) => !d.compact && d.id !== "buttons")
          .map((d) => demoCard(d, "gallery"))
          .join("")}</div>`,
    );
  const dashboard = document.createElement("div");
  dashboard.id = "panel-dashboard";
  dashboard.hidden = true;
  dashboard.setAttribute("role", "tabpanel");
  dashboard.setAttribute("aria-labelledby", "tab-cards");
  initCompositions(dashboard);
  $("panel-cards").after(dashboard);
  initCards($("panel-cards"));
  initDemos($("preview-frame"));
  populate();
  const openPreset = () => {
    presetError = null;
    $("preset-error").textContent = "";
    $<HTMLDialogElement>("preset-dialog").showModal();
  };
  $("open-preset").addEventListener("click", openPreset);
  const loadPreset = () => {
    try {
      state = decodePreset($("preset-input").value);
      apply();
      $<HTMLDialogElement>("preset-dialog").close();
      toast("notice.presetApplied");
    } catch (e) {
      presetError = describeError(e);
      $("preset-error").textContent = t(presetError);
    }
  };
  $("apply-preset").addEventListener("click", loadPreset);
  $("preset-file").addEventListener("change", async () => {
    const file = $("preset-file").files?.[0];
    if (!file) return;
    if (file.size > 250000) {
      presetError = { key: "error.presetSize" };
      $("preset-error").textContent = t(presetError);
      return;
    }
    $("preset-input").value = await file.text();
    loadPreset();
    $("preset-file").value = "";
  });
  $("share-preset").addEventListener("click", async () => {
    const url = new URL(location.href);
    url.hash = new URLSearchParams({ preset: encodePreset(state) }).toString();
    try {
      await navigator.clipboard.writeText(url.href);
      toast("notice.linkCopied");
    } catch {
      $("preset-input").value = url.href;
      openPreset();
      $("preset-input").select();
      toast("notice.linkSelected");
    }
  });
  const travel = (back: boolean) => {
    const from = back ? undoStack : redoStack,
      to = back ? redoStack : undoStack;
    const previous = from.pop();
    if (!previous) return;
    to.push(structuredClone(state));
    state = previous;
    apply(false);
  };
  $("undo").addEventListener("click", () => travel(true));
  $("redo").addEventListener("click", () => travel(false));
  for (const [id, key] of [
    ["rtl-option", "rtl"],
    ["pointer-option", "pointer"],
  ] as const)
    $(id).addEventListener("change", () => {
      state[key] = $(id).checked;
      apply();
    });
  document.querySelectorAll<HTMLButtonElement>("[data-preview]").forEach(
    (b) =>
      void b.addEventListener("click", () => {
        state.preview = b.dataset.preview!;
        apply();
      }),
  );
  const openNavigation = () => {
    $("navigate-search").value = "";
    $("navigate-actions")
      .querySelectorAll<HTMLElement>("button")
      .forEach((x) => {
        x.hidden = false;
      });
    $<HTMLDialogElement>("navigate-dialog").showModal();
  };
  const actions: [MessageKey, () => void][] = [
    ["nav.cards", () => setView("cards")],
    ["nav.components", () => setView("components")],
    ["nav.tokens", () => setView("tokens")],
    ["action.openPreset", openPreset],
    ["action.getCode", openCode],
    ["action.shuffle", shuffle],
    [
      "nav.toggleMode",
      () => {
        state.mode = state.mode === "light" ? "dark" : "light";
        apply();
      },
    ],
    ["action.undo", () => travel(true)],
    ["action.redo", () => travel(false)],
    [
      "action.reset",
      () => {
        state = config();
        apply();
      },
    ],
  ];
  for (const [label, action] of actions) {
    const b = document.createElement("button");
    b.className = "command-item";
    b.type = "button";
    b.dataset.i18n = label;
    b.textContent = t(label);
    b.addEventListener("click", () => {
      $<HTMLDialogElement>("navigate-dialog").close();
      action();
    });
    $("navigate-actions").append(b);
  }
  $("navigate-search").addEventListener("input", filterActions);
  $("navigate-dialog").addEventListener("keydown", (e) => {
    const buttons = Array.from(
      $("navigate-actions").querySelectorAll<HTMLButtonElement>("button"),
    ).filter((x) => !x.hidden);
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      buttons[
        (i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length
      ]?.focus();
    }
    if (e.key === "Enter" && e.target === $("navigate-search")) {
      e.preventDefault();
      buttons[0]?.click();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    const editing = (e.target as Element)?.closest(
      "input,textarea,select,[contenteditable=true]",
    );
    const modal = document.querySelector("dialog[open]");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !modal) {
      e.preventDefault();
      openNavigation();
      return;
    }
    if (editing || modal) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      travel(!e.shiftKey);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === "o") openPreset();
    if (e.key.toLowerCase() === "d") {
      state.mode = state.mode === "light" ? "dark" : "light";
      apply();
    }
    if (e.key.toLowerCase() === "r") {
      if (e.shiftKey) {
        state = config();
        apply();
      } else shuffle();
    }
  });
  for (const [id, key] of Object.entries(binding))
    $(id).addEventListener("change", () => {
      state[key] = $(id).value;
      if (["baseColor", "theme"].includes(key)) state.custom = null;
      apply();
    });
  $("theme-name").addEventListener("input", () => {
    state.name = $("theme-name").value;
    apply();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-lock]").forEach(
    (b) =>
      void b.addEventListener("click", () => {
        const key = b.dataset.lock ?? "";
        state.locks = state.locks.includes(key)
          ? state.locks.filter((k) => k !== key)
          : [...state.locks, key];
        syncControls();
        persist();
      }),
  );
  $("mode-light").addEventListener("click", () => {
    state.mode = "light";
    apply();
  });
  $("mode-dark").addEventListener("click", () => {
    state.mode = "dark";
    apply();
  });
  $("get-code").addEventListener("click", openCode);
  $("shuffle").addEventListener("click", shuffle);
  $("reset").addEventListener("click", () => {
    state = config();
    apply();
    toast("notice.reset");
  });
  for (const id of ["import-open", "import-open-side"])
    $(id).addEventListener("click", () => {
      importError = null;
      $("import-error").textContent = "";
      $<HTMLDialogElement>("import-dialog").showModal();
    });
  $("clear-import").addEventListener("click", () => {
    state.custom = null;
    apply();
  });
  $("apply-import").addEventListener("click", () => {
    try {
      state.custom = parseImport($("import-css").value);
      state.radius = "default";
      $<HTMLDialogElement>("import-dialog").close();
      apply();
      toast("notice.imported");
    } catch (e) {
      importError = describeError(e);
      $("import-error").textContent = t(importError);
    }
  });
  document
    .querySelectorAll<HTMLButtonElement>("[data-close]")
    .forEach(
      (b) =>
        void b.addEventListener("click", () =>
          $<HTMLDialogElement>(b.dataset.close ?? "").close(),
        ),
    );
  document.querySelectorAll<HTMLDialogElement>(".studio-dialog").forEach(
    (d) =>
      void d.addEventListener("click", (e) => {
        if (e.target === d) {
          const r = d.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            d.close();
        }
      }),
  );
  document
    .querySelectorAll<HTMLButtonElement>("[data-view]")
    .forEach(
      (b) =>
        void b.addEventListener("click", () => setView(b.dataset.view ?? "")),
    );
  document.querySelectorAll<HTMLButtonElement>("[data-code]").forEach(
    (b) =>
      void b.addEventListener("click", () => {
        codeFormat = b.dataset.code ?? "";
        renderCode();
      }),
  );
  $("export-default").addEventListener("change", renderCode);
  for (const id of ["export-theme-only", "component-select-export"])
    $(id).addEventListener("change", renderCode);
  $("copy-css").addEventListener("click", copyCSS);
  $("download-css").addEventListener("click", () => {
    if (codeFormat === "components") {
      download(
        $("export-code").value,
        `${$("component-select-export").value}.html`,
        "text/html",
      );
      return;
    }
    download(
      $("export-code").value,
      themeName(state) + (codeFormat === "plain" ? ".css" : ".tailwind.css"),
    );
    toast("notice.cssSaved");
  });
  $("save-preset").addEventListener("click", () => {
    download(
      JSON.stringify({ app: "daisy-create", version: 1, ...state }, null, 2),
      `${themeName(state)}.preset.json`,
      "application/json",
    );
    toast("notice.presetSaved");
  });
  $("settings-toggle").addEventListener("click", () => {
    const on = $("config-panel").classList.toggle("mobile-open");
    $("settings-toggle").setAttribute("aria-expanded", String(on));
  });
  $("demo-threshold").addEventListener("input", () => {
    $("threshold-value").textContent = Number(
      $("demo-threshold").value,
    ).toLocaleString(i18n.locale, { style: "currency", currency: "USD" });
  });
  document
    .querySelectorAll<HTMLButtonElement>("[data-demo]")
    .forEach(
      (b) =>
        void b.addEventListener("click", () =>
          toast(b.dataset.demo as MessageKey),
        ),
    );
  document.querySelectorAll<HTMLButtonElement>("[data-preview-form]").forEach(
    (f) =>
      void f.addEventListener("submit", (e) => {
        e.preventDefault();
        toast("notice.previewForm");
      }),
  );
  document.querySelectorAll<HTMLButtonElement>("[data-demo-tab]").forEach(
    (b) =>
      void b.addEventListener("click", () => {
        document
          .querySelectorAll<HTMLButtonElement>("[data-demo-tab]")
          .forEach((t) => {
            t.classList.toggle("tab-active", t === b);
            t.setAttribute("aria-selected", String(t === b));
          });
        renderDemoTab();
      }),
  );
  document
    .querySelectorAll<HTMLButtonElement>(".menu-sample .menu button")
    .forEach(
      (b) =>
        void b.addEventListener("click", () => {
          document
            .querySelectorAll<HTMLButtonElement>(".menu-sample .menu button")
            .forEach((t) => void t.classList.remove("menu-active"));
          b.classList.add("menu-active");
        }),
    );
  document.addEventListener("keydown", (e) => {
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key === "Enter" &&
      !$<HTMLDialogElement>("import-dialog").open
    ) {
      e.preventDefault();
      if (!$<HTMLDialogElement>("code-dialog").open) openCode();
    }
  });
  window.addEventListener("resize", () => {
    if (state.view === "components") measure();
  });
  apply(false);
  renderLocale();
  if (startupError) toast(startupError);
}

$("dependency-version").textContent = `daisyUI ${devDependencies.daisyui}`;
init();
