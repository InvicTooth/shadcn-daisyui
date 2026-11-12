import { messageHTML as text, translatedHTML } from "./locales";
import type { MessageKey } from "./locales/messages";

const label = (key: string) => text(`compositions.${key}` as MessageKey);
const field = (key: string, input: string) =>
  `<label class="field">${label(key)}${input}</label>`;
const input = (type = "text", value = "") =>
  `<input class="input full" type="${type}" value="${value}"/>`;
const select = (keys: string[]) =>
  `<select class="select full">${keys.map((key) => `<option value="${key}" data-i18n="compositions.${key}"></option>`).join("")}</select>`;
const action = (key: string, outline = false) =>
  `<button class="btn ${outline ? "btn-outline" : "btn-primary"}" type="submit">${label(key)}</button>`;
const avatars = (names: string[]) =>
  `<div class="sample-row">${names.map((name) => `<div class="avatar avatar-placeholder" aria-label="${name}"><div>${name.slice(0, 2).toUpperCase()}</div></div>`).join("")}</div>`;

const codespaces = () =>
  `<fieldset class="tabs tabs-box" aria-label="Codespaces">
    <input class="tab" type="radio" name="composition-codespaces-tab" aria-label="Codespaces" checked/>
    <div class="tab-content" data-codespaces-panel="cloud"><div class="form-stack">
      <p class="muted">${label("cloudWorkspaces")}</p>
      <div class="composition-empty"><svg class="icon" aria-hidden="true"><use href="#i-code"/></svg><h3>${label("noCodespaces")}</h3><p class="muted">${label("noCodespacesDescription")}</p>${action("createCodespace")}</div>
      <p class="tiny muted">${label("codespaceUsage")}</p>
    </div></div>
    <input class="tab" type="radio" name="composition-codespaces-tab" aria-label="Local" data-i18n-aria-label="compositions.local"/>
    <div class="tab-content" data-codespaces-panel="local"><div class="form-stack">
      <fieldset class="tabs tabs-border" aria-label="Clone protocol" data-i18n-aria-label="compositions.cloneProtocol">
      ${[
        ["HTTPS", "https://github.com/shadcn-ui/ui.git", "cloneHttps"],
        ["SSH", "git@github.com:shadcn-ui/ui.git", "cloneSsh"],
        ["GitHub CLI", "gh repo clone shadcn-ui/ui", "cloneCli"],
      ]
        .map(
          ([name, value, hint], i) =>
            `<input class="tab" type="radio" name="composition-clone-tab" aria-label="${name}" ${i === 0 ? "checked" : ""}/><div class="tab-content"><label class="field"><span class="sr-only">${name}</span><input class="input full" value="${value}" readonly/></label><p class="tiny muted mt-2">${label(hint)}</p></div>`,
        )
        .join("")}
      </fieldset>
    </div></div>
  </fieldset>`;
