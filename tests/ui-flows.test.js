"use strict";

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const http = require("node:http");

const ROOT = path.join(__dirname, "..");
const PORT = 4179;
const BASE = "http://127.0.0.1:" + PORT + "/vakman-ai-voicemail/";

let server;
let browser;
let page;
let chromePath = process.env.CHROME_PATH || "/usr/bin/google-chrome";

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

async function loadPlaywright() {
  try {
    return require("playwright");
  } catch (err) {
    return require("playwright-core");
  }
}

describe("VakmanAI UI-flows", { timeout: 120000 }, () => {
  before(async () => {
    server = spawn("python3", ["-m", "http.server", String(PORT), "--directory", ROOT], {
      stdio: "ignore",
    });
    await waitForServer("http://127.0.0.1:" + PORT + "/", 30);

    const pw = await loadPlaywright();
    browser = await pw.chromium.launch({
      executablePath: chromePath,
      args: ["--no-sandbox", "--disable-gpu"],
    });
    page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    page.on("pageerror", (err) => {
      throw err;
    });
    await page.goto(BASE.replace("/vakman-ai-voicemail/", "/"), { waitUntil: "networkidle" });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
  });

  after(async () => {
    if (browser) await browser.close();
    if (server) server.kill("SIGTERM");
  });

  it("toont dashboard zonder consolefouten en simuleert een oproep", async () => {
    const errors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.reload({ waitUntil: "networkidle" });
    await page.getByText("Oproepen opgevangen").waitFor();
    await page.getByRole("button", { name: "+ Simuleer gemiste oproep" }).click();
    await page.getByRole("button", { name: /Gesprongen leiding/ }).click();
    await page.getByText("Nadia Vermeiren").first().waitFor();
    await page.getByText("Hoofdkraan dicht").first().waitFor();
    assert.equal(errors.length, 0, errors.join("\n"));
  });

  it("annuleert een klus en vult de agenda via de wachtlijst", async () => {
    await page.getByRole("button", { name: "Agenda" }).first().click();
    await page.getByRole("button", { name: "Annuleer" }).first().click();
    await page.getByText("AI-wachtlijstmatch").waitFor();
    await page.getByRole("button", { name: "Klant aanvaardt slot" }).click();
    const filled = await page.locator(".slot.filled").count();
    assert.ok(filled >= 5);
    await page.getByText("Het gat in de agenda is opgevuld").waitFor();
  });

  it("rondt een klus af en toont conceptfactuur met btw", async () => {
    await page.getByRole("button", { name: "Agenda" }).first().click();
    const complete = page.getByRole("button", { name: "Afgerond" }).first();
    await complete.click();
    await page.getByRole("button", { name: "Facturen" }).first().click();
    await page.getByText("Concept door AI").first().waitFor();
    const body = await page.locator("body").innerText();
    assert.match(body, /6% btw|21% btw/);
  });

  it("toont betaalherinnering voor vervallen factuur", async () => {
    await page.getByRole("button", { name: "Facturen" }).first().click();
    await page.getByRole("button", { name: "Vervallen", exact: true }).click();
    await page.getByText("FAC-2026-101").click();
    await page.getByText("1e vriendelijke herinnering").waitFor();
    await page.getByRole("button", { name: "1e herinnering" }).click();
    await page.getByText("Herinnering gesimuleerd").waitFor();
  });

  it("wisselt de sector naar elektricien", async () => {
    await page.selectOption("#sector-select-top", "elektricien");
    await page.getByText("Elektricien").first().waitFor();
    await page.getByRole("button", { name: "Instellingen" }).first().click();
    await page.getByText("Merk en foutcode laadpaal?").waitFor();
    const rate = await page.locator('[data-setting="hourlyRate"]').inputValue();
    assert.equal(rate, "72");
  });
});
