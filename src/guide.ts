import { devDependencies } from "../package.json";
import { DATA, esc, type ThemeConfig, themeName } from "./engine";
import { t } from "./locales";

export function guideHTML(state: ThemeConfig) {
  const name = themeName(state);
  const direction = state.rtl ? ' dir="rtl"' : "";
  const heading = (text: string) => `<h3>${esc(text)}</h3>`;
  const paragraph = (text: string) => `<p>${esc(text)}</p>`;
  const code = (text: string) => `<pre>${esc(text)}</pre>`;
  return (
    heading(t("guide.existingTitle")) +
    paragraph(t("guide.existingText")) +
    code(
      `@import "tailwindcss";\n@plugin "daisyui";\n\n/* ${t("guide.pasteComment")} */`,
    ) +
    heading(t("guide.selectTitle")) +
    code(
      `<html data-theme="${name}"${direction}>\n  <button class="btn btn-primary btn-sm">${t("action.save")}</button>\n  <input class="input" placeholder="${t("guide.sampleEmail")}" />\n</html>\n\n<!-- ${t({ key: "guide.darkComment", values: { name } })} -->`,
    ) +
    paragraph(t("guide.selectText")) +
    heading(t("guide.cardTitle")) +
    code(
      `<article class="card">\n  <div class="card-header">\n    <h2 class="card-title">${t("guide.sampleAccount")}</h2>\n    <p class="card-description">${t("guide.sampleSettings")}</p>\n  </div>\n  <div class="card-body">...</div>\n  <div class="card-footer">\n    <button class="btn btn-primary">${t("action.save")}</button>\n  </div>\n</article>`,
    ) +
    heading(t("guide.plainTitle")) +
    paragraph(t("guide.plainText")) +
    heading(t("guide.scopeTitle")) +
    `<ul>${(["guide.scopeComponents", "guide.scopeRuntime", "guide.scopeNative", "guide.scopeExtensions"] as const).map((key) => `<li>${esc(t(key))}</li>`).join("")}<li>${esc(t({ key: "guide.versions", values: { version: devDependencies.daisyui, commit: DATA.sourceCommit.slice(0, 12) } }))}</li></ul>` +
    `<p><a href="https://daisyui.com/docs/themes/" target="_blank" rel="noopener">${esc(t("guide.docs"))}</a> · <a href="https://ui.shadcn.com/create" target="_blank" rel="noopener">shadcn/create ↗</a></p>`
  );
}
