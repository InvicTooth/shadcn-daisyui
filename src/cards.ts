import { demoHTML, demos } from "./demos";
import { messageHTML as text, translatedHTML } from "./locales";
import type { MessageKey } from "./locales/messages";

const sample = (id: string, owner: string) => {
  const demo = demos.find((d) => d.id === id);
  if (!demo) throw new Error(`Missing card example: ${id}`);
  return demoHTML(demo, `card-${owner}`);
};
const button = (key: MessageKey) =>
  `<button class="btn btn-primary" type="button">${text(key)}</button>`;
const field = (key: MessageKey, input: string) =>
  `<label class="fieldset"><span class="fieldset-legend">${text(key)}</span>${input}</label>`;
const cards: { id: string; title: MessageKey; html: () => string }[] = [
  {
    id: "card-overview",
    title: "cards.cardOverview",
    html: () =>
      `<div class="bg-primary text-primary-content rounded-box p-5"><p>Jamie Davis</p><p class="my-5 text-xl tracking-widest">••••  ••••  ••••  4829</p><div class="row between"><span>VISA</span><span>12/28</span></div></div><label class="row between">${text("cards.freezeCard")}<input type="checkbox" class="toggle"/></label>`,
  },
  {
    id: "cover-art",
    title: "demo.coverArt",
    html: () =>
      field(
        "demo.coverArt",
        '<input class="file-input" type="file" accept="image/png,image/jpeg"/>',
      ),
  },
  {
    id: "empty-connect-bank",
    title: "cards.connectBank",
    html: () =>
      `<p class="text-muted-foreground">${text("cards.connectBankText")}</p>${button("cards.connectBank")}`,
  },
  {
    id: "empty-explore-catalog",
    title: "cards.exploreCatalog",
    html: () =>
      `<p class="text-muted-foreground">${text("cards.exploreText")}</p>${button("cards.exploreCatalog")}`,
  },
  { id: "faq", title: "cards.faq", html: () => sample("accordion", "faq") },
  {
    id: "front-door",
    title: "cards.frontDoor",
    html: () =>
      `<label class="row between">${text("cards.lockDoor")}<input class="toggle toggle-primary" type="checkbox" checked/></label><div class="row between"><span>${text("cards.battery")}</span><span>86%</span></div><progress class="progress progress-primary" value="86" max="100" aria-label="86%"></progress>`,
  },
  {
    id: "kitchen-island",
    title: "cards.kitchenIsland",
    html: () =>
      `<label class="row between">${text("cards.lights")}<input class="toggle toggle-primary" type="checkbox" checked/></label>${field("demo.brightness", '<input type="range" class="range range-primary" value="65"/>')}<div class="join" role="group" aria-label="Scene" data-i18n-aria-label="demo.scene">${["demo.cooking", "demo.dining", "demo.focus"].map((key, i) => `<input class="btn btn-outline join-item" type="radio" name="card-kitchen-scene" aria-label="${key}" data-i18n-aria-label="${key}" ${i === 0 ? "checked" : ""}/>`).join("")}</div>`,
  },
  {
    id: "loading-card",
    title: "demo.loading",
    html: () =>
      `<div class="row"><div class="skeleton size-10 rounded-full"></div><div class="skeleton h-4 grow"></div></div><div class="skeleton h-24 w-full"></div>`,
  },
  {
    id: "new-milestone",
    title: "cards.newMilestone",
    html: () =>
      `<div class="radial-progress text-primary mx-auto" style="--value:100" role="progressbar" aria-valuenow="100" aria-valuemin="0" aria-valuemax="100" aria-label="100%">✓</div><p class="text-center">${text("cards.milestoneText")}</p>${button("action.share")}`,
  },
  {
    id: "payments",
    title: "cards.payments",
    html: () => sample("table", "payments"),
  },
  {
    id: "power-usage",
    title: "cards.powerUsage",
    html: () =>
      `<div class="stats"><div class="stat"><div class="stat-title">${text("cards.today")}</div><div class="stat-value">12.8 <small>kWh</small></div><div class="stat-desc">−8.2%</div></div></div><progress class="progress progress-primary" max="100" value="62" aria-label="62%"></progress>`,
  },
  {
    id: "receiving-method",
    title: "demo.receivingMethod",
    html: () =>
      `<fieldset class="fieldset"><label class="row"><input class="radio radio-primary" name="card-receiving" type="radio" checked/>${text("demo.bankTransfer")}</label><label class="row"><input class="radio radio-primary" name="card-receiving" type="radio"/>PayPal</label></fieldset>${button("action.save")}`,
  },
  {
    id: "release-catalog",
    title: "cards.releaseCatalog",
    html: () =>
      `<ul class="list"><li class="list-row"><div class="avatar avatar-placeholder"><div>01</div></div><div><strong>Midnight Signals</strong><p class="text-muted-foreground">12 ${text("cards.tracks")}</p></div><span class="badge badge-secondary">${text("demo.paid")}</span></li><li class="list-row"><div class="avatar avatar-placeholder"><div>02</div></div><div><strong>After Hours</strong><p class="text-muted-foreground">8 ${text("cards.tracks")}</p></div><span class="badge badge-outline">${text("demo.pending")}</span></li></ul>`,
  },
  {
    id: "roller-shades",
    title: "cards.rollerShades",
    html: () =>
      field(
        "cards.position",
        '<input class="range range-primary" type="range" min="0" max="100" value="40"/>',
      ),
  },
  {
    id: "sidebar-nav",
    title: "preview.navigation",
    html: () => sample("navigation", "sidebar"),
  },
  {
    id: "social-links",
    title: "cards.socialLinks",
    html: () =>
      `<div class="sample-row">${["GitHub", "Instagram", "Spotify"].map((name) => `<button class="btn btn-outline" type="button">${name}</button>`).join("")}</div>`,
  },
  {
    id: "syncing-state",
    title: "cards.syncing",
    html: () =>
      `<div class="row"><span class="loading loading-spinner loading-sm" aria-hidden="true"></span><span role="status">${text("cards.syncingText")}</span></div>`,
  },
  {
    id: "transfer-funds",
    title: "cards.transferFunds",
    html: () =>
      `<form class="form-stack" data-preview-form>${field("cards.fromAccount", `<select class="select"><option value="checking">${text("cards.checking")}</option><option value="savings">${text("preview.savingsTargets")}</option></select>`)}${field("demo.amount", '<input class="input" type="number" min="1" value="250" required/>')}<button type="submit" class="btn btn-primary">${text("cards.reviewTransfer")}</button></form>`,
  },
  {
    id: "upcoming-payments",
    title: "cards.upcomingPayments",
    html: () =>
      `<div class="row between"><span>${text("cards.rent")}</span><strong>$1,200</strong></div>${field("demo.paymentDate", '<input class="input" type="date" value="2026-12-01"/>')}<label class="row between">${text("preview.autoSavePlan")}<input type="checkbox" class="toggle toggle-primary" checked/></label>`,
  },
];

export function initCards(root: HTMLElement) {
  const columns = root.querySelectorAll<HTMLElement>(".preview-column");
  for (const [i, card] of cards.entries())
    columns[i % columns.length].insertAdjacentHTML(
      "beforeend",
      translatedHTML(
        `<article class="card" data-preview-card="${card.id}"><div class="card-header"><h2 class="card-title">${text(card.title)}</h2></div><div class="card-body form-stack">${card.html()}</div></article>`,
      ),
    );
}
