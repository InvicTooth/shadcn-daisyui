import { additionalDemos } from "./additional-demos";
import { t, translateDOM, translatedHTML } from "./locales";
import type { MessageKey } from "./locales/messages";
export interface Demo {
  id: string;
  html: string;
  components: string[];
  note?: MessageKey;
  compact?: boolean;
}
export const demos: Demo[] = [
  {
    id: "buttons",
    components: ["button"],
    html: `<div class="flex flex-col gap-2"><div class="text-[10px] text-muted-foreground uppercase tracking-wide"><span data-i18n="preview.variants">Variants</span></div><div class="flex flex-wrap items-center gap-1.5"><button type="button" class="btn btn-primary" data-demo="preview.primary"><span data-i18n="preview.primary">Primary</span></button><button type="button" class="btn btn-secondary" data-demo="preview.secondary"><span data-i18n="preview.secondary">Secondary</span></button><button type="button" class="btn btn-outline" data-demo="preview.outline"><span data-i18n="preview.outline">Outline</span></button><button type="button" class="btn btn-ghost" data-demo="preview.ghost"><span data-i18n="preview.ghost">Ghost</span></button><button type="button" class="btn btn-error" data-demo="preview.destructive"><span data-i18n="preview.destructive">Destructive</span></button><button type="button" class="btn btn-link" data-demo="preview.link"><span data-i18n="preview.link">Link</span></button></div></div><div class="flex flex-col gap-2"><div class="text-[10px] text-muted-foreground uppercase tracking-wide"><span data-i18n="preview.sizes">Sizes</span></div><div class="flex flex-wrap items-center gap-1.5"><div class="flex flex-col items-center gap-1"><button type="button" class="btn btn-primary btn-xs" id="sample-xs"><span data-i18n="preview.extraSmall">Extra small</span></button><code class="text-[9px] text-muted-foreground" id="measure-xs">btn-xs</code></div><div class="flex flex-col items-center gap-1"><button type="button" class="btn btn-primary btn-sm" id="sample-sm"><span data-i18n="radius.small">Small</span></button><code class="text-[9px] text-muted-foreground" id="measure-sm">btn-sm</code></div><div class="flex flex-col items-center gap-1"><button type="button" class="btn btn-primary" id="sample-md"><span data-i18n="radius.default">Default</span></button><code class="text-[9px] text-muted-foreground" id="measure-md">btn / btn-md</code></div><div class="flex flex-col items-center gap-1"><button type="button" class="btn btn-primary btn-lg" id="sample-lg"><span data-i18n="radius.large">Large</span></button><code class="text-[9px] text-muted-foreground" id="measure-lg">btn-lg</code></div></div></div><div class="flex flex-col gap-2"><div class="text-[10px] text-muted-foreground uppercase tracking-wide"><span data-i18n="preview.statesIcons">States &amp; icons</span></div><div class="flex flex-wrap items-center gap-1.5"><button type="button" class="btn btn-primary" disabled><span data-i18n="preview.disabled">Disabled</span></button><button type="button" class="btn btn-outline"><svg aria-hidden="true" class="icon" data-icon="inline-start"><use href="#i-mail"/></svg><span data-i18n="preview.sendMessage">Send a message</span></button><button type="button" class="btn btn-primary btn-square" aria-label="추가" data-i18n-aria-label="a11y.add"><svg aria-hidden="true" class="icon"><use href="#i-plus"/></svg></button><button type="button" class="btn btn-outline btn-sm btn-square" aria-label="검색" data-i18n-aria-label="a11y.search"><svg aria-hidden="true" class="icon"><use href="#i-search"/></svg></button></div></div><div class="flex flex-wrap items-center gap-1.5"><button class="btn btn-neutral" type="button"><span data-i18n="gallery.neutral"></span></button><button class="btn btn-info" type="button"><span data-i18n="gallery.info"></span></button><button class="btn btn-success" type="button"><span data-i18n="gallery.success"></span></button><button class="btn btn-warning" type="button"><span data-i18n="gallery.warning"></span></button><button class="btn btn-info btn-soft" type="button"><span data-i18n="gallery.soft"></span></button><button class="btn btn-info btn-dash" type="button"><span data-i18n="gallery.dash"></span></button></div>`,
  },
  {
    id: "form-controls",
    components: ["input", "textarea", "select", "checkbox", "radio", "toggle"],
    html: `<div class="flex min-w-0 flex-col gap-1.5 text-xs font-medium"><label for="component-input"><span data-i18n="preview.emailAddress">Email address</span></label><input class="input" id="component-input" type="email" placeholder="you@example.com"/></div><div class="flex min-w-0 flex-col gap-1.5 text-xs font-medium"><label for="invalid-input"><span data-i18n="preview.invalidState">Invalid state</span></label><input class="input input-error" id="invalid-input" aria-invalid="true" value="not-an-email"/></div><div class="flex min-w-0 flex-col gap-1.5 text-xs font-medium"><label for="disabled-input"><span data-i18n="preview.disabledInput">Disabled input</span></label><input class="input" id="disabled-input" disabled placeholder="This field is disabled" data-i18n-placeholder="preview.disabledPlaceholder"/></div><div class="flex min-w-0 flex-col gap-1.5 text-xs font-medium"><label for="component-select"><span data-i18n="preview.role">Role</span></label><select class="select" id="component-select"><option value="Developer" data-i18n="preview.developer">Developer</option><option value="Designer" data-i18n="preview.designer">Designer</option><option value="Founder" data-i18n="preview.founder">Founder</option></select></div><div class="flex min-w-0 flex-col gap-1.5 text-xs font-medium"><label for="component-notes"><span data-i18n="preview.notes">Notes</span></label><textarea class="textarea" id="component-notes" rows="3"></textarea></div><div class="flex flex-wrap items-center gap-1.5"><label class="flex items-center gap-2 text-xs"><input type="checkbox" class="checkbox checkbox-primary" checked/><span data-i18n="preview.checkbox">Checkbox</span></label><label class="flex items-center gap-2 text-xs"><input type="radio" name="demo-radio" class="radio radio-primary" checked/><span data-i18n="preview.radio">Radio</span></label><label class="flex items-center gap-2 text-xs"><input type="checkbox" class="toggle toggle-primary" checked/><span data-i18n="preview.switch">Switch</span></label></div><div class="flex flex-wrap items-center gap-1.5"><input class="checkbox" type="checkbox" data-indeterminate aria-label="Mixed" data-i18n-aria-label="gallery.mixed"/><input class="checkbox" type="checkbox" checked disabled aria-label="Disabled" data-i18n-aria-label="preview.disabled"/><input class="toggle toggle-xs" type="checkbox" aria-label="toggle-xs"/><input class="toggle toggle-sm" type="checkbox" aria-label="toggle-sm"/><input class="toggle toggle-md" type="checkbox" aria-label="toggle-md"/><input class="toggle toggle-lg" type="checkbox" aria-label="toggle-lg"/><input class="toggle toggle-xl" type="checkbox" aria-label="toggle-xl"/></div>`,
  },
  {
    id: "menu-sample",
    components: ["menu", "tab"],
    html: `<nav class="menu-sample" aria-label="프리뷰 메뉴" data-i18n-aria-label="a11y.previewMenu"><ul class="menu"><li><button type="button" class="menu-active"><svg aria-hidden="true" class="icon"><use href="#i-chart"/></svg><span data-i18n="preview.dashboard">Dashboard</span></button></li><li><button type="button"><svg aria-hidden="true" class="icon"><use href="#i-wallet"/></svg><span data-i18n="preview.transactions">Transactions</span></button></li><li><button type="button"><svg aria-hidden="true" class="icon"><use href="#i-user"/></svg><span data-i18n="preview.profile">Profile</span></button></li><li><button type="button"><svg aria-hidden="true" class="icon"><use href="#i-bell"/></svg><span data-i18n="preview.notifications">Notifications</span><span class="badge badge-secondary">4</span></button></li></ul></nav><div class="tabs tabs-box" role="tablist" aria-label="계정 프리뷰" data-i18n-aria-label="a11y.previewAccount"><button type="button" role="tab" class="tab tab-active" aria-selected="true" data-demo-tab="overview"><span data-i18n="preview.overview">Overview</span></button><button type="button" role="tab" class="tab" aria-selected="false" data-demo-tab="activity"><span data-i18n="preview.activity">Activity</span></button><button type="button" role="tab" class="tab" aria-selected="false" data-demo-tab="settings"><span data-i18n="action.settings">Settings</span></button></div><p class="text-xs text-muted-foreground leading-relaxed" id="demo-tab-panel"><span data-i18n="preview.tabOverview">An overview of your account, balances, and recent activity.</span></p>`,
  },
  {
    id: "feedback-sample",
    components: ["badge", "progress", "alert"],
    html: `<div class="flex flex-wrap items-center gap-1.5"><span class="badge badge-primary"><span data-i18n="preview.primary">Primary</span></span><span class="badge badge-secondary"><span data-i18n="preview.secondary">Secondary</span></span><span class="badge badge-outline"><span data-i18n="preview.outline">Outline</span></span><span class="badge badge-error"><span data-i18n="preview.destructive">Destructive</span></span></div><div class="flex flex-col gap-2"><div class="text-[10px] text-muted-foreground uppercase tracking-wide"><span data-i18n="preview.progress">Progress</span></div><progress class="progress progress-primary w-full" value="65" max="100" aria-label="65%"></progress></div><div class="alert" role="status"><svg aria-hidden="true" class="icon"><use href="#i-info"/></svg><span class="text-xs"><span data-i18n="preview.savedChanges">Your changes have been saved successfully.</span></span></div><div class="alert" role="status"><span><span data-i18n="demo.changesSaved">Changes saved.</span></span><button class="btn btn-outline btn-sm" type="button"><span data-i18n="action.reset">Reset</span></button></div><div class="flex flex-col gap-2"><div class="text-[10px] text-muted-foreground uppercase tracking-wide"><span data-i18n="preview.popover">Popover</span></div><div class="dropdown"><button type="button" class="btn btn-outline" popovertarget="sample-popover"><span data-i18n="preview.openPopover">Open popover</span><svg aria-hidden="true" class="icon" data-icon="inline-end"><use href="#i-chevron"/></svg></button><div class="dropdown-content" id="sample-popover" popover style="padding:16px;max-width:280px;margin:auto"><h3 style="font-size:14px;font-weight:500;margin-bottom:6px"><span data-i18n="preview.dimensions">Dimensions</span></h3><p class="text-xs text-muted-foreground"><span data-i18n="preview.dimensionsDescription">Set the dimensions for your layout.</span></p><div class="flex min-w-0 flex-col gap-1.5 text-xs font-medium" style="margin-top:12px"><label for="popover-width"><span data-i18n="preview.width">Width</span></label><input class="input" id="popover-width" value="100%"/></div></div></div></div><div class="flex flex-wrap items-center gap-1.5"><span class="badge badge-neutral"><span data-i18n="gallery.neutral"></span></span><span class="badge badge-info"><span data-i18n="gallery.info"></span></span><span class="badge badge-success"><span data-i18n="gallery.success"></span></span><span class="badge badge-warning"><span data-i18n="gallery.warning"></span></span></div>`,
  },
  {
    id: "accordion",
    components: ["collapse"],
    html: `<details class="collapse collapse-arrow" open><summary class="collapse-title"><span data-i18n="demo.applyQuestion">How do I apply this theme?</span></summary><div class="collapse-content"><span data-i18n="demo.applyAnswer">Copy the theme CSS into your project.</span></div></details><details class="collapse collapse-arrow"><summary class="collapse-title"><span data-i18n="demo.darkQuestion">Does it support dark mode?</span></summary><div class="collapse-content"><span data-i18n="demo.darkAnswer">Use the matching -dark theme name.</span></div></details>`,
  },
  {
    id: "date",
    note: "gallery.calendarNote",
    components: ["calendar"],
    html: `<label class="fieldset"><span class="fieldset-legend"><span data-i18n="demo.paymentDate">Payment date</span></span><input class="input w-full" type="date" aria-label="Payment date" data-i18n-aria-label="demo.paymentDate"/></label>`,
  },
  {
    id: "table",
    components: ["table", "join"],
    html: `<div class="overflow-x-auto"><table class="table"><thead><tr><th><span data-i18n="demo.name">Name</span></th><th><span data-i18n="demo.status">Status</span></th><th><span data-i18n="demo.amount">Amount</span></th></tr></thead><tbody><tr><td>Blue Bottle</td><td><span class="badge badge-secondary"><span data-i18n="demo.paid">Paid</span></span></td><td>$6.50</td></tr><tr><td>Whole Foods</td><td><span class="badge badge-outline"><span data-i18n="demo.pending">Pending</span></span></td><td>$142.30</td></tr><tr><td>Stripe</td><td><span class="badge badge-secondary"><span data-i18n="demo.paid">Paid</span></span></td><td>$4,200.00</td></tr></tbody></table></div><div class="join" role="group" aria-label="Page selection" data-i18n-aria-label="demo.pageSelection"><input type="radio" name="__ID__-page" class="join-item btn btn-outline" aria-label="1" checked/><input type="radio" name="__ID__-page" class="join-item btn btn-outline" aria-label="2"/><input type="radio" name="__ID__-page" class="join-item btn btn-outline" aria-label="3"/></div>`,
  },
  {
    id: "modal",
    compact: true,
    components: ["modal"],
    html: `<button type="button" class="btn btn-outline" data-open-modal="__ID__-modal"><span data-i18n="demo.editProfile">Edit profile</span></button><dialog id="__ID__-modal" class="modal" aria-labelledby="__ID__-title"><div class="modal-box"><h3 id="__ID__-title"><span data-i18n="demo.editProfile">Edit profile</span></h3><label class="fieldset"><span class="fieldset-legend"><span data-i18n="demo.name">Name</span></span><input class="input w-full" value="Jamie Davis"/></label><form method="dialog" class="modal-action"><button class="btn btn-outline"><span data-i18n="action.cancel">Cancel</span></button><button class="btn btn-primary"><span data-i18n="action.save">Save</span></button></form></div><form method="dialog" class="modal-backdrop"><button><span data-i18n="action.close">Close</span></button></form></dialog>`,
  },
  {
    id: "drawer",
    compact: true,
    components: ["drawer"],
    html: `<div class="drawer"><input id="__ID__-drawer" type="checkbox" class="drawer-toggle"/><div class="drawer-content"><button type="button" class="btn btn-outline" data-open-drawer="__ID__-drawer" aria-controls="__ID__-drawer-panel"><span data-i18n="demo.openDrawer">Open drawer</span></button></div><div class="drawer-side" id="__ID__-drawer-panel"><label for="__ID__-drawer" aria-label="Close drawer" data-i18n-aria-label="demo.closeDrawer" class="drawer-overlay"></label><ul class="menu bg-base-100 text-base-content min-h-full w-64 p-4"><li class="menu-title"><span data-i18n="demo.workspace">Workspace</span></li><li><button type="button"><span data-i18n="preview.overview">Overview</span></button></li><li><button type="button"><span data-i18n="preview.transactions">Transactions</span></button></li></ul></div></div>`,
  },
  {
    id: "tooltip",
    compact: true,
    components: ["tooltip", "dropdown"],
    html: `<div class="flex flex-wrap items-center gap-1.5"><div class="tooltip" data-tip="Save your changes" data-i18n-data-tip="demo.saveTip"><button type="button" class="btn btn-outline"><span data-i18n="action.save">Save</span></button></div><div class="dropdown dropdown-hover"><button type="button" class="btn btn-outline" aria-label="Account menu" data-i18n-aria-label="demo.accountMenu"><span data-i18n="demo.account">Account</span></button><ul tabindex="0" class="dropdown-content menu w-48"><li><button type="button"><span data-i18n="preview.profile">Profile</span></button></li><li><button type="button"><span data-i18n="action.settings">Settings</span></button></li></ul></div></div>`,
  },
  {
    id: "avatar",
    components: ["avatar", "list"],
    html: `<ul class="list"><li class="list-row"><div class="avatar avatar-placeholder avatar-online" role="img" aria-label="Online" data-i18n-aria-label="gallery.online"><div>JD</div></div><div><strong>Jamie Davis</strong><p class="text-muted-foreground">jamie@example.com</p></div><span class="badge badge-secondary"><span data-i18n="demo.owner">Owner</span></span></li><li class="list-row"><div class="avatar avatar-placeholder avatar-offline" role="img" aria-label="Offline" data-i18n-aria-label="gallery.offline"><div>AK</div></div><div><strong>Alex Kim</strong><p class="text-muted-foreground">alex@example.com</p></div></li></ul>`,
  },
  {
    id: "input-group",
    components: ["input", "otp", "fieldset", "label"],
    html: `<label class="input w-full"><span class="label">https://</span><input aria-label="Website domain" data-i18n-aria-label="demo.websiteDomain" placeholder="example.com"/></label><fieldset class="fieldset"><legend class="fieldset-legend"><span data-i18n="demo.verificationCode">Verification code</span></legend><label class="otp otp-sm"><span></span><span></span><span></span><span></span><span></span><span></span><input type="text" aria-label="Verification code" data-i18n-aria-label="demo.verificationCode" autocomplete="one-time-code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required/></label></fieldset>`,
  },
  {
    id: "slider",
    components: ["range", "button", "join"],
    html: `<label class="fieldset"><span class="fieldset-legend"><span data-i18n="demo.brightness">Brightness</span></span><input type="range" class="range range-primary" min="0" max="100" value="65" aria-label="Brightness" data-i18n-aria-label="demo.brightness"/></label><div class="join" role="group" aria-label="Scene" data-i18n-aria-label="demo.scene"><input class="btn btn-outline join-item" type="radio" name="__ID__-scene" aria-label="Cooking" data-i18n-aria-label="demo.cooking" checked/><input class="btn btn-outline join-item" type="radio" name="__ID__-scene" aria-label="Dining" data-i18n-aria-label="demo.dining"/><input class="btn btn-outline join-item" type="radio" name="__ID__-scene" aria-label="Focus" data-i18n-aria-label="demo.focus"/></div>`,
  },
  {
    id: "navigation",
    components: ["menu", "navbar", "breadcrumbs"],
    html: `<nav aria-label="Workspace navigation" data-i18n-aria-label="demo.workspaceNavigation"><ul class="menu menu-paged w-full"><li class="menu-title"><span data-i18n="demo.workspace">Workspace</span></li><li><button type="button" class="menu-active"><span data-i18n="preview.overview">Overview</span></button></li><li><details><summary aria-label="Back" data-i18n-aria-label="action.back"><span data-i18n="preview.transactions">Transactions</span></summary><ul><li><button type="button"><span data-i18n="demo.paid">Paid</span></button></li><li><button type="button"><span data-i18n="demo.pending">Pending</span></button></li></ul></details></li><li><button type="button"><span data-i18n="action.settings">Settings</span></button></li></ul></nav><nav class="breadcrumbs" aria-label="Breadcrumb" data-i18n-aria-label="demo.breadcrumb"><ul><li><span data-i18n="demo.workspace">Workspace</span></li><li aria-current="page"><span data-i18n="preview.overview">Overview</span></li></ul></nav><nav class="navbar" aria-label="Main navigation" data-i18n-aria-label="demo.mainNavigation"><button class="btn btn-ghost" type="button"><span data-i18n="preview.overview">Overview</span></button><button class="btn btn-ghost" type="button"><span data-i18n="preview.activity">Activity</span></button></nav>`,
  },
  {
    id: "feedback",
    components: ["skeleton", "loading", "toast", "kbd"],
    html: `<div class="flex items-center gap-2"><span class="loading loading-spinner" role="status" aria-label="Loading" data-i18n-aria-label="demo.loading"></span><div class="skeleton min-w-0 flex-1" style="height:1rem"></div></div><button type="button" class="btn btn-outline" data-preview-toast><span data-i18n="demo.showToast">Show toast</span></button><div class="toast" data-demo-toast hidden><div class="alert" role="status"><span data-i18n="demo.changesSaved">Changes saved.</span></div></div><kbd class="kbd">⌘ K</kbd>`,
  },
  {
    id: "carousel",
    components: ["carousel"],
    html: `<div class="carousel carousel-center rounded-box gap-4 max-w-full">${[1, 2, 3].map((i) => `<div class="carousel-item bg-base-200 rounded-box p-8"><span data-i18n="demo.slide" data-i18n-values='{"number":${i}}'>Slide ${i}</span></div>`).join("")}</div>`,
  },
  {
    id: "upload",
    components: ["fileinput", "radio"],
    html: `<label class="fieldset"><span class="fieldset-legend"><span data-i18n="demo.coverArt">Cover art</span></span><input class="file-input w-full" type="file" accept="image/png,image/jpeg" aria-label="Cover art" data-i18n-aria-label="demo.coverArt"/></label><fieldset class="fieldset"><legend class="fieldset-legend"><span data-i18n="demo.receivingMethod">Receiving method</span></legend><label class="flex items-center gap-2"><input class="radio radio-primary" type="radio" name="__ID__-receiving" checked/><span data-i18n="demo.bankTransfer">Bank transfer</span></label><label class="flex items-center gap-2"><input class="radio radio-primary" type="radio" name="__ID__-receiving"/>PayPal</label></fieldset>`,
  },
  ...additionalDemos,
];
export function demoHTML(demo: Demo, prefix = "sample") {
  return translatedHTML(demo.html.replaceAll("__ID__", `${prefix}-${demo.id}`));
}
export function exportDemoHTML(demo: Demo, theme: string) {
  const template = document.createElement("template");
  template.innerHTML = demo.html.replaceAll("__ID__", `sample-${demo.id}`);
  const root = template.content;
  translateDOM(root);
  for (const element of root.querySelectorAll("*"))
    for (const attribute of element.getAttributeNames())
      if (attribute.startsWith("data-i18n") || attribute === "data-demo")
        element.removeAttribute(attribute);
  root
    .querySelector(".theme-controller")
    ?.setAttribute("value", `${theme}-dark`);
  // The host page has no access to the studio's SVG sprite or .icon class.
  for (const use of root.querySelectorAll<SVGUseElement>("svg.icon > use")) {
    const symbol = document.getElementById(use.href.baseVal.slice(1));
    const svg = use.ownerSVGElement;
    if (!symbol || !svg) continue;
    svg.removeAttribute("class");
    svg.setAttribute("viewBox", symbol.getAttribute("viewBox") ?? "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("fill", "none");
    svg.innerHTML = symbol.innerHTML;
  }
  return template.innerHTML;
}
export function demoCard(demo: Demo, prefix = "gallery") {
  return `<section class="demo-section" data-component="${demo.id}"><header class="demo-heading"><h2 data-i18n="component.${demo.id}">${t(`component.${demo.id}` as MessageKey)}</h2></header><div class="demo-content form-stack">${demoHTML(demo, prefix)}${demo.note ? `<p class="small text-muted-foreground" data-i18n="${demo.note}">${t(demo.note)}</p>` : ""}</div></section>`;
}
export function initDemos(root: HTMLElement) {
  root
    .querySelectorAll<HTMLInputElement>("[data-indeterminate]")
    .forEach((input) => {
      input.indeterminate = true;
    });
  root.addEventListener("click", (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>("button");
    if (!button) return;
    if (button.dataset.openModal)
      (
        document.getElementById(button.dataset.openModal) as HTMLDialogElement
      ).showModal();
    if (button.dataset.openDrawer)
      (
        document.getElementById(button.dataset.openDrawer) as HTMLInputElement
      ).checked = true;
    if (button.hasAttribute("data-preview-toast")) {
      const toast =
        button.parentElement?.querySelector<HTMLElement>("[data-demo-toast]");
      if (toast) {
        toast.hidden = false;
        setTimeout(() => {
          toast.hidden = true;
        }, 2400);
      }
    }
  });
  root.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const drawer = root.querySelector<HTMLInputElement>(
      ".drawer-toggle:checked",
    );
    if (!drawer) return;
    drawer.checked = false;
    root
      .querySelector<HTMLButtonElement>(`[data-open-drawer="${drawer.id}"]`)
      ?.focus();
  });
}
