(function (root) {
  "use strict";

  var STORAGE_KEY = "vakmanai-demo-v1";
  var URGENCY_RANK = { spoed: 4, dringend: 3, standaard: 2, offerte: 1 };
  var URGENCY_LABEL = {
    spoed: "Spoed",
    dringend: "Dringend",
    standaard: "Standaard",
    offerte: "Offerte",
  };

  var DISTRICTS = {
    "2000": { name: "Antwerpen Centrum", x: 2.2, y: 3.1 },
    "2018": { name: "Antwerpen Zuid", x: 2.0, y: 2.4 },
    "2050": { name: "Linkeroever", x: 0.4, y: 3.2 },
    "2100": { name: "Deurne", x: 4.4, y: 3.4 },
    "2140": { name: "Borgerhout", x: 3.3, y: 3.3 },
    "2170": { name: "Merksem", x: 3.1, y: 4.8 },
    "2600": { name: "Berchem", x: 3.2, y: 2.3 },
    "2610": { name: "Wilrijk", x: 2.1, y: 1.2 },
    "2660": { name: "Hoboken", x: 1.4, y: 1.4 },
  };

  var BASE_POSTCODE = "2100";

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function isoDate(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function parseDate(iso) {
    var p = String(iso).split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function addDays(iso, days) {
    var d = parseDate(iso);
    d.setDate(d.getDate() + days);
    return isoDate(d);
  }

  function weekdayIndex(iso) {
    var day = parseDate(iso).getDay();
    return day === 0 ? 6 : day - 1;
  }

  function mondayOf(iso) {
    return addDays(iso, -weekdayIndex(iso));
  }

  function formatDateNl(iso) {
    var d = parseDate(iso);
    var dagen = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
    var maanden = [
      "januari", "februari", "maart", "april", "mei", "juni",
      "juli", "augustus", "september", "oktober", "november", "december",
    ];
    return dagen[d.getDay()] + " " + d.getDate() + " " + maanden[d.getMonth()];
  }

  function formatShortDate(iso) {
    var d = parseDate(iso);
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1);
  }

  function euro(n) {
    return new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(n || 0);
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function districtName(postcode) {
    return (DISTRICTS[postcode] && DISTRICTS[postcode].name) || "Antwerpen";
  }

  function distanceKm(fromPc, toPc) {
    var a = DISTRICTS[fromPc] || DISTRICTS[BASE_POSTCODE];
    var b = DISTRICTS[toPc] || DISTRICTS[BASE_POSTCODE];
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.round(Math.sqrt(dx * dx + dy * dy) * 2.15 * 10) / 10;
  }

  function travelMinutes(fromPc, toPc) {
    return Math.max(6, Math.round(distanceKm(fromPc, toPc) * 3.4));
  }

  function dwellingAgeYears(buildingYear, todayIso) {
    var year = parseDate(todayIso).getFullYear();
    return year - Number(buildingYear);
  }

  function vatRateForCustomer(customer, todayIso) {
    if (!customer) return 0.21;
    var age = dwellingAgeYears(customer.buildingYear, todayIso);
    if (customer.privateDwelling !== false && age > 10) return 0.06;
    return 0.21;
  }

  function vatAttestText(customer, todayIso) {
    var rate = vatRateForCustomer(customer, todayIso);
    if (rate === 0.06) {
      return (
        "6% btw — privéwoning ouder dan 10 jaar (bouwjaar " +
        customer.buildingYear +
        "). De klant verklaart dat de woning al meer dan 10 jaar in gebruik is als privéwoning " +
        "en dat de werken betrekking hebben op de woning zelf. Attest 6% btw wordt bij de factuur bewaard."
      );
    }
    return (
      "21% btw — woning is 10 jaar of jonger (bouwjaar " +
      (customer && customer.buildingYear ? customer.buildingYear : "onbekend") +
      "), of de voorwaarden voor het verlaagd tarief zijn niet vervuld."
    );
  }

  function lineTotals(lines, vatRate) {
    var subtotal = 0;
    (lines || []).forEach(function (line) {
      subtotal += Number(line.qty) * Number(line.unitPrice);
    });
    subtotal = Math.round(subtotal * 100) / 100;
    var vat = Math.round(subtotal * vatRate * 100) / 100;
    var total = Math.round((subtotal + vat) * 100) / 100;
    return { subtotal: subtotal, vat: vat, total: total, vatRate: vatRate };
  }

  function sectorCatalog(sector) {
    return root.VakmanData.sectors[sector] || root.VakmanData.sectors.loodgieter;
  }

  function createSeed(sector, todayIso) {
    var data = root.VakmanData;
    var cat = sectorCatalog(sector);
    var monday = mondayOf(todayIso);
    var customers = clone(data.customers);
    var jobs = data.seedJobs(monday, todayIso, sector);
    var waitlist = data.seedWaitlist(sector);
    var invoices = data.seedInvoices(monday, todayIso, sector, customers);
    var quotes = data.seedQuotes(todayIso, sector);
    var calls = data.seedCalls(monday, todayIso, sector);
    var messages = data.seedMessages(todayIso);

    return {
      version: 1,
      sector: sector,
      today: todayIso,
      demoLabel: "Demo / Simulatie — fictieve klanten en bedragen",
      settings: clone(cat.settings),
      customers: customers,
      jobs: jobs,
      waitlist: waitlist,
      invoices: invoices,
      quotes: quotes,
      calls: calls,
      messages: messages,
      pendingOffer: null,
      activity: [
        {
          id: uid("act"),
          at: todayIso + "T07:40:00",
          text: "Demo geladen voor " + cat.label + ". Alle gegevens zijn simulatie.",
        },
      ],
    };
  }

  function memoryStorage() {
    var map = {};
    return {
      getItem: function (k) {
        return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
      },
      setItem: function (k, v) {
        map[k] = String(v);
      },
      removeItem: function (k) {
        delete map[k];
      },
    };
  }

  function loadState(storage, todayIso) {
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return createSeed("loodgieter", todayIso);
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return createSeed("loodgieter", todayIso);
      parsed.today = todayIso;
      return parsed;
    } catch (err) {
      return createSeed("loodgieter", todayIso);
    }
  }

  function saveState(storage, state) {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  }

  function resetState(storage, sector, todayIso) {
    storage.removeItem(STORAGE_KEY);
    var state = createSeed(sector || "loodgieter", todayIso);
    saveState(storage, state);
    return state;
  }

  function findCustomer(state, id) {
    return state.customers.find(function (c) {
      return c.id === id;
    });
  }

  function findCall(state, id) {
    return state.calls.find(function (c) {
      return c.id === id;
    });
  }

  function findJob(state, id) {
    return state.jobs.find(function (j) {
      return j.id === id;
    });
  }

  function findInvoice(state, id) {
    return state.invoices.find(function (inv) {
      return inv.id === id;
    });
  }

  function jobsOnDate(state, iso) {
    return (state.jobs || [])
      .filter(function (j) {
        return j.date === iso && j.status !== "geannuleerd";
      })
      .sort(function (a, b) {
        return a.start.localeCompare(b.start);
      });
  }

  function slotTaken(state, date, start) {
    return jobsOnDate(state, date).some(function (j) {
      return j.start === start && j.status !== "afgerond";
    });
  }

  function dayIsFull(state, date) {
    var slots = state.settings.slots || [];
    return slots.every(function (slot) {
      return slotTaken(state, date, slot);
    });
  }

  function previousJobPostcode(state, date, start) {
    var jobs = jobsOnDate(state, date).filter(function (j) {
      return j.start < start;
    });
    if (!jobs.length) return BASE_POSTCODE;
    return jobs[jobs.length - 1].postcode;
  }

  function nextFreeSlot(state, fromDate, preferEmergency) {
    var slots = state.settings.slots || [];
    var date = fromDate;
    for (var d = 0; d < 10; d++) {
      var daySlots = preferEmergency ? slots.slice() : slots.slice();
      for (var i = 0; i < daySlots.length; i++) {
        if (!slotTaken(state, date, daySlots[i])) {
          return { date: date, start: daySlots[i] };
        }
      }
      date = addDays(date, 1);
    }
    return null;
  }

  function scenarioById(sector, scenarioId) {
    var list = sectorCatalog(sector).scenarios;
    return list.find(function (s) {
      return s.id === scenarioId;
    });
  }

  function ensureCustomerFromScenario(state, scenario) {
    var existing = state.customers.find(function (c) {
      return c.phone === scenario.customer.phone;
    });
    if (existing) return existing;
    var customer = clone(scenario.customer);
    customer.id = customer.id || uid("kl");
    customer.history = customer.history || [];
    customer.messages = customer.messages || [];
    state.customers.unshift(customer);
    return customer;
  }

  function logActivity(state, text, todayIso) {
    state.activity.unshift({
      id: uid("act"),
      at: (todayIso || state.today) + "T" + pad(new Date().getHours()) + ":" + pad(new Date().getMinutes()) + ":00",
      text: text,
    });
  }

  function logMessage(state, payload) {
    var msg = {
      id: uid("msg"),
      channel: payload.channel || "sms",
      to: payload.to,
      customerId: payload.customerId,
      subject: payload.subject,
      body: payload.body,
      at: payload.at || state.today + "T12:00:00",
      simulated: true,
    };
    state.messages.unshift(msg);
    var customer = findCustomer(state, payload.customerId);
    if (customer) {
      customer.messages = customer.messages || [];
      customer.messages.unshift(msg.id);
    }
    return msg;
  }

  function simulateCall(state, scenarioId, todayIso) {
    var today = todayIso || state.today;
    var scenario = scenarioById(state.sector, scenarioId);
    if (!scenario) throw new Error("Onbekend scenario: " + scenarioId);

    var customer = ensureCustomerFromScenario(state, scenario);
    var prevPc = previousJobPostcode(state, today, "23:59");
    var afstand = distanceKm(prevPc, scenario.postcode);
    var reis = travelMinutes(prevPc, scenario.postcode);
    var fullToday = dayIsFull(state, today);
    var proposal = null;
    var outcome = scenario.defaultOutcome;

    if (scenario.urgency === "offerte") {
      outcome = "offerte";
    } else if (scenario.urgency === "spoed") {
      var todayFree = (state.settings.slots || []).find(function (slot) {
        return !slotTaken(state, today, slot);
      });
      proposal = todayFree ? { date: today, start: todayFree } : { date: today, start: "16:30" };
      outcome = "voorstel-spoed";
    } else if (scenario.urgency === "dringend") {
      proposal = nextFreeSlot(state, today, false);
      outcome = proposal ? "ingepland-voorstel" : "wachtlijst";
    } else if (fullToday || !nextFreeSlot(state, today, false) || scenario.forceWaitlist) {
      outcome = "wachtlijst";
    } else {
      proposal = nextFreeSlot(state, today, false);
      outcome = "ingepland-voorstel";
    }

    var call = {
      id: uid("opr"),
      scenarioId: scenario.id,
      customerId: customer.id,
      customerName: customer.name,
      phone: customer.phone,
      urgency: scenario.urgency,
      urgencyScore: scenario.urgencyScore,
      title: scenario.title,
      summary: scenario.summary,
      transcript: clone(scenario.transcript),
      durationMin: scenario.durationMin,
      parts: clone(scenario.parts),
      postcode: scenario.postcode,
      district: districtName(scenario.postcode),
      address: scenario.address,
      distanceKm: afstand,
      travelMin: reis,
      fromPostcode: prevPc,
      firstAid: scenario.firstAid || null,
      outcome: outcome,
      proposal: proposal,
      status: "nieuw",
      createdAt: today + "T" + pad(8 + (state.calls.length % 8)) + ":12:00",
      simulated: true,
    };

    if (outcome === "wachtlijst") {
      var waitItem = {
        id: uid("wl"),
        callId: call.id,
        customerId: customer.id,
        customerName: customer.name,
        phone: customer.phone,
        urgency: scenario.urgency,
        title: scenario.title,
        durationMin: scenario.durationMin,
        postcode: scenario.postcode,
        district: districtName(scenario.postcode),
        preferredDays: scenario.preferredDays || ["ma", "di", "wo", "do", "vr"],
        createdAt: call.createdAt,
      };
      state.waitlist.unshift(waitItem);
      call.waitlistId = waitItem.id;
      call.status = "wachtlijst";
      logMessage(state, {
        channel: "sms",
        to: customer.phone,
        customerId: customer.id,
        subject: "Op de wachtlijst",
        body:
          "Dag " +
          customer.name.split(" ")[0] +
          ", uw agenda-aanvraag staat op onze slimme wachtlijst. " +
          "Zodra er een passend slot vrijkomt in " +
          districtName(scenario.postcode) +
          ", bellen of sms'en we u automatisch. — VakmanAI demo",
        at: call.createdAt,
      });
    }

    if (outcome === "offerte") {
      var quote = buildQuoteFromCall(state, call, customer, today);
      state.quotes.unshift(quote);
      call.quoteId = quote.id;
      call.status = "offerte";
      logMessage(state, {
        channel: "whatsapp",
        to: customer.phone,
        customerId: customer.id,
        subject: "Foto's badkamer / project",
        body:
          "Dag " +
          customer.name.split(" ")[0] +
          ", mag ik foto's van de huidige situatie via deze WhatsApp-link? " +
          "Dan maken we een gerichte offerte zonder uw dagplanning te belasten. — VakmanAI demo",
        at: call.createdAt,
      });
    }

    if (scenario.autoSchedule && proposal && state.settings.autoSchedule[scenario.urgency]) {
      var job = placeJobFromCall(state, call, proposal, "ai");
      call.jobId = job.id;
      call.status = "ingepland";
      call.outcome = "automatisch-ingepland";
      logMessage(state, {
        channel: "sms",
        to: customer.phone,
        customerId: customer.id,
        subject: "Afspraak bevestigd",
        body:
          "Dag " +
          customer.name.split(" ")[0] +
          ", uw afspraak staat op " +
          formatDateNl(proposal.date) +
          " om " +
          proposal.start +
          " in " +
          districtName(scenario.postcode) +
          ". — VakmanAI demo",
        at: call.createdAt,
      });
    }

    state.calls.unshift(call);
    logActivity(
      state,
      "AI nam gemiste oproep op: " + scenario.title + " (" + URGENCY_LABEL[scenario.urgency] + ").",
      today
    );
    return call;
  }

  function placeJobFromCall(state, call, slot, source) {
    var job = {
      id: uid("klus"),
      callId: call.id,
      customerId: call.customerId,
      customerName: call.customerName,
      title: call.title,
      urgency: call.urgency,
      date: slot.date,
      start: slot.start,
      durationMin: call.durationMin,
      postcode: call.postcode,
      district: call.district,
      address: call.address,
      travelMin: call.travelMin,
      parts: clone(call.parts),
      status: "gepland",
      source: source || "manueel",
    };
    state.jobs.push(job);
    return job;
  }

  function confirmCallInAgenda(state, callId, todayIso) {
    var call = findCall(state, callId);
    if (!call) throw new Error("Oproep niet gevonden");
    if (call.jobId) return findJob(state, call.jobId);
    var slot = call.proposal || nextFreeSlot(state, todayIso || state.today, call.urgency === "spoed");
    if (!slot) throw new Error("Geen vrij slot");
    var job = placeJobFromCall(state, call, slot, "bevestigd");
    call.jobId = job.id;
    call.status = "ingepland";
    call.proposal = slot;
    if (call.waitlistId) {
      state.waitlist = state.waitlist.filter(function (w) {
        return w.id !== call.waitlistId;
      });
    }
    var customer = findCustomer(state, call.customerId);
    logMessage(state, {
      channel: "sms",
      to: call.phone,
      customerId: call.customerId,
      subject: "Afspraak bevestigd",
      body:
        "Dag " +
        (customer ? customer.name.split(" ")[0] : "") +
        ", bevestigd: " +
        formatDateNl(slot.date) +
        " om " +
        slot.start +
        ". Tot dan. — VakmanAI demo",
    });
    logActivity(state, "Klus bevestigd in agenda: " + call.title, todayIso);
    return job;
  }

  function putCallOnWaitlist(state, callId) {
    var call = findCall(state, callId);
    if (!call) throw new Error("Oproep niet gevonden");
    if (call.waitlistId) return call;
    var item = {
      id: uid("wl"),
      callId: call.id,
      customerId: call.customerId,
      customerName: call.customerName,
      phone: call.phone,
      urgency: call.urgency,
      title: call.title,
      durationMin: call.durationMin,
      postcode: call.postcode,
      district: call.district,
      preferredDays: ["ma", "di", "wo", "do", "vr"],
      createdAt: call.createdAt,
    };
    state.waitlist.unshift(item);
    call.waitlistId = item.id;
    call.status = "wachtlijst";
    logActivity(state, call.customerName + " op de wachtlijst gezet.");
    return item;
  }

  function buildQuoteFromCall(state, call, customer, todayIso) {
    var vatRate = vatRateForCustomer(customer, todayIso || state.today);
    var lines = [
      { description: "Plaatsbezoek en opmeting", qty: 1, unit: "forfait", unitPrice: 0 },
      { description: call.title, qty: 1, unit: "project", unitPrice: call.urgency === "offerte" ? 8450 : 420 },
    ];
    var totals = lineTotals(lines, vatRate);
    return {
      id: uid("off"),
      number: "OFF-2026-" + String(100 + state.quotes.length + 1),
      callId: call.id,
      customerId: customer.id,
      customerName: customer.name,
      title: call.title,
      status: "concept",
      createdAt: todayIso || state.today,
      buildingYear: customer.buildingYear,
      vatRate: vatRate,
      vatNote: vatAttestText(customer, todayIso || state.today),
      lines: lines,
      subtotal: totals.subtotal,
      vat: totals.vat,
      total: totals.total,
      notes: "Gestructureerde offerte-aanvraag uit AI-intake. Timing en budget uit het gesprek.",
      timing: call.summary,
    };
  }

  function makeQuoteFromCall(state, callId, todayIso) {
    var call = findCall(state, callId);
    if (!call) throw new Error("Oproep niet gevonden");
    if (call.quoteId) {
      return state.quotes.find(function (q) {
        return q.id === call.quoteId;
      });
    }
    var customer = findCustomer(state, call.customerId);
    var quote = buildQuoteFromCall(state, call, customer, todayIso);
    state.quotes.unshift(quote);
    call.quoteId = quote.id;
    call.status = "offerte";
    logActivity(state, "Offerte-aanvraag klaargezet voor " + customer.name, todayIso);
    return quote;
  }

  function previewCustomerMessage(state, callId) {
    var call = findCall(state, callId);
    if (!call) throw new Error("Oproep niet gevonden");
    var first = call.customerName.split(" ")[0];
    if (call.urgency === "spoed") {
      return {
        channel: "sms",
        body:
          "Dag " +
          first +
          ", VakmanAI hier. Hou de hoofdkraan dicht. We stellen een spoedslot voor vandaag voor. " +
          "Antwoord JA om te bevestigen. (Demo)",
      };
    }
    if (call.urgency === "offerte") {
      return {
        channel: "whatsapp",
        body:
          "Dag " +
          first +
          ", dank voor uw offerte-aanvraag. Stuur gerust foto's via deze chat, dan werken we een voorstel uit. (Demo)",
      };
    }
    if (call.status === "wachtlijst") {
      return {
        channel: "sms",
        body:
          "Dag " +
          first +
          ", u staat op onze wachtlijst. We verwittigen u zodra een slot vrijkomt in " +
          call.district +
          ". (Demo)",
      };
    }
    return {
      channel: "sms",
      body:
        "Dag " +
        first +
        ", we hebben uw oproep goed ontvangen. Voorgesteld slot: " +
        (call.proposal ? formatDateNl(call.proposal.date) + " om " + call.proposal.start : "volgende beschikbaarheid") +
        ". (Demo)",
    };
  }

  function sendCustomerMessage(state, callId) {
    var preview = previewCustomerMessage(state, callId);
    var call = findCall(state, callId);
    return logMessage(state, {
      channel: preview.channel,
      to: call.phone,
      customerId: call.customerId,
      subject: "Bericht naar klant",
      body: preview.body,
    });
  }

  function scoreWaitlistItem(item, freedJob, todayIso) {
    var urgency = (URGENCY_RANK[item.urgency] || 1) * 22;
    var dist = distanceKm(freedJob.postcode, item.postcode);
    var proximity = Math.max(0, 36 - dist * 6);
    var durationFit = item.durationMin <= freedJob.durationMin + 15 ? 18 : 4;
    var dayNames = ["zo", "ma", "di", "wo", "do", "vr", "za"];
    var day = dayNames[parseDate(freedJob.date).getDay()];
    var preferred = (item.preferredDays || []).indexOf(day) >= 0 ? 24 : 0;
    var waitBonus = item.createdAt && item.createdAt.slice(0, 10) < todayIso ? 4 : 0;
    var score = Math.round(urgency + proximity + durationFit + preferred + waitBonus);
    return {
      score: score,
      distanceKm: dist,
      travelMin: travelMinutes(freedJob.postcode, item.postcode),
      breakdown: {
        urgentie: urgency,
        nabijheid: Math.round(proximity),
        duur: durationFit,
        voorkeurdag: preferred,
      },
    };
  }

  function rankWaitlist(state, freedJob, todayIso) {
    var busyCustomers = {};
    jobsOnDate(state, freedJob.date).forEach(function (job) {
      if (job.status === "gepland") busyCustomers[job.customerId] = true;
    });
    if (!state.jobs) busyCustomers = {};
    return state.waitlist
      .filter(function (item) {
        return item.customerId !== freedJob.customerId && !busyCustomers[item.customerId];
      })
      .map(function (item) {
        var scored = scoreWaitlistItem(item, freedJob, todayIso || state.today);
        return Object.assign({}, item, scored);
      })
      .sort(function (a, b) {
        return b.score - a.score;
      });
  }

  function freeSlotAndMatch(state, jobId, reason, todayIso) {
    var job = findJob(state, jobId);
    if (!job) throw new Error("Klus niet gevonden");
    if (job.status === "geannuleerd") throw new Error("Klus is al geannuleerd");

    job.status = reason === "vervroegd" ? "afgerond" : "geannuleerd";
    job.freedReason = reason || "geannuleerd";

    var ranked = rankWaitlist(state, job, todayIso || state.today);
    var best = ranked[0] || null;
    var offer = null;
    if (best) {
      offer = {
        id: uid("aanb"),
        waitlistId: best.id,
        jobTemplate: {
          date: job.date,
          start: job.start,
          durationMin: Math.min(best.durationMin, job.durationMin + 30),
        },
        customerId: best.customerId,
        customerName: best.customerName,
        phone: best.phone,
        title: best.title,
        urgency: best.urgency,
        postcode: best.postcode,
        district: best.district,
        score: best.score,
        distanceKm: best.distanceKm,
        travelMin: best.travelMin,
        breakdown: best.breakdown,
        status: "voorgesteld",
        freedJobId: job.id,
      };
      state.pendingOffer = offer;
      logMessage(state, {
        channel: "sms",
        to: best.phone,
        customerId: best.customerId,
        subject: "Vrijgekomen slot",
        body:
          "Dag " +
          best.customerName.split(" ")[0] +
          ", er is een slot vrijgekomen op " +
          formatDateNl(job.date) +
          " om " +
          job.start +
          ". Past dit voor u? Antwoord JA. (AI-wachtlijst, demo)",
      });
      logActivity(
        state,
        "Slot vrijgegeven. AI matcht " + best.customerName + " (score " + best.score + ") en sms't de klant.",
        todayIso
      );
    } else {
      state.pendingOffer = null;
      logActivity(state, "Slot vrijgegeven, wachtlijst is leeg.", todayIso);
    }

    var invoice = null;
    if (reason === "vervroegd") {
      invoice = createDraftInvoiceFromJob(state, job, todayIso);
    }
    return { job: job, ranked: ranked, offer: offer, invoice: invoice };
  }

  function cancelJob(state, jobId, todayIso) {
    return freeSlotAndMatch(state, jobId, "geannuleerd", todayIso);
  }

  function finishEarly(state, jobId, todayIso) {
    return freeSlotAndMatch(state, jobId, "vervroegd", todayIso);
  }

  function acceptWaitlistOffer(state, todayIso) {
    var offer = state.pendingOffer;
    if (!offer) throw new Error("Geen openstaand wachtlijstaanbod");
    var item = state.waitlist.find(function (w) {
      return w.id === offer.waitlistId;
    });
    var job = {
      id: uid("klus"),
      callId: item ? item.callId : null,
      customerId: offer.customerId,
      customerName: offer.customerName,
      title: offer.title,
      urgency: offer.urgency,
      date: offer.jobTemplate.date,
      start: offer.jobTemplate.start,
      durationMin: offer.jobTemplate.durationMin,
      postcode: offer.postcode,
      district: offer.district,
      address: offer.district,
      travelMin: offer.travelMin,
      parts: [],
      status: "gepland",
      source: "wachtlijst-ai",
    };
    state.jobs.push(job);
    state.waitlist = state.waitlist.filter(function (w) {
      return w.id !== offer.waitlistId;
    });
    offer.status = "aanvaard";
    var sms = logMessage(state, {
      channel: "sms",
      to: offer.phone,
      customerId: offer.customerId,
      subject: "Wachtlijst bevestigd",
      body:
        "Bevestigd: " +
        offer.customerName +
        " komt op " +
        formatDateNl(job.date) +
        " om " +
        job.start +
        ". Het gat in de agenda is opgevuld. (Demo)",
    });
    state.pendingOffer = null;
    logActivity(state, "Klant aanvaardde het vrijgekomen slot. Agenda opnieuw gevuld.", todayIso);
    return { job: job, sms: sms };
  }

  function declineWaitlistOffer(state) {
    if (!state.pendingOffer) return null;
    var declined = state.pendingOffer;
    declined.status = "geweigerd";
    state.waitlist = state.waitlist.filter(function (w) {
      return w.id !== declined.waitlistId;
    }).concat(
      state.waitlist.filter(function (w) {
        return w.id === declined.waitlistId;
      })
    );
    state.pendingOffer = null;
    logActivity(state, declined.customerName + " weigerde het slot. Item blijft onderaan de wachtlijst.");
    return declined;
  }

  function createDraftInvoiceFromJob(state, job, todayIso) {
    var existing = state.invoices.find(function (inv) {
      return inv.jobId === job.id;
    });
    if (existing) return existing;
    var customer = findCustomer(state, job.customerId);
    var vatRate = vatRateForCustomer(customer, todayIso || state.today);
    var hours = Math.round((job.durationMin / 60) * 100) / 100;
    var lines = [
      {
        description: "Voorrijkosten regio Antwerpen",
        qty: 1,
        unit: "forfait",
        unitPrice: state.settings.calloutFee,
      },
      {
        description: "Werkuren — " + job.title,
        qty: hours,
        unit: "uur",
        unitPrice: state.settings.hourlyRate,
      },
    ];
    (job.parts || []).forEach(function (part) {
      lines.push({
        description: part.name,
        qty: part.qty || 1,
        unit: "st",
        unitPrice: part.price || 0,
      });
    });
    if (job.urgency === "spoed") {
      lines.push({
        description: "Spoedtoeslag",
        qty: 1,
        unit: "forfait",
        unitPrice: state.settings.emergencySurcharge || 0,
      });
    }
    var totals = lineTotals(lines, vatRate);
    var invoice = {
      id: uid("fac"),
      number: "FAC-2026-" + String(200 + state.invoices.length + 1),
      jobId: job.id,
      customerId: job.customerId,
      customerName: job.customerName,
      address: (customer && customer.address) || job.address,
      postcode: job.postcode,
      district: job.district,
      status: "concept",
      issuedAt: todayIso || state.today,
      dueAt: addDays(todayIso || state.today, 14),
      buildingYear: customer ? customer.buildingYear : null,
      vatRate: vatRate,
      vatNote: vatAttestText(customer, todayIso || state.today),
      lines: lines,
      subtotal: totals.subtotal,
      vat: totals.vat,
      total: totals.total,
      reminders: [],
      source: "ai-concept",
    };
    state.invoices.unshift(invoice);
    logActivity(state, "Conceptfactuur " + invoice.number + " aangemaakt (" + Math.round(vatRate * 100) + "% btw).", todayIso);
    return invoice;
  }

  function completeJob(state, jobId, todayIso) {
    var job = findJob(state, jobId);
    if (!job) throw new Error("Klus niet gevonden");
    job.status = "afgerond";
    var invoice = createDraftInvoiceFromJob(state, job, todayIso);
    if (job.callId) {
      var call = findCall(state, job.callId);
      if (call) call.status = "afgerond";
    }
    var customer = findCustomer(state, job.customerId);
    if (customer) {
      customer.history = customer.history || [];
      customer.history.unshift({
        date: todayIso || state.today,
        title: job.title,
        result: "Afgerond — conceptfactuur " + invoice.number,
      });
    }
    return invoice;
  }

  function sendInvoice(state, invoiceId, todayIso) {
    var invoice = findInvoice(state, invoiceId);
    if (!invoice) throw new Error("Factuur niet gevonden");
    invoice.status = "verstuurd";
    invoice.sentAt = todayIso || state.today;
    var customer = findCustomer(state, invoice.customerId);
    logMessage(state, {
      channel: "email",
      to: customer ? customer.email : invoice.customerName,
      customerId: invoice.customerId,
      subject: "Factuur " + invoice.number,
      body: "Factuur " + invoice.number + " werd gesimuleerd verstuurd. Totaal " + euro(invoice.total) + ".",
    });
    logActivity(state, "Factuur " + invoice.number + " verstuurd (simulatie).", todayIso);
    return invoice;
  }

  function markInvoicePaid(state, invoiceId) {
    var invoice = findInvoice(state, invoiceId);
    if (!invoice) throw new Error("Factuur niet gevonden");
    invoice.status = "betaald";
    logActivity(state, "Factuur " + invoice.number + " gemarkeerd als betaald.");
    return invoice;
  }

  function reminderPreview(invoice, level) {
    var first = invoice.customerName.split(" ")[0];
    if (level === 2) {
      return {
        level: 2,
        title: "2e aanmaning",
        body:
          "Beste " +
          first +
          ",\n\nOndanks onze vorige herinnering staat factuur " +
          invoice.number +
          " van " +
          euro(invoice.total) +
          " nog open. Gelieve binnen 7 dagen te betalen om verdere stappen te vermijden.\n\n" +
          "Met vriendelijke groeten\n" +
          "VakmanAI demo — dit is een simulatie",
      };
    }
    return {
      level: 1,
      title: "1e vriendelijke herinnering",
      body:
        "Beste " +
        first +
        ",\n\nVriendelijke herinnering: factuur " +
        invoice.number +
          " met vervaldag " +
          formatDateNl(invoice.dueAt) +
        " (" +
        euro(invoice.total) +
        ") is nog niet betaald. " +
        "Wellicht is dit aan uw aandacht ontsnapt.\n\nMet vriendelijke groeten\nVakmanAI demo — simulatie",
    };
  }

  function sendReminder(state, invoiceId, level) {
    var invoice = findInvoice(state, invoiceId);
    if (!invoice) throw new Error("Factuur niet gevonden");
    if (invoice.status !== "vervallen" && invoice.status !== "verstuurd") {
      invoice.status = "vervallen";
    }
    var preview = reminderPreview(invoice, level || (invoice.reminders.length ? 2 : 1));
    invoice.reminders.push({
      level: preview.level,
      at: state.today,
      title: preview.title,
    });
    invoice.status = "vervallen";
    var customer = findCustomer(state, invoice.customerId);
    logMessage(state, {
      channel: "email",
      to: customer ? customer.email : invoice.customerName,
      customerId: invoice.customerId,
      subject: preview.title + " — " + invoice.number,
      body: preview.body,
    });
    logActivity(state, preview.title + " gesimuleerd voor " + invoice.number + ".");
    return preview;
  }

  function exportCsv(state) {
    var rows = [
      ["type", "nummer", "klant", "status", "datum", "excl_btw", "btw_tarief", "btw", "totaal", "postcode"],
    ];
    state.invoices.forEach(function (inv) {
      rows.push([
        "factuur",
        inv.number,
        inv.customerName,
        inv.status,
        inv.issuedAt,
        inv.subtotal,
        Math.round(inv.vatRate * 100) + "%",
        inv.vat,
        inv.total,
        inv.postcode,
      ]);
    });
    state.quotes.forEach(function (q) {
      rows.push([
        "offerte",
        q.number,
        q.customerName,
        q.status,
        q.createdAt,
        q.subtotal,
        Math.round(q.vatRate * 100) + "%",
        q.vat,
        q.total,
        "",
      ]);
    });
    return rows
      .map(function (row) {
        return row
          .map(function (cell) {
            var s = String(cell == null ? "" : cell);
            if (/[",\n;]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
            return s;
          })
          .join(";");
      })
      .join("\n");
  }

  function exportUbl(state, invoiceId) {
    var invoice = invoiceId ? findInvoice(state, invoiceId) : state.invoices[0];
    if (!invoice) throw new Error("Geen factuur voor UBL-export");
    var customer = findCustomer(state, invoice.customerId);
    var linesXml = invoice.lines
      .map(function (line, idx) {
        var lineTotal = Math.round(line.qty * line.unitPrice * 100) / 100;
        return (
          "    <cac:InvoiceLine>\n" +
          "      <cbc:ID>" +
          (idx + 1) +
          "</cbc:ID>\n" +
          "      <cbc:InvoicedQuantity unitCode=\"" +
          (line.unit === "uur" ? "HUR" : "C62") +
          "\">" +
          line.qty +
          "</cbc:InvoicedQuantity>\n" +
          "      <cbc:LineExtensionAmount currencyID=\"EUR\">" +
          lineTotal.toFixed(2) +
          "</cbc:LineExtensionAmount>\n" +
          "      <cac:Item><cbc:Name>" +
          escapeXml(line.description) +
          "</cbc:Name></cac:Item>\n" +
          "      <cac:Price><cbc:PriceAmount currencyID=\"EUR\">" +
          Number(line.unitPrice).toFixed(2) +
          "</cbc:PriceAmount></cac:Price>\n" +
          "    </cac:InvoiceLine>"
        );
      })
      .join("\n");

    return (
      "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
      "<Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\"\n" +
      "         xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\"\n" +
      "         xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\">\n" +
      "  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>\n" +
      "  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>\n" +
      "  <cbc:ID>" +
      escapeXml(invoice.number) +
      "</cbc:ID>\n" +
      "  <cbc:IssueDate>" +
      invoice.issuedAt +
      "</cbc:IssueDate>\n" +
      "  <cbc:DueDate>" +
      invoice.dueAt +
      "</cbc:DueDate>\n" +
      "  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>\n" +
      "  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>\n" +
      "  <cbc:Note>Demo / Simulatie — fictieve Peppol UBL preview voor VakmanAI</cbc:Note>\n" +
      "  <cac:AccountingSupplierParty><cac:Party>\n" +
      "    <cac:PartyName><cbc:Name>" +
      escapeXml(state.settings.companyName) +
      "</cbc:Name></cac:PartyName>\n" +
      "    <cac:PostalAddress><cbc:CityName>Deurne</cbc:CityName><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>\n" +
      "    <cac:PartyTaxScheme><cbc:CompanyID>" +
      escapeXml(state.settings.vatNumber) +
      "</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>\n" +
      "  </cac:Party></cac:AccountingSupplierParty>\n" +
      "  <cac:AccountingCustomerParty><cac:Party>\n" +
      "    <cac:PartyName><cbc:Name>" +
      escapeXml(invoice.customerName) +
      "</cbc:Name></cac:PartyName>\n" +
      "    <cac:PostalAddress><cbc:StreetName>" +
      escapeXml((customer && customer.address) || invoice.address || "") +
      "</cbc:StreetName><cbc:PostalZone>" +
      escapeXml(invoice.postcode || "") +
      "</cbc:PostalZone><cbc:CityName>" +
      escapeXml(invoice.district || "") +
      "</cbc:CityName></cac:PostalAddress>\n" +
      "  </cac:Party></cac:AccountingCustomerParty>\n" +
      "  <cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">" +
      invoice.vat.toFixed(2) +
      "</cbc:TaxAmount>\n" +
      "    <cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">" +
      invoice.subtotal.toFixed(2) +
      "</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">" +
      invoice.vat.toFixed(2) +
      "</cbc:TaxAmount>\n" +
      "      <cac:TaxCategory><cbc:Percent>" +
      Math.round(invoice.vatRate * 100) +
      "</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory>\n" +
      "    </cac:TaxSubtotal></cac:TaxTotal>\n" +
      "  <cac:LegalMonetaryTotal>\n" +
      "    <cbc:LineExtensionAmount currencyID=\"EUR\">" +
      invoice.subtotal.toFixed(2) +
      "</cbc:LineExtensionAmount>\n" +
      "    <cbc:TaxExclusiveAmount currencyID=\"EUR\">" +
      invoice.subtotal.toFixed(2) +
      "</cbc:TaxExclusiveAmount>\n" +
      "    <cbc:TaxInclusiveAmount currencyID=\"EUR\">" +
      invoice.total.toFixed(2) +
      "</cbc:TaxInclusiveAmount>\n" +
      "    <cbc:PayableAmount currencyID=\"EUR\">" +
      invoice.total.toFixed(2) +
      "</cbc:PayableAmount>\n" +
      "  </cac:LegalMonetaryTotal>\n" +
      linesXml +
      "\n</Invoice>\n"
    );
  }

  function escapeXml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function computeKpis(state) {
    var captured = state.calls.length;
    var auto = state.jobs.filter(function (j) {
      return j.source === "ai" || j.source === "wachtlijst-ai";
    }).length;
    var waitFilled = state.jobs.filter(function (j) {
      return j.source === "wachtlijst-ai";
    }).length;
    var openInvoices = state.invoices
      .filter(function (inv) {
        return inv.status === "concept" || inv.status === "verstuurd" || inv.status === "vervallen";
      })
      .reduce(function (sum, inv) {
        return sum + inv.total;
      }, 0);
    var savedMin = captured * 8 + auto * 12 + state.invoices.filter(function (i) { return i.source === "ai-concept"; }).length * 10;
    return {
      captured: captured,
      autoScheduled: auto,
      waitFilled: waitFilled,
      openBilling: Math.round(openInvoices * 100) / 100,
      savedMinutes: savedMin,
    };
  }

  function switchSector(state, sector, todayIso) {
    var next = createSeed(sector, todayIso || state.today);
    next.settings = Object.assign({}, next.settings, {
      hourlyRate: sectorCatalog(sector).settings.hourlyRate,
      calloutFee: sectorCatalog(sector).settings.calloutFee,
    });
    return next;
  }

  function updateSettings(state, patch) {
    Object.keys(patch || {}).forEach(function (key) {
      if (key === "autoSchedule") {
        state.settings.autoSchedule = Object.assign({}, state.settings.autoSchedule, patch.autoSchedule);
      } else {
        state.settings[key] = patch[key];
      }
    });
    return state.settings;
  }

  function searchCustomers(state, query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return state.customers.slice();
    return state.customers.filter(function (c) {
      return [c.name, c.address, c.district, c.postcode, c.device, c.phone]
        .join(" ")
        .toLowerCase()
        .indexOf(q) >= 0;
    });
  }

  function invoicesByStatus(state, status) {
    if (!status || status === "alle") return state.invoices.slice();
    return state.invoices.filter(function (inv) {
      return inv.status === status;
    });
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    URGENCY_LABEL: URGENCY_LABEL,
    DISTRICTS: DISTRICTS,
    isoDate: isoDate,
    addDays: addDays,
    mondayOf: mondayOf,
    formatDateNl: formatDateNl,
    formatShortDate: formatShortDate,
    euro: euro,
    uid: uid,
    clone: clone,
    districtName: districtName,
    distanceKm: distanceKm,
    travelMinutes: travelMinutes,
    dwellingAgeYears: dwellingAgeYears,
    vatRateForCustomer: vatRateForCustomer,
    vatAttestText: vatAttestText,
    lineTotals: lineTotals,
    createSeed: createSeed,
    memoryStorage: memoryStorage,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    findCustomer: findCustomer,
    findCall: findCall,
    findJob: findJob,
    findInvoice: findInvoice,
    jobsOnDate: jobsOnDate,
    dayIsFull: dayIsFull,
    nextFreeSlot: nextFreeSlot,
    simulateCall: simulateCall,
    confirmCallInAgenda: confirmCallInAgenda,
    putCallOnWaitlist: putCallOnWaitlist,
    makeQuoteFromCall: makeQuoteFromCall,
    previewCustomerMessage: previewCustomerMessage,
    sendCustomerMessage: sendCustomerMessage,
    rankWaitlist: rankWaitlist,
    cancelJob: cancelJob,
    finishEarly: finishEarly,
    acceptWaitlistOffer: acceptWaitlistOffer,
    declineWaitlistOffer: declineWaitlistOffer,
    completeJob: completeJob,
    sendInvoice: sendInvoice,
    markInvoicePaid: markInvoicePaid,
    reminderPreview: reminderPreview,
    sendReminder: sendReminder,
    exportCsv: exportCsv,
    exportUbl: exportUbl,
    computeKpis: computeKpis,
    switchSector: switchSector,
    updateSettings: updateSettings,
    searchCustomers: searchCustomers,
    invoicesByStatus: invoicesByStatus,
    sectorCatalog: sectorCatalog,
  };

  root.VakmanEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
