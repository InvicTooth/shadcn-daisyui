import type { Demo } from "./demos";
import { messageHTML as text } from "./locales";
import type { MessageKey } from "./locales/messages";

const tile = (color: string, key: MessageKey) =>
  `<div class="bg-${color} text-${color}-content grid min-h-24 place-items-center rounded-box p-4">${text(key)}</div>`;

// These are daisyUI compositions. Their native behavior belongs to daisyUI/HTML.
export const additionalDemos: Demo[] = [
  {
    id: "card",
    components: ["card"],
    html: `<article class="card"><div class="card-body"><h3 class="card-title">${text("demo.workspace")}</h3><p class="text-muted-foreground">${text("guide.sampleSettings")}</p><div class="card-actions justify-end"><button class="btn btn-primary btn-sm" type="button">${text("action.save")}</button></div></div></article>`,
  },
  {
    id: "chat",
    components: ["chat"],
    html: `<div class="chat chat-start"><div class="chat-header">Alex</div><div class="chat-bubble">${text("gallery.chatQuestion")}</div></div><div class="chat chat-end"><div class="chat-header">Jamie</div><div class="chat-bubble chat-bubble-primary">${text("gallery.chatAnswer")}</div></div>`,
  },
  {
    id: "aura",
    compact: true,
    components: ["aura"],
    html: `<div class="aura text-primary"><button type="button" class="btn btn-primary">${text("action.save")}</button></div>`,
  },
  {
    id: "countdown",
    compact: true,
    components: ["countdown"],
    html: `<span class="countdown text-3xl tabular-nums" style="--digits:2" aria-label="24:08:16"><span style="--value:24" aria-hidden="true">24</span>:<span style="--value:8" aria-hidden="true">08</span>:<span style="--value:16" aria-hidden="true">16</span></span>`,
  },
  {
    id: "diff",
    components: ["diff"],
    html: `<figure class="diff aspect-video" tabindex="0" aria-label="Compare" data-i18n-aria-label="gallery.compare"><div class="diff-item-1" tabindex="0">${tile("primary", "gallery.before")}</div><div class="diff-item-2">${tile("secondary", "gallery.after")}</div><div class="diff-resizer"></div></figure>`,
  },
  {
    id: "divider",
    components: ["divider"],
    html: `<div>${text("gallery.before")}</div><div class="divider">${text("gallery.or")}</div><div>${text("gallery.after")}</div>`,
  },
  {
    id: "dock",
    components: ["dock"],
    html: `<nav class="dock" aria-label="Dock" data-i18n-aria-label="component.dock"><button type="button" class="dock-active" aria-current="page">${text("preview.overview")}</button><button type="button">${text("preview.activity")}</button><button type="button">${text("action.settings")}</button></nav>`,
  },
  {
    id: "fab",
    compact: true,
    components: ["fab"],
    html: `<div class="fab"><div tabindex="0" role="button" class="btn btn-primary btn-circle" aria-label="Actions" data-i18n-aria-label="gallery.actions">+</div><button type="button" class="btn btn-circle" aria-label="Save" data-i18n-aria-label="action.save">✓</button><button type="button" class="btn btn-circle" aria-label="Share" data-i18n-aria-label="action.share">↗</button></div>`,
  },
  {
    id: "filter",
    compact: true,
    components: ["filter"],
    html: `<form class="filter"><input class="btn btn-square filter-reset" type="reset" value="×" aria-label="Reset" data-i18n-aria-label="action.reset"/><input class="btn" type="radio" name="__ID__-filter" aria-label="Paid" data-i18n-aria-label="demo.paid"/><input class="btn" type="radio" name="__ID__-filter" aria-label="Pending" data-i18n-aria-label="demo.pending"/></form>`,
  },
  {
    id: "footer",
    compact: true,
    components: ["footer"],
    html: `<footer class="footer"><nav><h3 class="footer-title">${text("demo.workspace")}</h3><button class="link link-hover" type="button">${text("preview.profile")}</button><button class="link link-hover" type="button">${text("action.settings")}</button></nav></footer>`,
  },
  {
    id: "hero",
    components: ["hero"],
    html: `<section class="hero bg-base-200 rounded-box"><div class="hero-content text-center"><div><h3 class="text-lg font-medium">${text("demo.workspace")}</h3><button type="button" class="btn btn-primary mt-4">${text("action.customize")}</button></div></div></section>`,
  },
  {
    id: "hover3d",
    components: ["hover3d"],
    html: `<div class="hover-3d w-full">${tile("primary", "preview.buildPortfolio")}${"<div></div>".repeat(8)}</div>`,
  },
  {
    id: "hovergallery",
    components: ["hovergallery"],
    html: `<div class="hover-gallery rounded-box h-32">${tile("primary", "preview.overview")}${tile("secondary", "preview.activity")}${tile("accent", "action.settings")}</div>`,
  },
  {
    id: "indicator",
    compact: true,
    components: ["indicator"],
    html: `<div class="indicator m-3"><span class="indicator-item badge badge-primary">4</span><button type="button" class="btn btn-outline">${text("preview.notifications")}</button></div>`,
  },
  {
    id: "link",
    compact: true,
    components: ["link"],
    html: `<div class="flex flex-wrap items-center gap-1.5"><button type="button" class="link">${text("preview.profile")}</button><button type="button" class="link link-primary">${text("action.settings")}</button><button type="button" class="link link-hover">${text("preview.activity")}</button></div>`,
  },
  {
    id: "mask",
    compact: true,
    components: ["mask"],
    html: `<div class="flex flex-wrap items-center gap-1.5"><div class="mask mask-squircle bg-primary text-primary-content grid size-16 place-items-center">JD</div><div class="mask mask-hexagon bg-secondary text-secondary-content grid size-16 place-items-center">AK</div></div>`,
  },
  {
    id: "megamenu",
    compact: true,
    components: ["megamenu"],
    html: `<nav class="megamenu flex-wrap" aria-label="Workspace" data-i18n-aria-label="demo.workspace"><span class="megamenu-active"></span><a href="#__ID__-products">${text("preview.overview")}</a><button type="button" popovertarget="__ID__-products">${text("demo.workspace")}</button><div id="__ID__-products" popover><ul class="menu"><li><button type="button">${text("preview.overview")}</button></li><li><button type="button">${text("preview.profile")}</button></li></ul></div><button type="button">${text("action.settings")}</button><button type="button" popovertarget="__ID__-activity">${text("preview.activity")}</button><div id="__ID__-activity" popover><ul class="menu"><li><button type="button">${text("preview.transactions")}</button></li></ul></div></nav>`,
  },
  {
    id: "mockup",
    components: ["mockup"],
    html: `<div class="mockup-code"><pre data-prefix="$"><code>bun run build</code></pre></div><div class="mockup-browser border border-base-300"><div class="mockup-browser-toolbar"><div class="input">example.com</div></div><div class="bg-base-200 p-6">${text("demo.workspace")}</div></div><div class="mockup-window bg-base-200 border border-base-300"><div class="bg-base-100 p-6">${text("preview.overview")}</div></div><div class="mockup-phone"><div class="mockup-phone-camera"></div><div class="mockup-phone-display bg-base-100 p-6">${text("preview.notifications")}</div></div>`,
  },
  {
    id: "radialprogress",
    compact: true,
    components: ["radialprogress"],
    html: `<div class="radial-progress text-primary" style="--value:72" role="progressbar" aria-label="Progress" data-i18n-aria-label="preview.progress" aria-valuenow="72" aria-valuemin="0" aria-valuemax="100">72%</div>`,
  },
  {
    id: "rating",
    compact: true,
    components: ["rating"],
    html: `<div class="rating rating-sm">${[1, 2, 3, 4, 5].map((n) => `<input type="radio" name="__ID__-rating" class="mask mask-star-2 bg-primary" aria-label="${n} / 5" ${n === 4 ? "checked" : ""}/>`).join("")}</div>`,
  },
  {
    id: "stack",
    components: ["stack"],
    html: `<div class="stack w-48 max-w-full">${["primary", "secondary", "accent"].map((color) => `<div class="bg-${color} text-${color}-content border-base-300 grid h-28 place-items-center rounded-box border">${text("demo.workspace")}</div>`).join("")}</div>`,
  },
  {
    id: "stat",
    components: ["stat"],
    html: `<div class="stats"><div class="stat"><div class="stat-title">${text("preview.claimableBalance")}</div><div class="stat-value text-primary">$2,500</div><div class="stat-desc">${text("preview.upcoming")}</div></div></div>`,
  },
  {
    id: "status",
    compact: true,
    components: ["status"],
    html: `<div class="flex flex-wrap items-center gap-1.5"><span class="status status-primary" aria-label="Primary" data-i18n-aria-label="preview.primary"></span><span class="status status-success" aria-label="Paid" data-i18n-aria-label="demo.paid"></span><span class="status status-warning" aria-label="Pending" data-i18n-aria-label="demo.pending"></span><span class="status status-error" aria-label="Invalid state" data-i18n-aria-label="preview.invalidState"></span></div>`,
  },
  {
    id: "steps",
    components: ["steps"],
    html: `<ul class="steps steps-vertical"><li class="step step-primary">${text("action.customize")}</li><li class="step step-primary">${text("action.getCode")}</li><li class="step">${text("action.save")}</li></ul>`,
  },
  {
    id: "swap",
    compact: true,
    components: ["swap"],
    html: `<label class="swap"><input type="checkbox" aria-label="Toggle light / dark" data-i18n-aria-label="nav.toggleMode"/><span class="swap-on">${text("a11y.darkTitle")}</span><span class="swap-off">${text("a11y.lightTitle")}</span></label>`,
  },
  {
    id: "textrotate",
    compact: true,
    components: ["textrotate"],
    html: `<div class="text-rotate"><div><span>${text("preview.overview")}</span><span>${text("preview.activity")}</span><span>${text("action.settings")}</span></div></div>`,
  },
  {
    id: "timeline",
    components: ["timeline"],
    html: `<ul class="timeline timeline-vertical"><li><div class="timeline-start">09:00</div><div class="timeline-middle"><span class="status status-primary"></span></div><div class="timeline-end timeline-box">${text("action.customize")}</div><hr/></li><li><hr/><div class="timeline-start">10:00</div><div class="timeline-middle"><span class="status status-primary"></span></div><div class="timeline-end timeline-box">${text("action.getCode")}</div></li></ul>`,
  },
  {
    id: "validator",
    components: ["validator"],
    html: `<label class="fieldset"><span class="fieldset-legend">${text("preview.emailAddress")}</span><input class="input validator" type="email" required placeholder="you@example.com" aria-describedby="__ID__-hint"/><span class="validator-hint" id="__ID__-hint">${text("gallery.emailHint")}</span></label>`,
  },
  {
    id: "theme-controller",
    compact: true,
    components: ["theme-controller"],
    html: `<label class="flex items-center gap-2"><input class="toggle theme-controller" type="checkbox" value="dark"/><span>${text("a11y.darkTitle")}</span></label>`,
  },
];
