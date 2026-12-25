(function (root) {
  "use strict";

  var customers = [
    {
      id: "kl-marie",
      name: "Marie Peeters",
      phone: "0470 11 22 01",
      email: "marie.peeters.demo@example.be",
      address: "Turnhoutsebaan 214",
      postcode: "2100",
      district: "Deurne",
      buildingYear: 1968,
      privateDwelling: true,
      device: "Vaillant ecoTEC plus VC 256",
      history: [
        { date: "2025-11-12", title: "Jaarlijks onderhoud CV", result: "Brander gereinigd, 6% btw" },
        { date: "2024-03-02", title: "Expansievat bijgevuld", result: "Druk hersteld" },
      ],
      messages: [],
    },
    {
      id: "kl-jan",
      name: "Jan Vermeulen",
      phone: "0471 22 33 02",
      email: "jan.vermeulen.demo@example.be",
      address: "Statiestraat 88",
      postcode: "2600",
      district: "Berchem",
      buildingYear: 1994,
      privateDwelling: true,
      device: "Bulex Thema Condens",
      history: [{ date: "2025-09-18", title: "Driewegklep vervangen", result: "Warm water hersteld" }],
      messages: [],
    },
    {
      id: "kl-fatima",
      name: "Fatima El Amrani",
      phone: "0472 33 44 03",
      email: "fatima.elamrani.demo@example.be",
      address: "Turnhoutsebaan 401",
      postcode: "2140",
      district: "Borgerhout",
      buildingYear: 1952,
      privateDwelling: true,
      device: "Junkers Cerapur",
      history: [{ date: "2025-06-04", title: "Radiatorkraan lekte", result: "Kraan vervangen" }],
      messages: [],
    },
    {
      id: "kl-luc",
      name: "Luc De Smet",
      phone: "0473 44 55 04",
      email: "luc.desmet.demo@example.be",
      address: "Bist 19",
      postcode: "2610",
      district: "Wilrijk",
      buildingYear: 2018,
      privateDwelling: true,
      device: "Vaillant aroTHERM + uniTOWER",
      history: [{ date: "2026-01-20", title: "Warmtepomp storingscode", result: "Sensor nagekeken, 21% btw" }],
      messages: [],
    },
    {
      id: "kl-sofie",
      name: "Sofie Claes",
      phone: "0474 55 66 05",
      email: "sofie.claes.demo@example.be",
      address: "Bredabaan 612",
      postcode: "2170",
      district: "Merksem",
      buildingYear: 1985,
      privateDwelling: true,
      device: "Vaillant ecoTEC pro",
      history: [{ date: "2025-12-01", title: "Geen verwarming boven", result: "Ontlucht + pomp" }],
      messages: [],
    },
    {
      id: "kl-ahmed",
      name: "Ahmed Benali",
      phone: "0475 66 77 06",
      email: "ahmed.benali.demo@example.be",
      address: "Blancefloerlaan 151",
      postcode: "2050",
      district: "Linkeroever",
      buildingYear: 1979,
      privateDwelling: true,
      device: "Bosch Condens 2300",
      history: [{ date: "2025-08-22", title: "Sifon keuken vervangen", result: "Lek gedicht" }],
      messages: [],
    },
    {
      id: "kl-els",
      name: "Els Wouters",
      phone: "0476 77 88 07",
      email: "els.wouters.demo@example.be",
      address: "Lakborslei 77",
      postcode: "2100",
      district: "Deurne",
      buildingYear: 2001,
      privateDwelling: true,
      device: "Vaillant ecoTEC exclusive",
      history: [{ date: "2025-10-09", title: "Thermostaat gekoppeld", result: "OK" }],
      messages: [],
    },
    {
      id: "kl-pieter",
      name: "Pieter Janssens",
      phone: "0477 88 99 08",
      email: "pieter.janssens.demo@example.be",
      address: "Gitschotellei 140",
      postcode: "2600",
      district: "Berchem",
      buildingYear: 2019,
      privateDwelling: true,
      device: "Intergas Kombi Kompakt HRE",
      history: [{ date: "2026-02-11", title: "Nieuwe keukenkraan", result: "Geplaatst, 21% btw" }],
      messages: [],
    },
  ];

  function loodgieterScenarios() {
    return [
      {
        id: "burst-pipe",
        title: "Gesprongen leiding onder gootsteen",
        urgency: "spoed",
        urgencyScore: 96,
        durationMin: 90,
        postcode: "2100",
        address: "Van Dornestraat 42, 2100 Deurne",
        summary:
          "Water stroomt onder de gootsteen. AI checkte of de hoofdkraan dicht staat, gaf eerste-hulptip, schatte 90 min + koppelingen/flexibel en stelde een spoedslot voor.",
        firstAid: "Hoofdkraan dicht, emmers en handdoeken, geen elektrische toestellen in het water.",
        parts: [
          { name: "Knelfitting 15 mm", qty: 2, price: 6.4 },
          { name: "Flexibele aansluiting ½\"", qty: 1, price: 14.8 },
          { name: "Teflon + beugels", qty: 1, price: 4.2 },
        ],
        preferredDays: ["ma", "di", "wo", "do", "vr"],
        autoSchedule: false,
        customer: {
          id: "kl-nadia",
          name: "Nadia Vermeiren",
          phone: "0478 10 20 30",
          email: "nadia.vermeiren.demo@example.be",
          address: "Van Dornestraat 42",
          postcode: "2100",
          district: "Deurne",
          buildingYear: 1974,
          privateDwelling: true,
          device: "Geen ketelstoring — sanitair lek",
        },
        transcript: [
          { who: "ai", text: "Goeiedag, u spreekt met VakmanAI van de loodgieter. Ik zie een gemiste oproep. Waarmee kan ik helpen?" },
          { who: "klant", text: "Er springt water onder mijn gootsteen in Deurne, het loopt de kast in!" },
          { who: "ai", text: "Blijf kalm. Staat de hoofdkraan al dicht? Die zit meestal bij de watermeter." },
          { who: "klant", text: "Ja, mijn man heeft ze net dichtgedraaid. Het druppelt nog na." },
          { who: "ai", text: "Goed zo. Leg emmers en handdoeken, en gebruik geen elektrische toestellen in het water. Mag ik de postcode?" },
          { who: "klant", text: "2100 Deurne, Van Dornestraat 42." },
          { who: "ai", text: "Ik schat 90 minuten, met koppelingen en een flexibele aansluiting. Ik stel een spoedslot voor. De vakman bevestigt zo dadelijk." },
        ],
      },
      {
        id: "vaillant-f28",
        title: "Vaillant CV-ketel storing F.28, geen warm water",
        urgency: "dringend",
        urgencyScore: 82,
        durationMin: 75,
        postcode: "2600",
        address: "Driekoningenstraat 16, 2600 Berchem",
        summary:
          "Vaillant F.28, geen warm water. AI vroeg merk en foutcode, woning ouder dan 10 jaar (6% btw), adres 2600 Berchem, plant in een vrij slot.",
        firstAid: "Ketel niet blijven resetten. Noteer de foutcode en of de waterdruk onder 1 bar zit.",
        parts: [
          { name: "Ontstekingselektrode Vaillant", qty: 1, price: 38.5 },
          { name: "Dichting brander", qty: 1, price: 12.0 },
        ],
        preferredDays: ["ma", "di", "wo", "do", "vr"],
        autoSchedule: true,
        customer: {
          id: "kl-bram",
          name: "Bram Coppens",
          phone: "0479 20 30 40",
          email: "bram.coppens.demo@example.be",
          address: "Driekoningenstraat 16",
          postcode: "2600",
          district: "Berchem",
          buildingYear: 1988,
          privateDwelling: true,
          device: "Vaillant ecoTEC plus — F.28",
        },
        transcript: [
          { who: "ai", text: "Goeiedag, VakmanAI. U belde de loodgieter, ik neem de oproep over." },
          { who: "klant", text: "Mijn Vaillant-ketel geeft F.28 en we hebben geen warm water meer." },
          { who: "ai", text: "Dank u. F.28 wijst vaak op een ontstekingsprobleem. Heeft u de ketel al één keer gereset?" },
          { who: "klant", text: "Ja, hij valt na een minuut weer uit." },
          { who: "ai", text: "Niet blijven resetten. Wat is het bouwjaar van de woning, ongeveer?" },
          { who: "klant", text: "1988, Berchem, Driekoningenstraat 16." },
          { who: "ai", text: "Woning ouder dan 10 jaar: 6% btw is waarschijnlijk van toepassing. Ik zoek een vrij slot en plan dit als dringend in." },
        ],
      },
      {
        id: "leaking-tap",
        title: "Lekkende kraan & sifon vervangen",
        urgency: "standaard",
        urgencyScore: 48,
        durationMin: 60,
        postcode: "2610",
        address: "Jules Moretuslei 310, 2610 Wilrijk",
        summary:
          "Lekkende keukenkraan en oude sifon. Agenda vol: AI zet de klant op de slimme wachtlijst met voorkeursdagen en postcode 2610 Wilrijk.",
        firstAid: "Draai het hoekstopkraantje onder de spoelbak dicht als het lek toeneemt.",
        parts: [
          { name: "Sifon 1½\" met muurbuis", qty: 1, price: 18.9 },
          { name: "Keukenkraan cartouche", qty: 1, price: 27.5 },
        ],
        preferredDays: ["di", "do", "vr"],
        forceWaitlist: true,
        autoSchedule: false,
        customer: {
          id: "kl-lotte",
          name: "Lotte Aerts",
          phone: "0483 30 40 50",
          email: "lotte.aerts.demo@example.be",
          address: "Jules Moretuslei 310",
          postcode: "2610",
          district: "Wilrijk",
          buildingYear: 1999,
          privateDwelling: true,
          device: "Standaard keukeninstallatie",
        },
        transcript: [
          { who: "ai", text: "Goeiedag, VakmanAI van de loodgieter. Wat kan ik voor u noteren?" },
          { who: "klant", text: "De keukenkraan lekt al een tijd, en de sifon is groen uitgeslagen. Niets dringend." },
          { who: "ai", text: "Duidelijk, standaardklus. Welke dagen passen u, en wat is de postcode?" },
          { who: "klant", text: "Wilrijk, 2610. Liefst dinsdag of donderdag." },
          { who: "ai", text: "De agenda is vandaag vol. Ik zet u op de slimme wachtlijst met voorkeur di/do/vr. Zodra een slot vrijkomt in de buurt, verwittigen we u." },
        ],
      },
      {
        id: "bathroom-quote",
        title: "Offerte badkamerrenovatie",
        urgency: "offerte",
        urgencyScore: 34,
        durationMin: 0,
        postcode: "2140",
        address: "Kroonstraat 55, 2140 Borgerhout",
        summary:
          "Projectaanvraag badkamer. AI vroeg timing, budget en stuurde een WhatsApp-link voor foto's. Klaargezet als offerte, zonder de dagplanning te vervuilen.",
        firstAid: null,
        parts: [],
        preferredDays: [],
        autoSchedule: false,
        customer: {
          id: "kl-wim",
          name: "Wim Jacobs",
          phone: "0484 40 50 60",
          email: "wim.jacobs.demo@example.be",
          address: "Kroonstraat 55",
          postcode: "2140",
          district: "Borgerhout",
          buildingYear: 1961,
          privateDwelling: true,
          device: "Badkamer jaren '90",
        },
        transcript: [
          { who: "ai", text: "Goeiedag, VakmanAI. Belt u voor een storing of voor een project?" },
          { who: "klant", text: "We willen de badkamer laten vernieuwen. Geen lek, gewoon een offerte." },
          { who: "ai", text: "Prima. Welke timing heeft u in gedachten, en heeft u een richtbudget?" },
          { who: "klant", text: "Liefst in het voorjaar, budget rond 9.000 euro. Borgerhout." },
          { who: "ai", text: "Ik stuur een WhatsApp-link voor foto's van de huidige badkamer. De aanvraag komt als offerte klaar, zonder een spoedslot in te nemen." },
        ],
      },
    ];
  }

  function elektricienScenarios() {
    return [
      {
        id: "burst-pipe",
        title: "Differentieel springt telkens uit",
        urgency: "spoed",
        urgencyScore: 94,
        durationMin: 80,
        postcode: "2100",
        address: "Van Dornestraat 42, 2100 Deurne",
        summary: "Differentieel valt uit bij gebruik van oven. AI vraagt of de hoofdschakelaar veilig staat en plant spoed.",
        firstAid: "Raak geen blootliggende draden. Zet de hoofdschakelaar uit bij brandgeur.",
        parts: [{ name: "Differentieel 40A 30mA", qty: 1, price: 62 }],
        preferredDays: ["ma", "di", "wo", "do", "vr"],
        autoSchedule: false,
        customer: {
          id: "kl-nadia",
          name: "Nadia Vermeiren",
          phone: "0478 10 20 30",
          email: "nadia.vermeiren.demo@example.be",
          address: "Van Dornestraat 42",
          postcode: "2100",
          district: "Deurne",
          buildingYear: 1974,
          privateDwelling: true,
          device: "Bord met oude differentieel",
        },
        transcript: [
          { who: "ai", text: "Goeiedag, VakmanAI van de elektricien. Wat is er aan de hand?" },
          { who: "klant", text: "De differentieel springt uit als de oven aangaat." },
          { who: "ai", text: "Is er brandgeur of vonken? Zo ja, hoofdschakelaar uit. Postcode?" },
          { who: "klant", text: "Geen geur, 2100 Deurne." },
          { who: "ai", text: "Ik zet dit als spoed. Mogelijke oorzaak: vocht of defecte differentieel." },
        ],
      },
      {
        id: "vaillant-f28",
        title: "Laadpaal start niet — foutcode",
        urgency: "dringend",
        urgencyScore: 78,
        durationMin: 70,
        postcode: "2600",
        address: "Driekoningenstraat 16, 2600 Berchem",
        summary: "Laadpaal weigert. AI vraagt merk, foutcode en of de kring apart beveiligd is.",
        firstAid: "Haal de laadkabel uit de wagen en zet de laadpaal 1 minuut stroomloos.",
        parts: [{ name: "Laadpaal communicatiemodule", qty: 1, price: 145 }],
        preferredDays: ["ma", "di", "wo"],
        autoSchedule: true,
        customer: {
          id: "kl-bram",
          name: "Bram Coppens",
          phone: "0479 20 30 40",
          email: "bram.coppens.demo@example.be",
          address: "Driekoningenstraat 16",
          postcode: "2600",
          district: "Berchem",
          buildingYear: 1988,
          privateDwelling: true,
          device: "Alfen Eve Single",
        },
        transcript: [
          { who: "ai", text: "VakmanAI elektricien. Welk merk laadpaal, en welke melding ziet u?" },
          { who: "klant", text: "Alfen, hij blijft op rood. Berchem." },
          { who: "ai", text: "Ik plan een dringend nazicht in een vrij slot." },
        ],
      },
      {
        id: "leaking-tap",
        title: "Extra stopcontact bureau",
        urgency: "standaard",
        urgencyScore: 40,
        durationMin: 60,
        postcode: "2610",
        address: "Jules Moretuslei 310, 2610 Wilrijk",
        summary: "Extra stopcontact, geen storing. Agenda vol → wachtlijst.",
        firstAid: null,
        parts: [{ name: "Inbouwdoos + stopcontact", qty: 1, price: 18 }],
        preferredDays: ["do", "vr"],
        forceWaitlist: true,
        autoSchedule: false,
        customer: {
          id: "kl-lotte",
          name: "Lotte Aerts",
          phone: "0483 30 40 50",
          email: "lotte.aerts.demo@example.be",
          address: "Jules Moretuslei 310",
          postcode: "2610",
          district: "Wilrijk",
          buildingYear: 1999,
          privateDwelling: true,
          device: "Huishoudelijk bord 230V",
        },
        transcript: [
          { who: "ai", text: "VakmanAI. Gaat het om een storing of extra werk?" },
          { who: "klant", text: "Extra stopcontact in het bureau, Wilrijk, geen haast." },
          { who: "ai", text: "Agenda vol. U komt op de wachtlijst met uw voorkeursdagen." },
        ],
      },
      {
        id: "bathroom-quote",
        title: "Offerte AREI-keuring + bordvernieuwing",
        urgency: "offerte",
        urgencyScore: 30,
        durationMin: 0,
        postcode: "2140",
        address: "Kroonstraat 55, 2140 Borgerhout",
        summary: "Project: elektrisch bord vernieuwen. AI vraagt foto's van het bord via WhatsApp.",
        firstAid: null,
        parts: [],
        preferredDays: [],
        autoSchedule: false,
        customer: {
          id: "kl-wim",
          name: "Wim Jacobs",
          phone: "0484 40 50 60",
          email: "wim.jacobs.demo@example.be",
          address: "Kroonstraat 55",
          postcode: "2140",
          district: "Borgerhout",
          buildingYear: 1961,
          privateDwelling: true,
          device: "Oud bord zonder differentieel 30mA",
        },
        transcript: [
          { who: "ai", text: "Belt u voor een keuring of een verbouwing?" },
          { who: "klant", text: "Offerte om het bord te vernieuwen voor verkoop." },
          { who: "ai", text: "Mag ik foto's van het bord via WhatsApp? Dan zetten we een offerte klaar." },
        ],
      },
    ];
  }

  function hvacScenarios() {
    return [
      {
        id: "burst-pipe",
        title: "Warmtepomp valt uit bij vorst",
        urgency: "spoed",
        urgencyScore: 93,
        durationMin: 90,
        postcode: "2100",
        address: "Van Dornestraat 42, 2100 Deurne",
        summary: "Warmtepomp in storing bij vriesweer. AI vraagt foutcode en of er elektrische bijverwarming is.",
        firstAid: "Zet de noodverwarming aan indien aanwezig. Noteer de foutcode op het display.",
        parts: [{ name: "Ontdooisensor", qty: 1, price: 54 }],
        preferredDays: ["ma", "di", "wo", "do", "vr"],
        autoSchedule: false,
        customer: {
          id: "kl-nadia",
          name: "Nadia Vermeiren",
          phone: "0478 10 20 30",
          email: "nadia.vermeiren.demo@example.be",
          address: "Van Dornestraat 42",
          postcode: "2100",
          district: "Deurne",
          buildingYear: 1974,
          privateDwelling: true,
          device: "Daikin Altherma 3",
        },
        transcript: [
          { who: "ai", text: "VakmanAI HVAC. Is er nog verwarming in huis?" },
          { who: "klant", text: "Warmtepomp in alarm, binnen 14 graden, Deurne." },
          { who: "ai", text: "Spoed. Welke foutcode staat er? Ik stel een spoedslot voor." },
        ],
      },
      {
        id: "vaillant-f28",
        title: "Airco blaast lauw — F-gas check",
        urgency: "dringend",
        urgencyScore: 76,
        durationMin: 80,
        postcode: "2600",
        address: "Driekoningenstraat 16, 2600 Berchem",
        summary: "Split-airco koelt onvoldoende. AI vraagt merk en of er ijsvorming is.",
        firstAid: "Toestel uitzetten bij sissend geluid of oliesporen.",
        parts: [{ name: "Lekdetectie + bijvulling (demo)", qty: 1, price: 95 }],
        preferredDays: ["ma", "wo"],
        autoSchedule: true,
        customer: {
          id: "kl-bram",
          name: "Bram Coppens",
          phone: "0479 20 30 40",
          email: "bram.coppens.demo@example.be",
          address: "Driekoningenstraat 16",
          postcode: "2600",
          district: "Berchem",
          buildingYear: 1988,
          privateDwelling: true,
          device: "Mitsubishi MSZ-LN",
        },
        transcript: [
          { who: "ai", text: "VakmanAI HVAC. Koelt de airco nog een beetje?" },
          { who: "klant", text: "Hij blaast lauw, Berchem, Mitsubishi." },
          { who: "ai", text: "Dringend nazicht, mogelijk koudemiddel. Ik plan een vrij slot." },
        ],
      },
      {
        id: "leaking-tap",
        title: "Ventilatie maakt lawaai",
        urgency: "standaard",
        urgencyScore: 42,
        durationMin: 50,
        postcode: "2610",
        address: "Jules Moretuslei 310, 2610 Wilrijk",
        summary: "Systeem C ventilatie zoemt. Geen comfortverlies acuut → wachtlijst.",
        firstAid: null,
        parts: [{ name: "Filterset ventilatie", qty: 1, price: 29 }],
        preferredDays: ["vr"],
        forceWaitlist: true,
        autoSchedule: false,
        customer: {
          id: "kl-lotte",
          name: "Lotte Aerts",
          phone: "0483 30 40 50",
          email: "lotte.aerts.demo@example.be",
          address: "Jules Moretuslei 310",
          postcode: "2610",
          district: "Wilrijk",
          buildingYear: 1999,
          privateDwelling: true,
          device: "Ventilatie unit C+",
        },
        transcript: [
          { who: "ai", text: "VakmanAI. Is er vocht of enkel lawaai?" },
          { who: "klant", text: "Enkel lawaai, Wilrijk, geen haast." },
          { who: "ai", text: "Ik zet u op de wachtlijst." },
        ],
      },
      {
        id: "bathroom-quote",
        title: "Offerte hybride warmtepomp",
        urgency: "offerte",
        urgencyScore: 32,
        durationMin: 0,
        postcode: "2140",
        address: "Kroonstraat 55, 2140 Borgerhout",
        summary: "Project hybride warmtepomp. AI vraagt EPC, timing en foto's van de stookplaats.",
        firstAid: null,
        parts: [],
        preferredDays: [],
        autoSchedule: false,
        customer: {
          id: "kl-wim",
          name: "Wim Jacobs",
          phone: "0484 40 50 60",
          email: "wim.jacobs.demo@example.be",
          address: "Kroonstraat 55",
          postcode: "2140",
          district: "Borgerhout",
          buildingYear: 1961,
          privateDwelling: true,
          device: "Gascondensatie 2009",
        },
        transcript: [
          { who: "ai", text: "Gaat het om een offerte voor een warmtepomp?" },
          { who: "klant", text: "Ja, hybride, Borgerhout, liefst dit jaar." },
          { who: "ai", text: "Stuur foto's van de stookplaats via WhatsApp. Offerte komt klaar zonder dagplanning." },
        ],
      },
    ];
  }

  var sectors = {
    loodgieter: {
      id: "loodgieter",
      label: "Loodgieter",
      subtitle: "Sanitair & Verwarming",
      settings: {
        companyName: "Demo Loodgieterij Deurne",
        vatNumber: "BE 0123.456.789",
        hourlyRate: 68,
        calloutFee: 45,
        emergencySurcharge: 35,
        workStart: "07:30",
        workEnd: "18:00",
        region: "Antwerpen: Deurne, Berchem, Borgerhout, Wilrijk, Merksem, Linkeroever",
        postcodes: ["2100", "2600", "2140", "2610", "2170", "2050"],
        slots: ["08:00", "09:30", "11:00", "13:00", "14:30", "16:00"],
        autoSchedule: { spoed: false, dringend: true, standaard: false, offerte: false },
        forwardAfterSec: 15,
      },
      intakeQuestions: [
        "Staat de hoofdkraan dicht?",
        "Merk en foutcode van de ketel?",
        "Bouwjaar van de woning (6% vs 21% btw)?",
        "Postcode en voorkeursdagen?",
      ],
      scenarios: loodgieterScenarios(),
    },
    elektricien: {
      id: "elektricien",
      label: "Elektricien",
      subtitle: "Storingen, laadpalen & AREI",
      settings: {
        companyName: "Demo Elektro Berchem",
        vatNumber: "BE 0123.456.789",
        hourlyRate: 72,
        calloutFee: 49,
        emergencySurcharge: 40,
        workStart: "07:30",
        workEnd: "18:00",
        region: "Antwerpen: Deurne, Berchem, Borgerhout, Wilrijk, Merksem, Linkeroever",
        postcodes: ["2100", "2600", "2140", "2610", "2170", "2050"],
        slots: ["08:00", "09:30", "11:00", "13:00", "14:30", "16:00"],
        autoSchedule: { spoed: false, dringend: true, standaard: false, offerte: false },
        forwardAfterSec: 15,
      },
      intakeQuestions: [
        "Is er brandgeur of vonken? Hoofdschakelaar uit?",
        "Springt de differentieel uit, en welke kring valt weg?",
        "Merk en foutcode laadpaal?",
        "Foto van het bord voor AREI/offerte?",
      ],
      scenarios: elektricienScenarios(),
    },
    hvac: {
      id: "hvac",
      label: "HVAC",
      subtitle: "Warmtepomp, ventilatie & airco",
      settings: {
        companyName: "Demo Klimaat Wilrijk",
        vatNumber: "BE 0123.456.789",
        hourlyRate: 75,
        calloutFee: 55,
        emergencySurcharge: 45,
        workStart: "07:30",
        workEnd: "18:00",
        region: "Antwerpen: Deurne, Berchem, Borgerhout, Wilrijk, Merksem, Linkeroever",
        postcodes: ["2100", "2600", "2140", "2610", "2170", "2050"],
        slots: ["08:00", "09:30", "11:00", "13:00", "14:30", "16:00"],
        autoSchedule: { spoed: false, dringend: true, standaard: false, offerte: false },
        forwardAfterSec: 15,
      },
      intakeQuestions: [
        "Foutcode warmtepomp of airco?",
        "Is er nog vorstbeveiliging / bijverwarming?",
        "Ijs, lek of sissend geluid?",
        "Foto stookplaats voor projectofferte?",
      ],
      scenarios: hvacScenarios(),
    },
  };

  function seedJobs(monday, todayIso, sector) {
    var titles = {
      loodgieter: [
        "Onderhoud Vaillant — Marie Peeters",
        "Lekkende radiatorkraan",
        "Ontstoppen keukenafvoer",
        "Sifon badkamer",
        "Drukvat controleren",
        "Kraanwerk toilet",
      ],
      elektricien: [
        "Nazicht differentieel",
        "Spotjes keuken",
        "Laadpaal periodiek",
        "Stopcontact tuin",
        "Bord labeling",
        "Belinstallatie",
      ],
      hvac: [
        "Onderhoud warmtepomp",
        "Filters ventilatie",
        "Airco reinigen",
        "Expansievat HVAC",
        "Thermostaat koppelen",
        "Condensafvoer",
      ],
    };
    var t = titles[sector] || titles.loodgieter;
    function sampleTitle(sec) {
      var cat = sectors[sec] || sectors.loodgieter;
      return cat.scenarios[1].title;
    }
    var jobs = [
      job("klus-seed-1", "kl-marie", "Marie Peeters", t[0], "standaard", todayIso, "08:00", 90, "2100", "Deurne", "gepland", "seed"),
      job("klus-seed-2", "kl-els", "Els Wouters", t[1], "standaard", todayIso, "09:30", 60, "2100", "Deurne", "gepland", "seed"),
      job("klus-seed-3", "kl-jan", "Jan Vermeulen", sampleTitle(sector), "dringend", todayIso, "11:00", 75, "2600", "Berchem", "gepland", "ai"),
      job("klus-seed-4", "kl-luc", "Luc De Smet", t[4], "standaard", todayIso, "13:00", 70, "2610", "Wilrijk", "gepland", "seed"),
      job("klus-seed-5", "kl-pieter", "Pieter Janssens", t[3], "standaard", todayIso, "14:30", 60, "2600", "Berchem", "gepland", "seed"),
      job("klus-seed-6", "kl-marie", "Marie Peeters", t[5], "standaard", todayIso, "16:00", 50, "2100", "Deurne", "gepland", "seed"),
      job("klus-seed-7", "kl-ahmed", "Ahmed Benali", t[0], "standaard", add(monday, 0), "08:00", 90, "2050", "Linkeroever", "gepland", "seed"),
      job("klus-seed-8", "kl-fatima", "Fatima El Amrani", t[1], "standaard", add(monday, 1), "09:30", 60, "2140", "Borgerhout", "gepland", "seed"),
      job("klus-seed-9", "kl-sofie", "Sofie Claes", t[2], "standaard", add(monday, 2), "11:00", 75, "2170", "Merksem", "gepland", "seed"),
      job("klus-seed-10", "kl-jan", "Jan Vermeulen", t[4], "standaard", add(monday, 3), "13:00", 60, "2600", "Berchem", "gepland", "seed"),
    ];
    return jobs.filter(function (item, index, arr) {
      return arr.findIndex(function (other) {
        return other.date === item.date && other.start === item.start;
      }) === index;
    });
  }

  function add(iso, days) {
    var p = iso.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + days);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function job(id, customerId, customerName, title, urgency, date, start, durationMin, postcode, district, status, source) {
    return {
      id: id,
      callId: null,
      customerId: customerId,
      customerName: customerName,
      title: title,
      urgency: urgency,
      date: date,
      start: start,
      durationMin: durationMin,
      postcode: postcode,
      district: district,
      address: district,
      travelMin: 12,
      parts: [{ name: "Klein materiaal", qty: 1, price: 12.5 }],
      status: status,
      source: source,
    };
  }

  function seedWaitlist(sector) {
    var items = {
      loodgieter: [
        wait("wl-1", "kl-fatima", "Fatima El Amrani", "0472 33 44 03", "dringend", "Radiator blijft koud", 70, "2140", "Borgerhout", ["ma", "di", "wo"]),
        wait("wl-2", "kl-ahmed", "Ahmed Benali", "0475 66 77 06", "standaard", "Traag aflopende douche", 50, "2050", "Linkeroever", ["do", "vr"]),
        wait("wl-3", "kl-sofie", "Sofie Claes", "0474 55 66 05", "standaard", "Buitenkraan winterklaar", 40, "2170", "Merksem", ["vr"]),
      ],
      elektricien: [
        wait("wl-1", "kl-fatima", "Fatima El Amrani", "0472 33 44 03", "dringend", "Keukenkring valt uit", 70, "2140", "Borgerhout", ["ma", "di"]),
        wait("wl-2", "kl-ahmed", "Ahmed Benali", "0475 66 77 06", "standaard", "Tuinverlichting", 50, "2050", "Linkeroever", ["do", "vr"]),
      ],
      hvac: [
        wait("wl-1", "kl-fatima", "Fatima El Amrani", "0472 33 44 03", "dringend", "Ventilatie alarm filter", 60, "2140", "Borgerhout", ["ma", "wo"]),
        wait("wl-2", "kl-ahmed", "Ahmed Benali", "0475 66 77 06", "standaard", "Airco onderhoud", 55, "2050", "Linkeroever", ["vr"]),
      ],
    };
    return items[sector] || items.loodgieter;
  }

  function wait(id, customerId, customerName, phone, urgency, title, durationMin, postcode, district, preferredDays) {
    return {
      id: id,
      callId: null,
      customerId: customerId,
      customerName: customerName,
      phone: phone,
      urgency: urgency,
      title: title,
      durationMin: durationMin,
      postcode: postcode,
      district: district,
      preferredDays: preferredDays,
      createdAt: "2026-12-20T09:00:00",
    };
  }

  function seedInvoices(monday, todayIso, sector, customerList) {
    var marie = customerList[0];
    var luc = customerList[3];
    var jan = customerList[1];
    var pieter = customerList[7];
    return [
      invoice("fac-concept", "FAC-2026-118", marie, "concept", add(todayIso, -1), add(todayIso, 13), 0.06, sector, "Onderhoud CV"),
      invoice("fac-sent", "FAC-2026-114", jan, "verstuurd", add(todayIso, -6), add(todayIso, 8), 0.06, sector, "Driewegklep"),
      invoice("fac-late", "FAC-2026-101", marie, "vervallen", add(todayIso, -28), add(todayIso, -14), 0.06, sector, "Expansievat"),
      invoice("fac-paid", "FAC-2026-097", luc, "betaald", add(todayIso, -20), add(todayIso, -6), 0.21, sector, "Warmtepomp nazicht"),
      invoice("fac-young", "FAC-2026-121", pieter, "concept", todayIso, add(todayIso, 14), 0.21, sector, "Keukenkraan geplaatst"),
    ];
  }

  function invoice(id, number, customer, status, issuedAt, dueAt, vatRate, sector, title) {
    var hourly = sector === "hvac" ? 75 : sector === "elektricien" ? 72 : 68;
    var lines = [
      { description: "Voorrijkosten", qty: 1, unit: "forfait", unitPrice: 45 },
      { description: "Werkuren — " + title, qty: 1.5, unit: "uur", unitPrice: hourly },
      { description: "Klein materiaal", qty: 1, unit: "st", unitPrice: 18.5 },
    ];
    var subtotal = 45 + 1.5 * hourly + 18.5;
    var vat = Math.round(subtotal * vatRate * 100) / 100;
    return {
      id: id,
      number: number,
      jobId: null,
      customerId: customer.id,
      customerName: customer.name,
      address: customer.address,
      postcode: customer.postcode,
      district: customer.district,
      status: status,
      issuedAt: issuedAt,
      dueAt: dueAt,
      buildingYear: customer.buildingYear,
      vatRate: vatRate,
      vatNote:
        vatRate === 0.06
          ? "6% btw — privéwoning ouder dan 10 jaar (bouwjaar " + customer.buildingYear + "). Attest bewaren."
          : "21% btw — woning van 10 jaar of jonger (bouwjaar " + customer.buildingYear + ").",
      lines: lines,
      subtotal: Math.round(subtotal * 100) / 100,
      vat: vat,
      total: Math.round((subtotal + vat) * 100) / 100,
      reminders: status === "vervallen" ? [] : [],
      source: "seed",
    };
  }

  function seedQuotes(todayIso, sector) {
    return [
      {
        id: "off-seed-1",
        number: "OFF-2026-044",
        callId: null,
        customerId: "kl-els",
        customerName: "Els Wouters",
        title: sector === "loodgieter" ? "Renovatie douche Deurne" : "Projectofferte " + sector,
        status: "concept",
        createdAt: todayIso,
        buildingYear: 2001,
        vatRate: 0.06,
        vatNote: "6% btw — woning 2001, ouder dan 10 jaar in 2026.",
        lines: [{ description: "Richtprijs project", qty: 1, unit: "project", unitPrice: 6200 }],
        subtotal: 6200,
        vat: 372,
        total: 6572,
        notes: "Demo-offerte, fictief bedrag.",
        timing: "Voorjaar",
      },
    ];
  }

  function seedCalls(monday, todayIso, sector) {
    var cat = sectors[sector] || sectors.loodgieter;
    var sample = cat.scenarios[1];
    return [
      {
        id: "opr-seed-1",
        scenarioId: sample.id,
        customerId: "kl-jan",
        customerName: "Jan Vermeulen",
        phone: "0471 22 33 02",
        urgency: "dringend",
        urgencyScore: 80,
        title: sample.title,
        summary: "Eerder vandaag opgevangen door VakmanAI. Demotranscript beschikbaar.",
        transcript: sample.transcript,
        durationMin: sample.durationMin,
        parts: sample.parts,
        postcode: "2600",
        district: "Berchem",
        address: "Statiestraat 88, 2600 Berchem",
        distanceKm: 3.1,
        travelMin: 12,
        fromPostcode: "2100",
        firstAid: sample.firstAid,
        outcome: "automatisch-ingepland",
        proposal: { date: todayIso, start: "11:00" },
        status: "ingepland",
        jobId: "klus-seed-3",
        createdAt: todayIso + "T07:18:00",
        simulated: true,
      },
    ];
  }

  function seedMessages(todayIso) {
    return [
      {
        id: "msg-seed-1",
        channel: "sms",
        to: "0471 22 33 02",
        customerId: "kl-jan",
        subject: "Afspraak bevestigd",
        body: "Dag Jan, uw afspraak staat vandaag om 11:00 in Berchem. — VakmanAI demo",
        at: todayIso + "T07:19:00",
        simulated: true,
      },
    ];
  }

  root.VakmanData = {
    customers: customers,
    sectors: sectors,
    seedJobs: seedJobs,
    seedWaitlist: seedWaitlist,
    seedInvoices: seedInvoices,
    seedQuotes: seedQuotes,
    seedCalls: seedCalls,
    seedMessages: seedMessages,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = root.VakmanData;
})(typeof globalThis !== "undefined" ? globalThis : this);
