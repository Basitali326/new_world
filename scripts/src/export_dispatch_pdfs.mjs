import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import puppeteer from "puppeteer-core";

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const downloads = path.join(
  workspaceRoot,
  "artifacts",
  "2worlds-dispatch",
  "public",
  "downloads",
);
const executablePath =
  process.env.PUPPETEER_EXECUTABLE_PATH ?? "/repl/tools/bin/chromium";

await access(executablePath);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

try {
  for (const name of [
    "dispatch-services-agreement-draft",
    "safety-acknowledgment-draft",
  ]) {
    const html = await readFile(path.join(downloads, `${name}.html`), "utf8");
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.pdf({
      path: path.join(downloads, `${name}.pdf`),
      format: "Letter",
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate:
        '<div style="width:100%; margin:0 1.25in; color:#5d4e2a; font:8px Times New Roman,serif;">2 Worlds Dispatching LLC</div>',
      footerTemplate:
        '<div style="width:100%; margin:0 1.25in; display:flex; justify-content:space-between; color:#555; font:8px Times New Roman,serif;"><span>Draft for legal review</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
      margin: { top: "1in", right: "1.25in", bottom: "1in", left: "1.25in" },
    });
    await page.close();
  }
  console.log("Generated PDF versions of the agreement and safety acknowledgment.");
} finally {
  await browser.close();
}
