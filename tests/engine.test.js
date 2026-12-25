"use strict";

const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

require("../js/data.js");
const E = require("../js/engine.js");

const TODAY = "2026-12-25";

function fresh() {
  return E.createSeed("loodgieter", TODAY);
}

describe("VakmanAI kernflows", () => {
  let state;

  beforeEach(() => {
    state = fresh();
  });

  it("simuleert een spoedoproep met transcript, score en spoedslot", () => {
    const call = E.simulateCall(state, "burst-pipe", TODAY);
    assert.equal(call.urgency, "spoed");
    assert.equal(call.postcode, "2100");
    assert.equal(call.district, "Deurne");
    assert.ok(call.transcript.length >= 5);
    assert.ok(call.urgencyScore >= 90);
    assert.equal(call.durationMin, 90);
    assert.ok(call.parts.length >= 2);
    assert.equal(call.proposal.date, TODAY);
    assert.match(call.firstAid, /Hoofdkraan/);
    assert.equal(state.calls[0].id, call.id);
  });

  it("plant een dringende Vaillant F.28 automatisch in een vrij slot", () => {
    const call = E.simulateCall(state, "vaillant-f28", TODAY);
    assert.equal(call.urgency, "dringend");
    assert.equal(call.status, "ingepland");
    assert.ok(call.jobId);
    const job = E.findJob(state, call.jobId);
    assert.equal(job.source, "ai");
    assert.equal(job.postcode, "2600");
    const customer = E.findCustomer(state, call.customerId);
    assert.equal(E.vatRateForCustomer(customer, TODAY), 0.06);
  });

  it("zet een standaardklus op de wachtlijst als de agenda vol is", () => {
    assert.equal(E.dayIsFull(state, TODAY), true);
    const call = E.simulateCall(state, "leaking-tap", TODAY);
    assert.equal(call.status, "wachtlijst");
    assert.equal(call.postcode, "2610");
    assert.ok(state.waitlist.some((w) => w.callId === call.id));
    assert.ok(state.messages.some((m) => /wachtlijst/i.test(m.body)));
  });

  it("zet een badkamerofferte klaar zonder de dagplanning te vervuilen", () => {
    const jobsBefore = state.jobs.length;
    const call = E.simulateCall(state, "bathroom-quote", TODAY);
    assert.equal(call.status, "offerte");
    assert.equal(state.jobs.length, jobsBefore);
    assert.ok(state.quotes.some((q) => q.callId === call.id));
    assert.ok(state.messages.some((m) => m.channel === "whatsapp"));
  });

  it("vult na annulatie het gat via de beste wachtlijstmatch", () => {
    const job = state.jobs.find((j) => j.id === "klus-seed-2");
    const result = E.cancelJob(state, job.id, TODAY);
    assert.equal(result.job.status, "geannuleerd");
    assert.ok(result.offer);
    assert.ok(result.ranked.length >= 1);
    assert.equal(result.ranked[0].customerName, result.offer.customerName);
    assert.ok(result.offer.score >= result.ranked[result.ranked.length - 1].score);
    assert.ok(state.messages.some((m) => /vrijgekomen/i.test(m.body)));

    const accepted = E.acceptWaitlistOffer(state, TODAY);
    assert.equal(accepted.job.date, job.date);
    assert.equal(accepted.job.start, job.start);
    assert.equal(accepted.job.source, "wachtlijst-ai");
    assert.equal(state.pendingOffer, null);
    assert.ok(state.messages.some((m) => /opgevuld/i.test(m.body)));
    const stillOpen = E.jobsOnDate(state, TODAY).some((j) => j.start === job.start && j.status === "gepland");
    assert.equal(stillOpen, true);
  });

  it("maakt bij afronden een conceptfactuur met 6% of 21% btw", () => {
    const oldHome = state.jobs.find((j) => j.id === "klus-seed-1");
    const invoice6 = E.completeJob(state, oldHome.id, TODAY);
    assert.equal(invoice6.status, "concept");
    assert.equal(invoice6.source, "ai-concept");
    assert.equal(invoice6.vatRate, 0.06);
    assert.match(invoice6.vatNote, /6% btw/);
    assert.ok(invoice6.total > invoice6.subtotal);

    const youngHome = state.jobs.find((j) => j.id === "klus-seed-4");
    const invoice21 = E.completeJob(state, youngHome.id, TODAY);
    assert.equal(invoice21.vatRate, 0.21);
    assert.match(invoice21.vatNote, /21% btw/);
  });

  it("stuurt een betaalherinnering voor een vervallen factuur", () => {
    const late = E.findInvoice(state, "fac-late");
    assert.equal(late.status, "vervallen");
    const preview = E.reminderPreview(late, 1);
    assert.match(preview.title, /vriendelijke herinnering/);
    const sent = E.sendReminder(state, late.id, 1);
    assert.equal(sent.level, 1);
    assert.equal(late.reminders.length, 1);
    const second = E.sendReminder(state, late.id, 2);
    assert.match(second.title, /aanmaning/);
    assert.equal(late.reminders.length, 2);
  });

  it("wisselt van sector en past intake, tarieven en scenario's aan", () => {
    const elek = E.switchSector(state, "elektricien", TODAY);
    assert.equal(elek.sector, "elektricien");
    assert.equal(elek.settings.hourlyRate, 72);
    const catalog = E.sectorCatalog("elektricien");
    assert.ok(catalog.intakeQuestions.some((q) => /laadpaal|differentieel|AREI/i.test(q)));
    const call = E.simulateCall(elek, "burst-pipe", TODAY);
    assert.match(call.title, /Differentieel/);

    const hvac = E.switchSector(elek, "hvac", TODAY);
    assert.equal(hvac.settings.hourlyRate, 75);
    const hvacCall = E.simulateCall(hvac, "vaillant-f28", TODAY);
    assert.match(hvacCall.title, /Airco|F-gas/);
  });

  it("exporteert CSV en Peppol UBL zonder echte boekhoudkoppeling", () => {
    const csv = E.exportCsv(state);
    assert.match(csv, /factuur;FAC-2026-118/);
    assert.match(csv, /6%/);
    assert.match(csv, /21%/);
    const xml = E.exportUbl(state, "fac-concept");
    assert.match(xml, /<cbc:ID>FAC-2026-118<\/cbc:ID>/);
    assert.match(xml, /Peppol/);
    assert.match(xml, /<cbc:Percent>6<\/cbc:Percent>/);
  });

  it("bewaart en reset de demo via storage", () => {
    const storage = E.memoryStorage();
    E.saveState(storage, state);
    E.simulateCall(state, "burst-pipe", TODAY);
    E.saveState(storage, state);
    const loaded = E.loadState(storage, TODAY);
    assert.ok(loaded.calls.length > fresh().calls.length);
    const reset = E.resetState(storage, "loodgieter", TODAY);
    assert.equal(reset.calls.length, fresh().calls.length);
    assert.equal(reset.sector, "loodgieter");
  });
});
