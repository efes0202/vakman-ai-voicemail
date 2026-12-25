"use strict";

const { chromium } = require("playwright-core");
const { spawn } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");

const ROOT = path.join(__dirname, "..");
const PORT = 4181;
const ART = "/opt/cursor/artifacts";

function waitForServer(url, tries) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on("error", () => {
          if (left <= 0) reject(new Error("Server startte niet"));
          else setTimeout(() => attempt(left - 1), 150);
        });
    };
    attempt(tries);
  });
}

(async () => {
  fs.mkdirSync(ART, { recursive: true });
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--directory", ROOT], { stdio: "ignore" });
  await waitForServer("http://127.0.0.1:" + PORT + "/", 30);
  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  async function fresh() {
    await page.goto("http://127.0.0.1:" + PORT + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
  }

  await fresh();
  await page.getByRole("button", { name: "+ Simuleer gemiste oproep" }).click();
  await page.getByRole("button", { name: /Gesprongen leiding/ }).click();
  await page.getByText("Nadia Vermeiren").first().waitFor();
  await page.locator("#transcript").evaluate((el) => { el.scrollTop = 0; });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: path.join(ART, "01_dashboard_ai_voicemail_transcript.png"), fullPage: true });

  await page.getByRole("button", { name: "Agenda" }).first().click();
  await page.locator('[data-cancel="klus-seed-2"]').click();
  await page.getByText("AI-wachtlijstmatch").waitFor();
  await page.getByRole("button", { name: "Klant aanvaardt slot" }).click();
  await page.getByText("Het gat in de agenda is opgevuld").waitFor();
  await page.waitForTimeout(2600);
  await page.screenshot({ path: path.join(ART, "02_agenda_wachtlijst_opvulling.png"), fullPage: true });

  await page.getByRole("button", { name: "Facturen" }).first().click();
  await page.getByRole("button", { name: /FAC-2026-118/ }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(ART, "03_facturatie_6_en_21_btw.png"), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await fresh();
  await page.getByRole("button", { name: "+ Simuleer gemiste oproep" }).click();
  await page.getByRole("button", { name: /Gesprongen leiding/ }).click();
  await page.getByText("Dossier Nadia Vermeiren").waitFor();
  await page.waitForTimeout(2600);
  await page.screenshot({ path: path.join(ART, "04_mobiele_weergave.png"), fullPage: true });

  await browser.close();
  server.kill("SIGTERM");

  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log("screenshots ok");
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
