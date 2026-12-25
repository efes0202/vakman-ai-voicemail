(function () {
  "use strict";

  var E = window.VakmanEngine;
  var D = window.VakmanData;
  var storage = window.localStorage;
  var todayIso = E.isoDate(new Date());
  var state = E.loadState(storage, todayIso);
  E.saveState(storage, state);

  var ui = {
    view: "inbox",
    selectedCallId: state.calls[0] ? state.calls[0].id : null,
    selectedInvoiceId: state.invoices[0] ? state.invoices[0].id : null,
    selectedQuoteId: null,
    invoiceFilter: "alle",
    customerQuery: "",
    selectedCustomerId: state.customers[0] ? state.customers[0].id : null,
    modal: null,
    toast: "",
    playing: false,
    playIndex: 99,
    weekStart: E.mondayOf(todayIso),
    agendaMode: "week",
    dayFocus: todayIso,
    reminderLevel: 1,
    showUbl: false,
    messagePreview: null,
  };

  var playTimer = null;

  function persist() {
    E.saveState(storage, state);
  }

  function toast(text) {
    ui.toast = text;
    render();
    setTimeout(function () {
      if (ui.toast === text) {
        ui.toast = "";
        render();
      }
    }, 2400);
  }

  function sector() {
    return D.sectors[state.sector] || D.sectors.loodgieter;
  }

  function selectedCall() {
    return E.findCall(state, ui.selectedCallId) || state.calls[0] || null;
  }

  function badge(urgency) {
    return '<span class="badge ' + urgency + '">' + (E.URGENCY_LABEL[urgency] || urgency) + "</span>";
  }

  function statusBadge(status) {
    var map = {
      nieuw: "Nieuw",
      ingepland: "Ingepland",
      wachtlijst: "Wachtlijst",
      offerte: "Offerte",
      afgerond: "Afgerond",
      gepland: "Gepland",
      geannuleerd: "Geannuleerd",
      concept: "Concept door AI",
      verstuurd: "Verstuurd",
      vervallen: "Vervallen",
      betaald: "Betaald",
    };
    var cls = status === "betaald" || status === "afgerond" || status === "ingepland" ? "ok" : "muted";
    return '<span class="badge ' + cls + '">' + (map[status] || status) + "</span>";
  }

  function navItems() {
    return [
      { id: "inbox", label: "Inbox" },
      { id: "agenda", label: "Agenda" },
      { id: "facturen", label: "Facturen" },
      { id: "klanten", label: "Klanten" },
      { id: "instellingen", label: "Instellingen" },
    ];
  }

  function renderNav(kind) {
    return navItems()
      .map(function (item) {
        var extra = "";
        if (item.id === "inbox") extra = '<span class="count">' + state.calls.filter(function (c) { return c.status === "nieuw"; }).length + "</span>";
        if (item.id === "agenda") extra = '<span class="count">' + state.waitlist.length + "</span>";
        return (
          '<button class="nav-btn' +
          (ui.view === item.id ? " active" : "") +
          '" data-view="' +
          item.id +
          '">' +
          item.label +
          extra +
          "</button>"
        );
      })
      .join("");
  }

  function renderKpis() {
    var k = E.computeKpis(state);
    var hours = Math.floor(k.savedMinutes / 60);
    var mins = k.savedMinutes % 60;
    return (
      '<div class="kpi-grid">' +
      kpi("Oproepen opgevangen", k.captured) +
      kpi("Automatisch ingepland", k.autoScheduled) +
      kpi("Wachtlijst opgevuld", k.waitFilled) +
      kpi("Openstaande facturatie", E.euro(k.openBilling)) +
      kpi("Bespaarde admin-tijd", hours + "u " + mins + "m") +
      "</div>"
    );
  }

  function kpi(label, value) {
    return '<div class="kpi"><span>' + label + "</span><strong>" + value + "</strong></div>";
  }

  function renderInbox() {
    var call = selectedCall();
    return (
      renderKpis() +
      '<div class="simulate-bar">' +
      "<div><strong>Live AI-voicemail</strong><div class=\"muted\">Wat u ziet nadat VakmanAI een gemiste oproep opnam.</div></div>" +
      '<button class="primary" id="btn-simulate">+ Simuleer gemiste oproep</button>' +
      "</div>" +
      '<div class="layout-2">' +
      '<div class="card"><h3>Opgevangen oproepen</h3><div class="call-list">' +
      (state.calls.length
        ? state.calls.map(renderCallItem).join("")
        : '<p class="muted">Nog geen oproepen. Simuleer er een.</p>') +
      "</div></div>" +
      '<div class="card">' +
      (call ? renderCallDetail(call) : "<p class=\"muted\">Kies een oproep.</p>") +
      "</div></div>"
    );
  }

  function renderCallItem(call) {
    return (
      '<button class="call-item' +
      (selectedCall() && selectedCall().id === call.id ? " active" : "") +
      '" data-call="' +
      call.id +
      '">' +
      '<div class="call-head">' +
      badge(call.urgency) +
      statusBadge(call.status) +
      "</div>" +
      "<h4>" +
      call.title +
      "</h4>" +
      '<div class="meta"><span>' +
      call.customerName +
      "</span><span>" +
      call.district +
      " " +
      call.postcode +
      "</span><span>score " +
      call.urgencyScore +
      "</span></div>" +
      "</button>"
    );
  }

  function renderCallDetail(call) {
    var lines = call.transcript || [];
    var visible = ui.playing ? lines.slice(0, ui.playIndex) : lines;
    return (
      "<h3>Dossier " +
      call.customerName +
      "</h3>" +
      '<div class="row-between">' +
      badge(call.urgency) +
      "<span class=\"muted\">Urgentiescore " +
      call.urgencyScore +
      "/100</span></div>" +
      "<p>" +
      call.summary +
      "</p>" +
      (call.firstAid ? '<p><strong>Eerste hulp:</strong> ' + call.firstAid + "</p>" : "") +
      '<div class="meta">' +
      "<span>Duur ± " +
      call.durationMin +
      " min</span>" +
      "<span>Afstand vanaf vorige klus: " +
      call.distanceKm +
      " km / " +
      call.travelMin +
      " min</span>" +
      "<span>" +
      call.address +
      "</span>" +
      "</div>" +
      "<p><strong>Vermoedelijke onderdelen:</strong> " +
      ((call.parts || []).map(function (p) { return p.name; }).join(", ") || "geen — project/offerte") +
      "</p>" +
      (call.proposal
        ? "<p><strong>Voorgesteld slot:</strong> " + E.formatDateNl(call.proposal.date) + " om " + call.proposal.start + "</p>"
        : "") +
      '<div class="player"><button class="ghost" id="btn-play" style="color:var(--ink);border-color:var(--line)">' +
      (ui.playing ? "Afspelen…" : "▶ Speel gesprek") +
      '</button><div class="wave' +
      (ui.playing ? " playing" : "") +
      '"></div><span class="muted">Simulatie</span></div>' +
      '<div class="transcript" id="transcript">' +
      visible
        .map(function (line) {
          return '<div class="bubble ' + line.who + '"><strong>' + (line.who === "ai" ? "VakmanAI" : "Klant") + ":</strong> " + line.text + "</div>";
        })
        .join("") +
      "</div>" +
      '<div class="btn-row" style="margin-top:12px">' +
      '<button class="primary" data-action="confirm-call">Bevestig in agenda</button>' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" data-action="wait-call">Zet op wachtlijst</button>' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" data-action="quote-call">Maak offerte</button>' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" data-action="preview-msg">Bekijk SMS/WhatsApp naar klant</button>' +
      "</div>" +
      (ui.messagePreview
        ? '<div class="offer-box" style="margin-top:10px"><strong>' +
          ui.messagePreview.channel.toUpperCase() +
          " preview</strong><p>" +
          ui.messagePreview.body +
          '</p><button class="primary" data-action="send-msg">Verstuur simulatie</button></div>'
        : "")
    );
  }

  function renderAgenda() {
    var days = [0, 1, 2, 3, 4].map(function (i) {
      return E.addDays(ui.weekStart, i);
    });
    var offer = state.pendingOffer;
    return (
      '<div class="simulate-bar"><div><strong>Slimme agenda</strong><div class="muted">Tijdsloten, wijk, reistijd en wachtlijst.</div></div>' +
      '<div class="btn-row"><button class="ghost" style="color:var(--ink);border-color:var(--line)" id="prev-week">Vorige week</button>' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" id="next-week">Volgende week</button></div></div>' +
      (offer
        ? '<div class="offer-box"><strong>AI-wachtlijstmatch</strong><p>' +
          offer.customerName +
          " scoort " +
          offer.score +
          " (urgentie + nabijheid " +
          offer.distanceKm +
          " km + passende duur). SMS is gesimuleerd verstuurd.</p>" +
          '<div class="btn-row"><button class="ok" id="accept-offer">Klant aanvaardt slot</button>' +
          '<button class="ghost" style="color:var(--ink);border-color:var(--line)" id="decline-offer">Klant weigert</button></div></div>'
        : "") +
      '<div class="card" style="margin-bottom:14px"><div class="row-between"><h3>Weekplanning</h3>' +
      '<div class="btn-row"><button class="chip' +
      (ui.agendaMode !== "dag" ? " active" : "") +
      '" id="mode-week">Week</button>' +
      '<button class="chip' +
      (ui.agendaMode === "dag" ? " active" : "") +
      '" id="mode-day">Dag</button></div></div>' +
      (ui.agendaMode === "dag"
        ? renderDay(ui.dayFocus || todayIso)
        : '<div class="week-grid">' + days.map(renderDay).join("") + "</div>") +
      '</div><div class="layout-2"><div class="card"><h3>Wachtlijst</h3><div class="stack">' +
      (state.waitlist.length
        ? state.waitlist.map(renderWait).join("")
        : '<p class="muted">Wachtlijst is leeg.</p>') +
      "</div><h3 style=\"margin-top:16px\">Berichtenlog</h3><div class=\"stack\">" +
      state.messages
        .slice(0, 6)
        .map(function (m) {
          return '<div class="wait-item"><div class="meta"><span>' + m.channel + "</span><span>" + m.to + "</span></div><div>" + m.body + "</div></div>";
        })
        .join("") +
      "</div></div></div>"
    );
  }

  function renderDay(iso) {
    var jobs = E.jobsOnDate(state, iso);
    var slots = state.settings.slots || [];
    return (
      '<div class="day-col"><h4>' +
      E.formatDateNl(iso) +
      (iso === todayIso ? " · vandaag" : "") +
      "</h4>" +
      slots
        .map(function (slot) {
          var job = jobs.find(function (j) {
            return j.start === slot;
          });
          if (!job) return '<div class="slot"><div class="time">' + slot + "</div>Vrij</div>";
          return (
            '<div class="slot filled">' +
            '<div class="time">' +
            slot +
            " · " +
            job.travelMin +
            " min reistijd</div>" +
            badge(job.urgency) +
            " " +
            statusBadge(job.status) +
            "<div><strong>" +
            job.customerName +
            "</strong></div>" +
            "<div>" +
            job.title +
            "</div>" +
            '<div class="meta"><span>' +
            job.district +
            " " +
            job.postcode +
            "</span></div>" +
            (job.status === "gepland"
              ? '<div class="btn-row" style="margin-top:6px">' +
                '<button class="ghost" style="color:var(--ink);border-color:var(--line);padding:4px 8px" data-cancel="' +
                job.id +
                '">Annuleer</button>' +
                '<button class="ghost" style="color:var(--ink);border-color:var(--line);padding:4px 8px" data-early="' +
                job.id +
                '">Vervroegd klaar</button>' +
                '<button class="ok" style="padding:4px 8px" data-complete="' +
                job.id +
                '">Afgerond</button></div>'
              : "") +
            "</div>"
          );
        })
        .join("") +
      jobs
        .filter(function (j) {
          return slots.indexOf(j.start) < 0;
        })
        .map(function (job) {
          return (
            '<div class="slot filled"><div class="time">' +
            job.start +
            " · extra slot</div>" +
            badge(job.urgency) +
            "<div><strong>" +
            job.customerName +
            "</strong></div><div>" +
            job.title +
            "</div></div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderWait(item) {
    var dummyJob = { postcode: "2100", durationMin: 90, date: todayIso, customerId: null };
    var scored = E.rankWaitlist({ waitlist: [item], jobs: state.jobs }, dummyJob, todayIso)[0] || { score: 0 };
    return (
      '<div class="wait-item">' +
      '<div class="call-head">' +
      badge(item.urgency) +
      '<span class="badge muted">match ' +
      scored.score +
      "</span></div>" +
      "<h4>" +
      item.customerName +
      "</h4>" +
      "<div>" +
      item.title +
      "</div>" +
      '<div class="meta"><span>' +
      item.district +
      " " +
      item.postcode +
      "</span><span>" +
      item.durationMin +
      " min</span><span>voorkeur " +
      (item.preferredDays || []).join(", ") +
      "</span></div></div>"
    );
  }

  function renderFacturen() {
    var filters = [
      ["alle", "Alle"],
      ["concept", "Concept door AI"],
      ["verstuurd", "Verstuurd"],
      ["vervallen", "Vervallen"],
      ["betaald", "Betaald"],
      ["offertes", "Offertes"],
    ];
    var invoice = E.findInvoice(state, ui.selectedInvoiceId) || state.invoices[0];
    var quote = state.quotes.find(function (q) { return q.id === ui.selectedQuoteId; }) || state.quotes[0];
    var listHtml;
    if (ui.invoiceFilter === "offertes") {
      listHtml = state.quotes
        .map(function (q) {
          return (
            '<button class="invoice-item" data-quote="' +
            q.id +
            '"><div class="call-head"><strong>' +
            q.number +
            "</strong>" +
            statusBadge(q.status) +
            "</div><div>" +
            q.customerName +
            " — " +
            q.title +
            "</div><div class=\"meta\"><span>" +
            E.euro(q.total) +
            "</span><span>" +
            Math.round(q.vatRate * 100) +
            "% btw</span></div></button>"
          );
        })
        .join("");
    } else {
      listHtml = E.invoicesByStatus(state, ui.invoiceFilter)
        .map(function (inv) {
          return (
            '<button class="invoice-item" data-invoice="' +
            inv.id +
            '"><div class="call-head"><strong>' +
            inv.number +
            "</strong>" +
            statusBadge(inv.status) +
            "</div><div>" +
            inv.customerName +
            "</div><div class=\"meta\"><span>" +
            E.euro(inv.total) +
            "</span><span>" +
            Math.round(inv.vatRate * 100) +
            "% btw</span><span>bouwjaar " +
            inv.buildingYear +
            "</span></div></button>"
          );
        })
        .join("");
    }

    var detail =
      ui.invoiceFilter === "offertes" && quote
        ? renderSheet(quote, true)
        : invoice
          ? renderSheet(invoice, false)
          : "<p>Geen document.</p>";

    return (
      '<div class="filters">' +
      filters
        .map(function (f) {
          return '<button class="chip' + (ui.invoiceFilter === f[0] ? " active" : "") + '" data-filter="' + f[0] + '">' + f[1] + "</button>";
        })
        .join("") +
      "</div>" +
      '<div class="btn-row no-print" style="margin-bottom:12px">' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" id="export-csv">Download CSV boekhouder</button>' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" id="export-ubl">Peppol / UBL preview</button>' +
      "</div>" +
      '<div class="layout-2"><div class="card"><h3>Documenten</h3><div class="stack">' +
      listHtml +
      "</div></div><div class=\"card\">" +
      detail +
      (ui.showUbl ? '<h3 style="margin-top:12px">UBL / Peppol XML</h3><pre class="ubl">' + escapeHtml(E.exportUbl(state, invoice && invoice.id)) + "</pre>" : "") +
      "</div></div>"
    );
  }

  function renderSheet(doc, isQuote) {
    var customer = E.findCustomer(state, doc.customerId);
    return (
      '<div class="invoice-sheet" id="print-area">' +
      '<div class="row-between"><div><strong>' +
      state.settings.companyName +
      "</strong><div class=\"muted\">" +
      state.settings.vatNumber +
      " · Demo / Simulatie</div></div><div>" +
      (isQuote ? "Offerte " : "Factuur ") +
      doc.number +
      "</div></div>" +
      "<p>" +
      doc.customerName +
      "<br>" +
      ((customer && customer.address) || doc.address || "") +
      "<br>" +
      (doc.postcode || "") +
      " " +
      (doc.district || "") +
      "</p>" +
      "<table><thead><tr><th>Omschrijving</th><th>Aantal</th><th>Prijs</th><th>Totaal</th></tr></thead><tbody>" +
      doc.lines
        .map(function (line) {
          return (
            "<tr><td>" +
            line.description +
            "</td><td>" +
            line.qty +
            " " +
            line.unit +
            "</td><td>" +
            E.euro(line.unitPrice) +
            "</td><td>" +
            E.euro(line.qty * line.unitPrice) +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table>" +
      "<p>Subtotaal " +
      E.euro(doc.subtotal) +
      "<br>Btw " +
      Math.round(doc.vatRate * 100) +
      "% " +
      E.euro(doc.vat) +
      "<br><strong>Totaal " +
      E.euro(doc.total) +
      "</strong></p>" +
      '<div class="vat-note">' +
      doc.vatNote +
      "</div></div>" +
      '<div class="btn-row no-print" style="margin-top:12px">' +
      '<button class="ghost" style="color:var(--ink);border-color:var(--line)" id="print-doc">Print / PDF</button>' +
      (!isQuote
        ? '<button class="primary" data-action="send-invoice">Verstuur factuur (simulatie)</button>' +
          '<button class="ok" data-action="pay-invoice">Markeer betaald</button>' +
          (doc.status === "vervallen" || doc.status === "verstuurd"
            ? '<button class="ghost" style="color:var(--ink);border-color:var(--line)" data-action="remind-1">1e herinnering</button>' +
              '<button class="danger" data-action="remind-2">2e aanmaning</button>'
            : "")
        : "") +
      "</div>" +
      (!isQuote && (doc.status === "vervallen" || doc.reminders && doc.reminders.length)
        ? '<div class="offer-box" style="margin-top:10px"><strong>Preview ' +
          E.reminderPreview(doc, ui.reminderLevel).title +
          "</strong><pre style=\"white-space:pre-wrap;font:inherit\">" +
          E.reminderPreview(doc, ui.reminderLevel).body +
          "</pre></div>"
        : "")
    );
  }

  function renderKlanten() {
    var list = E.searchCustomers(state, ui.customerQuery);
    var customer = E.findCustomer(state, ui.selectedCustomerId) || list[0];
    return (
      '<div class="layout-2"><div class="card"><h3>Klanten</h3>' +
      '<input class="search" id="customer-search" placeholder="Zoek op naam, wijk, ketel…" value="' +
      escapeAttr(ui.customerQuery) +
      '" />' +
      '<div class="stack">' +
      list
        .map(function (c) {
          return (
            '<button class="customer-item" data-customer="' +
            c.id +
            '"><strong>' +
            c.name +
            "</strong><div class=\"meta\"><span>" +
            c.district +
            " " +
            c.postcode +
            "</span><span>bouwjaar " +
            c.buildingYear +
            "</span><span>" +
            Math.round(E.vatRateForCustomer(c, todayIso) * 100) +
            "% btw</span></div></button>"
          );
        })
        .join("") +
      "</div></div><div class=\"card\">" +
      (customer ? renderCustomer(customer) : "") +
      "</div></div>"
    );
  }

  function renderCustomer(c) {
    var msgs = state.messages.filter(function (m) { return m.customerId === c.id; });
    return (
      "<h3>" +
      c.name +
      "</h3>" +
      "<p>" +
      c.address +
      "<br>" +
      c.postcode +
      " " +
      c.district +
      "<br>" +
      c.phone +
      " · " +
      c.email +
      "</p>" +
      "<p><strong>Woning:</strong> bouwjaar " +
      c.buildingYear +
      " · " +
      E.vatAttestText(c, todayIso) +
      "</p>" +
      "<p><strong>Toestel:</strong> " +
      c.device +
      "</p>" +
      "<h4>Eerdere interventies</h4>" +
      ((c.history || [])
        .map(function (h) {
          return "<div class=\"wait-item\"><strong>" + h.date + "</strong> — " + h.title + "<div class=\"muted\">" + h.result + "</div></div>";
        })
        .join("") || '<p class="muted">Nog geen historiek.</p>') +
      "<h4>Verstuurde AI-berichten</h4>" +
      (msgs
        .map(function (m) {
          return "<div class=\"wait-item\"><div class=\"meta\"><span>" + m.channel + "</span><span>" + m.at + "</span></div>" + m.body + "</div>";
        })
        .join("") || '<p class="muted">Nog geen berichten.</p>')
    );
  }

  function renderSettings() {
    var s = state.settings;
    var cat = sector();
    return (
      '<div class="layout-2"><div class="card"><h3>Doorschakelen zonder nieuw nummer</h3>' +
      "<p>U houdt uw bestaande GSM-nummer. Stel bij uw operator in dat oproepen na " +
      s.forwardAfterSec +
      " seconden zonder gehoor naar VakmanAI gaan.</p>" +
      "<ul><li><strong>Proximus:</strong> Voicemail / doorschakelen bij geen gehoor → nummer van de AI-lijn (demo).</li>" +
      "<li><strong>Telenet:</strong> Oproepdoorschakeling → na 15 sec. bij niet beantwoorden.</li>" +
      "<li><strong>Orange:</strong> Instellingen → oproepen → doorschakelen indien onbeantwoord.</li></ul>" +
      '<p class="muted">In deze demo wordt er niets echt doorgeschakeld. Alles is simulatie.</p>' +
      "<h3>Sector</h3>" +
      "<p>Hetzelfde systeem, andere intake. Loodgieter is volledig uitgewerkt; elektricien en HVAC tonen aangepaste vragen en tarieven.</p>" +
      "<p><strong>Intakevragen " +
      cat.label +
      ":</strong></p><ul>" +
      cat.intakeQuestions.map(function (q) { return "<li>" + q + "</li>"; }).join("") +
      "</ul></div>" +
      '<div class="card"><h3>Tarieven & regels</h3>' +
      '<div class="form-grid">' +
      field("Uurtarief (€)", "hourlyRate", s.hourlyRate, "number") +
      field("Voorrijkosten (€)", "calloutFee", s.calloutFee, "number") +
      field("Spoedtoeslag (€)", "emergencySurcharge", s.emergencySurcharge, "number") +
      field("Werkuren start", "workStart", s.workStart, "text") +
      field("Werkuren einde", "workEnd", s.workEnd, "text") +
      field("Doorschakelen na (sec)", "forwardAfterSec", s.forwardAfterSec, "number") +
      "</div>" +
      "<p style=\"margin-top:10px\"><strong>Werkregio:</strong> " +
      s.region +
      "</p>" +
      "<p><strong>Postcodes:</strong> " +
      (s.postcodes || []).join(", ") +
      "</p>" +
      "<h4>Wat mag de AI zelf inplannen?</h4>" +
      check("spoed", "Spoed automatisch inplannen", s.autoSchedule.spoed) +
      check("dringend", "Dringend automatisch inplannen", s.autoSchedule.dringend) +
      check("standaard", "Standaard automatisch inplannen", s.autoSchedule.standaard) +
      check("offerte", "Offerte in de dagplanning zetten", s.autoSchedule.offerte) +
      '<div class="btn-row" style="margin-top:12px"><button class="primary" id="save-settings">Bewaar instellingen</button>' +
      '<button class="danger" id="reset-demo">Reset demo</button></div>' +
      "<h4 style=\"margin-top:16px\">Activiteit</h4>" +
      state.activity
        .slice(0, 8)
        .map(function (a) {
          return '<div class="muted" style="margin-bottom:6px">' + a.text + "</div>";
        })
        .join("") +
      "</div></div>"
    );
  }

  function field(label, name, value, type) {
    return "<label>" + label + '<input data-setting="' + name + '" type="' + type + '" value="' + escapeAttr(value) + '" /></label>';
  }

  function check(key, label, on) {
    return (
      '<label style="display:flex;gap:8px;align-items:center;margin:6px 0">' +
      '<input type="checkbox" data-auto="' +
      key +
      '"' +
      (on ? " checked" : "") +
      " /> " +
      label +
      "</label>"
    );
  }

  function renderModal() {
    if (ui.modal !== "simulate") return "";
    var scenarios = sector().scenarios;
    return (
      '<div class="modal-backdrop" id="modal-bg"><div class="modal">' +
      "<h3>Simuleer gemiste oproep</h3>" +
      '<p class="muted">Kies een realistisch Vlaams scenario. Demo / Simulatie.</p>' +
      '<div class="scenario-grid">' +
      scenarios
        .map(function (s) {
          return (
            '<button class="scenario" data-scenario="' +
            s.id +
            '">' +
            badge(s.urgency) +
            "<h4>" +
            s.title +
            "</h4><div class=\"muted\">" +
            s.summary +
            "</div></button>"
          );
        })
        .join("") +
      '</div><div class="btn-row" style="margin-top:12px"><button class="ghost" style="color:var(--ink);border-color:var(--line)" id="close-modal">Sluiten</button></div>' +
      "</div></div>"
    );
  }

  function titles() {
    return {
      inbox: ["Overzicht", "AI-voicemail inbox voor " + sector().label + " · " + sector().subtitle],
      agenda: ["Agenda & wachtlijst", "Annuleer een klus om de automatische opvulling te zien"],
      facturen: ["Facturatie & offertes", "Belgische 6% vs 21% btw, herinneringen en Peppol-export"],
      klanten: ["Klanten & toestellen", "Adres, bouwjaar, ketelhistoriek en AI-berichten"],
      instellingen: ["Integratie & instellingen", "Doorschakelen, tarieven, spoedregels en sector"],
    };
  }

  function render() {
    var t = titles()[ui.view];
    var body =
      ui.view === "inbox"
        ? renderInbox()
        : ui.view === "agenda"
          ? renderAgenda()
          : ui.view === "facturen"
            ? renderFacturen()
            : ui.view === "klanten"
              ? renderKlanten()
              : renderSettings();

    document.getElementById("app").innerHTML =
      '<div class="app-shell">' +
      '<aside class="sidebar">' +
      '<div class="brand"><div class="brand-mark">V</div><div><h1>VakmanAI</h1><p>' +
      sector().label +
      " · Demo</p></div></div>" +
      renderNav() +
      '<div class="sidebar-foot"><div class="sector-switch"><label>Sector</label>' +
      '<select id="sector-select">' +
      option("loodgieter", "Loodgieter") +
      option("elektricien", "Elektricien") +
      option("hvac", "HVAC") +
      "</select></div>" +
      '<button class="ghost" id="reset-demo-side">Reset demo</button></div></aside>' +
      '<main class="main">' +
      '<div class="demo-banner">' +
      state.demoLabel +
      " · regio Antwerpen · geen echte telefonie of API-kosten</div>" +
      '<div class="topbar"><div><h2>' +
      t[0] +
      '</h2><div class="muted">' +
      t[1] +
      "</div></div>" +
      '<div class="sector-switch" style="min-width:180px"><label style="color:var(--muted)">Sector-schakelaar</label>' +
      '<select id="sector-select-top" style="background:white;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px">' +
      option("loodgieter", "Loodgieter") +
      option("elektricien", "Elektricien") +
      option("hvac", "HVAC") +
      "</select></div></div>" +
      body +
      "</main></div>" +
      '<nav class="bottom-nav">' +
      navItems()
        .map(function (item) {
          var label = item.id === "instellingen" ? "Meer" : item.label;
          return '<button class="' + (ui.view === item.id ? "active" : "") + '" data-view="' + item.id + '">' + label + "</button>";
        })
        .join("") +
      "</nav>" +
      renderModal() +
      (ui.toast ? '<div class="toast">' + ui.toast + "</div>" : "");

    bind();
  }

  function option(id, label) {
    return '<option value="' + id + '"' + (state.sector === id ? " selected" : "") + ">" + label + "</option>";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, "&quot;");
  }

  function bind() {
    document.querySelectorAll("[data-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.view = btn.getAttribute("data-view");
        ui.messagePreview = null;
        render();
      });
    });

    var sectorIds = ["sector-select", "sector-select-top"];
    sectorIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", function () {
        state = E.switchSector(state, el.value, todayIso);
        persist();
        ui.selectedCallId = state.calls[0] ? state.calls[0].id : null;
        ui.selectedInvoiceId = state.invoices[0] ? state.invoices[0].id : null;
        ui.selectedCustomerId = state.customers[0] ? state.customers[0].id : null;
        toast("Sector gewisseld naar " + sector().label);
      });
    });

    click("btn-simulate", function () {
      ui.modal = "simulate";
      render();
    });
    click("close-modal", function () {
      ui.modal = null;
      render();
    });
    var bg = document.getElementById("modal-bg");
    if (bg) {
      bg.addEventListener("click", function (ev) {
        if (ev.target === bg) {
          ui.modal = null;
          render();
        }
      });
    }
    document.querySelectorAll("[data-scenario]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var call = E.simulateCall(state, btn.getAttribute("data-scenario"), todayIso);
        persist();
        ui.selectedCallId = call.id;
        ui.modal = null;
        ui.view = "inbox";
        ui.playIndex = 99;
        toast("Oproep opgevangen: " + call.title);
      });
    });
    document.querySelectorAll("[data-call]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedCallId = btn.getAttribute("data-call");
        ui.messagePreview = null;
        ui.playIndex = 99;
        render();
      });
    });

    click("btn-play", playTranscript);

    document.querySelectorAll("[data-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleAction(btn.getAttribute("data-action"));
      });
    });

    document.querySelectorAll("[data-cancel]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        E.cancelJob(state, btn.getAttribute("data-cancel"), todayIso);
        persist();
        toast("Slot vrijgegeven — AI zoekt wachtlijstmatch");
        var offerBox = document.querySelector(".offer-box");
        if (offerBox) offerBox.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    document.querySelectorAll("[data-early]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        E.finishEarly(state, btn.getAttribute("data-early"), todayIso);
        persist();
        toast("Vervroegd afgerond — conceptfactuur + wachtlijstmatch");
      });
    });
    document.querySelectorAll("[data-complete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var inv = E.completeJob(state, btn.getAttribute("data-complete"), todayIso);
        persist();
        ui.selectedInvoiceId = inv.id;
        toast("Conceptfactuur " + inv.number + " aangemaakt");
      });
    });
    click("accept-offer", function () {
      E.acceptWaitlistOffer(state, todayIso);
      persist();
      toast("Klant aanvaardde het slot. Agenda opgevuld.");
    });
    click("decline-offer", function () {
      E.declineWaitlistOffer(state);
      persist();
      toast("Aanbod geweigerd");
    });
    click("mode-week", function () {
      ui.agendaMode = "week";
      render();
    });
    click("mode-day", function () {
      ui.agendaMode = "dag";
      ui.dayFocus = todayIso;
      render();
    });
    click("prev-week", function () {
      ui.weekStart = E.addDays(ui.weekStart, -7);
      render();
    });
    click("next-week", function () {
      ui.weekStart = E.addDays(ui.weekStart, 7);
      render();
    });

    document.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.invoiceFilter = btn.getAttribute("data-filter");
        render();
      });
    });
    document.querySelectorAll("[data-invoice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedInvoiceId = btn.getAttribute("data-invoice");
        ui.showUbl = false;
        render();
      });
    });
    document.querySelectorAll("[data-quote]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedQuoteId = btn.getAttribute("data-quote");
        render();
      });
    });
    click("print-doc", function () {
      window.print();
    });
    click("export-csv", function () {
      download("vakmanai-boekhouder-demo.csv", E.exportCsv(state), "text/csv");
    });
    click("export-ubl", function () {
      ui.showUbl = true;
      render();
    });

    var search = document.getElementById("customer-search");
    if (search) {
      search.addEventListener("input", function () {
        ui.customerQuery = search.value;
        render();
        var again = document.getElementById("customer-search");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }
    document.querySelectorAll("[data-customer]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedCustomerId = btn.getAttribute("data-customer");
        render();
      });
    });

    click("save-settings", saveSettings);
    click("reset-demo", resetDemo);
    click("reset-demo-side", resetDemo);
  }

  function click(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  }

  function handleAction(action) {
    var call = selectedCall();
    try {
      if (action === "confirm-call" && call) {
        E.confirmCallInAgenda(state, call.id, todayIso);
        persist();
        toast("In agenda gezet");
      } else if (action === "wait-call" && call) {
        E.putCallOnWaitlist(state, call.id);
        persist();
        toast("Op wachtlijst gezet");
      } else if (action === "quote-call" && call) {
        var q = E.makeQuoteFromCall(state, call.id, todayIso);
        persist();
        ui.view = "facturen";
        ui.invoiceFilter = "offertes";
        ui.selectedQuoteId = q.id;
        toast("Offerte klaargezet");
      } else if (action === "preview-msg" && call) {
        ui.messagePreview = E.previewCustomerMessage(state, call.id);
        render();
      } else if (action === "send-msg" && call) {
        E.sendCustomerMessage(state, call.id);
        persist();
        toast("Bericht gesimuleerd verstuurd");
      } else if (action === "send-invoice") {
        E.sendInvoice(state, ui.selectedInvoiceId, todayIso);
        persist();
        toast("Factuur gesimuleerd verstuurd");
      } else if (action === "pay-invoice") {
        E.markInvoicePaid(state, ui.selectedInvoiceId);
        persist();
        toast("Factuur betaald");
      } else if (action === "remind-1" || action === "remind-2") {
        ui.reminderLevel = action === "remind-2" ? 2 : 1;
        E.sendReminder(state, ui.selectedInvoiceId, ui.reminderLevel);
        persist();
        toast("Herinnering gesimuleerd");
      }
    } catch (err) {
      toast(err.message);
    }
  }

  function playTranscript() {
    var call = selectedCall();
    if (!call) return;
    ui.playing = true;
    ui.playIndex = 1;
    render();
    clearInterval(playTimer);
    playTimer = setInterval(function () {
      ui.playIndex += 1;
      if (ui.playIndex >= call.transcript.length) {
        ui.playing = false;
        ui.playIndex = 99;
        clearInterval(playTimer);
      }
      render();
    }, 700);
  }

  function saveSettings() {
    var patch = { autoSchedule: {} };
    document.querySelectorAll("[data-setting]").forEach(function (input) {
      var key = input.getAttribute("data-setting");
      patch[key] = input.type === "number" ? Number(input.value) : input.value;
    });
    document.querySelectorAll("[data-auto]").forEach(function (input) {
      patch.autoSchedule[input.getAttribute("data-auto")] = input.checked;
    });
    E.updateSettings(state, patch);
    persist();
    toast("Instellingen bewaard");
  }

  function resetDemo() {
    state = E.resetState(storage, "loodgieter", todayIso);
    ui.selectedCallId = state.calls[0] ? state.calls[0].id : null;
    ui.selectedInvoiceId = state.invoices[0] ? state.invoices[0].id : null;
    ui.view = "inbox";
    toast("Demo gereset");
  }

  function download(filename, content, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  render();
})();