const entries = [
  {
    id: "book-appointment",
    title: "appointment",
    html: () =>
      `<p class="muted">Dr. Sarah Chen · ${label("cardiology")}</p><fieldset class="fieldset"><legend class="fieldset-legend">${label("available")}</legend><div class="sample-row">${["9:00 AM", "10:30 AM", "11:00 AM", "1:30 PM"].map((time, i) => `<input class="btn btn-outline" type="radio" name="composition-slot" aria-label="${time}" ${i === 0 ? "checked" : ""}/>`).join("")}</div></fieldset><div class="alert">${label("arriveEarly")}</div>${action("appointment")}`,
  },
  {
    id: "invite-team",
    title: "invite",
    html: () =>
      `${["alex@example.com", "sam@example.com"].map((email) => `<div class="composition-pair">${field("email", input("email", email))}${field("role", select(["editor", "viewer", "admin"]))}</div>`).join("")}${field("inviteLink", input("url", "https://app.co/invite/x8f2k"))}${action("sendInvites")}`,
  },
  {
    id: "shipping-address",
    title: "shipping",
    html: () =>
      `${field("street", input())}${field("apt", input())}<div class="composition-pair">${field("city", input())}${field("state", select(["california", "newYork", "texas"]))}</div><div class="composition-pair">${field("zip", input())}${field("country", select(["us", "canada", "uk"]))}</div><label class="row"><input class="checkbox" type="checkbox" checked/>${label("defaultAddress")}</label>${action("saveAddress")}`,
  },
  {
    id: "report-bug",
    title: "reportBug",
    html: () =>
      `${field("title", input())}<div class="composition-pair">${field("severity", select(["medium", "critical", "high", "low"]))}${field("component", select(["dashboard", "auth", "api", "billing"]))}</div>${field("steps", '<textarea class="textarea full" rows="3"></textarea>')}${field("attachment", '<input class="file-input full" type="file"/>')}${action("submitBug")}`,
  },
  {
    id: "feedback-form",
    title: "feedback",
    html: () =>
      `${field("topic", select(["ai", "accounts", "billing", "cdn", "cicd", "dashboard", "domains", "frameworks", "marketplace", "observability", "storage"]))}${field("feedback", '<textarea class="textarea full" rows="3"></textarea>')}${action("submit")}`,
  },
  {
    id: "github-profile",
    title: "profile",
    html: () =>
      `${field("name", input("text", "shadcn"))}${field("publicEmail", '<select class="select full"><option>m@shadcn.com</option><option>m@gmail.com</option></select>')}${field("bio", '<textarea class="textarea full" rows="3"></textarea>')}${action("saveProfile")}`,
  },
  {
    id: "contributions-activity",
    title: "activity",
    html: () =>
      `<label class="row"><input type="checkbox" class="checkbox"/>${label("privateProfile")}</label><p class="muted">${label("privateDescription")}</p>${action("saveChanges")}`,
  },
  {
    id: "environment-variables",
    title: "environment",
    html: () =>
      `${["DATABASE_URL", "NEXT_PUBLIC_API", "STRIPE_SECRET"].map((name, i) => `<label class="field"><code>${name}</code>${input(i === 1 ? "url" : "password", i === 1 ? "https://api.example.com" : "example-value")}</label>`).join("")}${action("deploy")}`,
  },
  {
    id: "contributors",
    title: "contributors",
    html: () =>
      `<span class="badge badge-secondary">312</span>${avatars(["shadcn", "vercel", "nextjs", "tailwindlabs", "typescript", "eslint", "prettier", "babel", "webpack", "rollup", "parcel", "vite", "react", "vue", "angular", "solid"])}<span class="muted">+ 810 ${label("contributors")}</span>`,
  },
  {
    id: "no-team-members",
    title: "noMembers",
    html: () =>
      `${avatars(["CN", "LR", "ER"])}<p class="muted">${label("inviteDescription")}</p>${action("invite")}`,
  },
  {
    id: "anomaly-alert",
    title: "anomaly",
    html: () =>
      `<p class="muted">${label("anomalyDescription")}</p>${action("upgrade")}`,
  },
  {
    id: "not-found",
    title: "notFound",
    html: () =>
      `<p class="muted">${label("notFoundDescription")}</p>${field("search", '<input class="input full" type="search"/>')}${action("home", true)}`,
  },
  {
    id: "file-upload",
    title: "upload",
    html: () =>
      `<div class="border border-dashed border-base-300 rounded-box p-4"><p class="muted mb-3">PNG, JPG, PDF · 10 MB</p>${field("browse", '<input class="file-input full" type="file" accept="image/png,image/jpeg,application/pdf" multiple/>')}</div>`,
  },
  {
    id: "skeleton-loading",
    title: "loading",
    html: () =>
      '<div class="row"><div class="skeleton size-10 rounded-full"></div><div class="skeleton h-4 grow"></div></div><div class="skeleton h-28 w-full"></div><div class="skeleton h-4 w-3/4"></div>',
  },
  {
    id: "shortcuts",
    title: "shortcuts",
    html: () =>
      `<ul class="list">${[
        ["search", "K"],
        ["quickActions", "J"],
        ["newFile", "N"],
        ["saveChanges", "S"],
        ["sidebar", "B"],
      ]
        .map(
          ([key, shortcut]) =>
            `<li class="list-row composition-shortcut">${label(key)}<span><kbd class="kbd kbd-sm">⌘</kbd> <kbd class="kbd kbd-sm">${shortcut}</kbd></span></li>`,
        )
        .join("")}</ul>`,
  },
  {
    id: "activate-agent-dialog",
    title: "agent",
    html: () =>
      `<ul class="list">${["reviews", "suggestions", "rootCause"].map((key) => `<li class="list-row"><span class="status status-success" aria-hidden="true"></span>${label(key)}</li>`).join("")}</ul><div class="alert">${label("trial")}</div>${action("enableAgent")}`,
  },
  {
    id: "usage-card",
    title: "usage",
    html: () =>
      `<p class="muted">${label("cycle")}</p><ul class="list">${[
        ["edge", 67, "$1.83K"],
        ["transfer", 52, "$952.51"],
        ["monitoring", 89, "$901.20"],
        ["events", 46, "$603.71"],
        ["writes", 26, "524.52K / 2M"],
        ["duration", 5, "5.11 GB Hrs / 1K"],
      ]
        .map(
          ([key, value, amount]) =>
            `<li class="list-row"><div class="radial-progress text-primary" style="--value:${value};--size:1.25rem;--thickness:3px" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100" aria-label="${value}%"></div><div>${label(String(key))}<p class="muted tiny">${amount}</p></div></li>`,
        )
        .join("")}</ul>`,
  },
  {
    id: "weekly-fitness-summary",
    title: "fitness",
    html: () =>
      `<div class="composition-week">${[84, 52, 73, 66, 91, 48, 61].map((n, i) => `<div><span data-i18n="compositions.day${i}"></span><progress class="progress progress-primary" value="${n}" max="100" aria-label="${n}%"></progress><span class="tiny muted">${n}%</span></div>`).join("")}</div>${action("details")}`,
  },
  {
    id: "observability-card",
    title: "observability",
    html: () =>
      `<div class="composition-art" aria-hidden="true"></div><p class="muted">${label("observabilityDescription")}</p><div class="row between">${action("query")}<span class="badge badge-warning">${label("warning")}</span></div>`,
  },
  {
    id: "invoice",
    title: "invoice",
    html: () =>
      `<span class="badge badge-secondary">${label("pending")}</span><div class="overflow-x-auto"><table class="table"><thead><tr><th>${label("item")}</th><th>${label("qty")}</th><th>${label("amount")}</th></tr></thead><tbody>${[
        ["license", 1, "$499"],
        ["support", 12, "$1,188"],
        ["customComponents", 3, "$750"],
      ]
        .map(
          ([key, qty, amount]) =>
            `<tr><td>${label(String(key))}</td><td>${qty}</td><td>${amount}</td></tr>`,
        )
        .join(
          "",
        )}</tbody><tfoot><tr><td colspan="2">${label("total")}</td><td>$2,437</td></tr></tfoot></table></div>${action("pay")}`,
  },
  {
    id: "codespaces-card",
    title: "codespaces",
    html: codespaces,
  },
  {
    id: "ui-elements",
    title: "uiElements",
    html: () =>
      `<div class="sample-row"><span class="badge badge-primary">${label("active")}</span><span class="badge badge-outline">${label("pending")}</span></div>${field("email", input("email"))}<label class="row"><input class="checkbox" type="checkbox" checked/>${label("notifications")}</label><label class="row"><input class="toggle" type="checkbox" checked/>${label("autoUpdates")}</label>${field("volume", '<input class="range" type="range" value="65"/>')}<details class="collapse collapse-arrow"><summary class="collapse-title">${label("details")}</summary><div class="collapse-content">${label("uiElements")}</div></details>`,
  },
  {
    id: "style-overview",
    title: "styleOverview",
    html: () =>
      `<div class="sample-row">${action("primary")}${action("outline", true)}<button class="btn btn-ghost" type="button">${label("ghost")}</button><button class="btn btn-error" type="button">${label("destructive")}</button></div><div class="sample-row"><span class="badge badge-primary">${label("active")}</span><span class="badge badge-outline">${label("pending")}</span></div>`,
  },
] as const;

export function initCompositions(root: HTMLElement) {
  root.className = "composition-grid";
  root.innerHTML = translatedHTML(
    entries
      .map(
        (entry) =>
          `<article class="card" data-composition="${entry.id}"><div class="card-header"><h2 class="card-title">${label(entry.title)}</h2></div><form class="card-body form-stack" data-preview-form>${entry.html()}</form></article>`,
      )
      .join(""),
  );
}
