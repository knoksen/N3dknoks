export const buildings = [
  {
    id: 'nidaros', name: 'Nidarosdomen', loc: 'Trondheim', tag: 'Gotikk / Middelalder',
    cam: [-54, 29, 54], target: [0, 14, 0], inCam: [-19, 4.2, 0], inTarget: [15, 6.5, 0],
    inStyle: { h: 18, floorCol: 0x3b3f44, wallCol: 0x626a73, colCol: 0x7a838c, windowCol: 0x3c6fe8, lightCol: 0xffd08a },
    loads: { roofSlope: 45, ce: 0.9, ct: 1, roof: { position: [-10, 20, 0], width: 30, depth: 18 } },
    tabs: {
      overview: '<h3>Historie & Arkitektur</h3><p>Norges nasjonalhelligdom i kleberstein. Nå med strebebuer langs skipet, gesimser på vestfronten, kors på hovedtårnet, lanterne på Oktogonen og gotiske ribbebuer i interiøret.</p>',
      struct: '<h3>Bæresystem & Statikk</h3><p>Gotiske spissbuer, ribbehvelv og utvendige strebebuer leder skjær- og trykkrefter ut i bakken. Bratte kobbertak hindrer tunge snølaster.</p>',
      energy: '<h3>Termisk masse & Fukt</h3><p>Tykke klebersteinsmurer gir jevn temperatur og naturlig fuktbuffer gjennom kalkmørtelfugene.</p>',
      research: '<h3>Kortsiktig (1–3 år)</h3><p>Digital tvilling med fukt- og sprekksensorer.</p><h3>Langsiktig (5–20 år)</h3><p>Lavkarbon kalk- og steinkompositter.</p>'
    },
    hotspots: {
      exterior: [
        { name: 'Strebebue', position: [-10, 11.5, 9.6], cameraOffset: [8, 5, 10], tab: 'struct', description: 'Strebebuen overfører sidekrefter fra skipets hvelv til en ytre støtte og videre ned i grunnen.' },
        { name: 'Rosevindu', position: [-28.5, 14.5, 0], markerOffset: [0, 0, 10], cameraOffset: [-10, 4, 9], tab: 'energy', description: 'Glassfeltet slipper dagslys inn gjennom den tykke vestveggen. Blyinnfatningen deler vinduet i mindre felt.' },
        { name: 'Oktogonen', position: [29, 15, 0], markerOffset: [-7, 0, -6], cameraOffset: [11, 6, 10], tab: 'struct', description: 'Det åttekantede koret samler murverkets trykkrefter i hjørnene og bærer det overliggende taket.' }
      ],
      interior: [
        { name: 'Knippesøyle', position: [2.2, 9, -5.2], cameraOffset: [5, 3, 7], tab: 'struct', description: 'Søylene støtter ribbebuenes last og fører kreftene ned til gulvet.' },
        { name: 'Ribbehvelv', position: [0, 10.5, 0], cameraOffset: [6, 4, 8], tab: 'struct', description: 'Ribbene konsentrerer hvelvlastene langs bestemte linjer og overfører dem til søylene.' },
        { name: 'Alter og gullkors', position: [14, 5.4, 0], cameraOffset: [4, 2, 7], tab: 'research', description: 'Alteret og korset er plassert i korets akse. Den tydelige plasseringen gjør korets romlige hierarki lesbart.' }
      ]
    },

  },
  {
    id: 'borgund', name: 'Borgund stavkirke', loc: 'Lærdal', tag: 'Middelalder / Tre',
    cam: [28, 17, 34], target: [0, 9, 0], inCam: [-15, 3.5, 0], inTarget: [12, 5.5, 0],
    inStyle: { h: 14, floorCol: 0x2c1b10, wallCol: 0x3b2416, colCol: 0x4f311f, windowCol: 0xffaa44, lightCol: 0xff9933 },
    loads: { roofSlope: 45, ce: 1, ct: 1, roof: { position: [0, 19, 0], width: 18, depth: 14 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Bygget ca. 1180 i malmfuru med svalgang, fire trappete taknivåer, apsis og dragehoder på mønekammene.</p>',
      struct: '<h3>Bæresystem</h3><p>Stående trestaver låst med sviller og andreaskors i tre – uten lim.</p>',
      energy: '<h3>Materialfysikk</h3><p>Tjærebredd malmfuru og svalgang mot slagregn.</p>',
      research: '<h3>Forskning</h3><p>Limfrie, demonterbare tre-i-tre-koblinger i BIM.</p>'
    },
    hotspots: {
      exterior: [
        { name: 'Svalgang', position: [0, 3.2, 8.2], cameraOffset: [7, 4, 10], tab: 'energy', description: 'Svalgangen skjermer veggen mot slagregn og gir treverket lufting slik at fukt kan tørke ut.' },
        { name: 'Dragehode', position: [5.8, 14.5, 0], cameraOffset: [7, 4, 8], tab: 'overview', description: 'Dragehodet på mønekammen er et utskåret treornament som markerer stavkirkens karakteristiske taksilhuett.' },
        { name: 'Takoppbygging', position: [0, 18, 4], cameraOffset: [8, 5, 10], tab: 'struct', description: 'De avtrappede takkonstruksjonene fordeler egenlast gjennom sperrer og staver ned til svillene.' }
      ],
      interior: [
        { name: 'Stav og knippe', position: [8.2, 7, -5.2], cameraOffset: [5, 3, 7], tab: 'struct', description: 'Stavene fører taklasten ned til svillene, mens tverrbånd og knippeverk stabiliserer rammen.' },
        { name: 'Takbæring', position: [9, 8.8, 0], cameraOffset: [6, 4, 8], tab: 'struct', description: 'Den synlige takbæringen viser hvordan sperrer og rammeverk overfører last til de vertikale stavene.' },
        { name: 'Alter og gullkors', position: [14, 5.4, 0], cameraOffset: [4, 2, 7], tab: 'research', description: 'Alteret og korset er plassert i korets akse. Den tydelige plasseringen gjør korets romlige hierarki lesbart.' }
      ]
    },

  },
  {
    id: 'bryggen', name: 'Bryggen i Bergen', loc: 'Bergen', tag: 'Hansa / Trearkitektur',
    cam: [0, 22, 56], target: [0, 8, 0], inCam: [-14, 3.2, 0], inTarget: [12, 4, 0],
    inStyle: { h: 9, floorCol: 0x423022, wallCol: 0x6e4f37, colCol: 0x4f3826, windowCol: 0xffd288, lightCol: 0xffbb66 },
    loads: { roofSlope: 42, ce: 0.8, ct: 1, roof: { position: [0, 17, -5], width: 58, depth: 12 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Fargerike tregårder med smale passasjer, bryggefront og pullerter langs Vågen.</p>',
      struct: '<h3>Bæresystem</h3><p>Laft og bindingsverk på tømmerkister over vannkanten.</p>',
      energy: '<h3>Klima & Fukt</h3><p>Luftede passasjer gir rask uttørking etter slagregn.</p>',
      research: '<h3>Forskning</h3><p>CFD-simulering av smale byrom i kystklima.</p>'
    },

  },
  {
    id: 'akershus', name: 'Akershus festning', loc: 'Oslo', tag: 'Renessanse / Borg',
    cam: [-44, 28, 48], target: [0, 10, 0], inCam: [-15, 3.8, 0], inTarget: [12, 4.5, 0],
    inStyle: { h: 11, floorCol: 0x3b3835, wallCol: 0x5c534b, colCol: 0x736960, windowCol: 0xffaa66, lightCol: 0xffb366 },
    loads: { roofSlope: 18, ce: 0.9, ct: 1, roof: { position: [0, 19, 0], width: 30, depth: 22 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Middelalderborg påbegynt rundt 1299 ved Oslofjorden.</p>',
      struct: '<h3>Bæresystem</h3><p>Massive natursteins- og teglsteinsmurer forankret i grunnfjellet.</p>',
      energy: '<h3>Termisk treghet</h3><p>Tunge steinmurer med stor varmekapasitet.</p>',
      research: '<h3>Forskning</h3><p>Pustende innvendig etterisolering uten fuktfeller.</p>'
    },

  },
  {
    id: 'operaen', name: 'Operaen i Oslo', loc: 'Oslo', tag: 'Moderne / Marmor',
    cam: [38, 20, 46], target: [0, 6, 0], inCam: [-15, 4.2, 0], inTarget: [14, 5.5, 0],
    inStyle: { h: 14, floorCol: 0xd8dce0, wallCol: 0x9c6633, colCol: 0xeef2f5, windowCol: 0x99d6ff, lightCol: 0xfff0d6 },
    loads: { roofSlope: 16, ce: 0.85, ct: 1, roof: { position: [-4, 7, 4], width: 34, depth: 20 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Tegnet av Snøhetta (2008) i hvit Carrara-marmor.</p>',
      struct: '<h3>Bæresystem</h3><p>Vanntett betong under havnivå og stålrammer i foajeen.</p>',
      energy: '<h3>Sjøvann & Sol</h3><p>Sjøvannsvarmepumpe og integrerte solceller.</p>',
      research: '<h3>Forskning</h3><p>Arkitektur som energistasjon og offentlig landskap.</p>'
    },

  },
  {
    id: 'slottet', name: 'Det kongelige slott', loc: 'Oslo', tag: 'Klassisisme',
    cam: [0, 22, 56], target: [0, 9, 0], inCam: [-15, 3.8, 0], inTarget: [14, 5.5, 0],
    inStyle: { h: 12, floorCol: 0x85603e, wallCol: 0xebe3cc, colCol: 0xd9cfa8, windowCol: 0xfff2cc, lightCol: 0xffe4b3 },
    loads: { roofSlope: 8, ce: 0.9, ct: 1, roof: { position: [0, 17, 0], width: 48, depth: 16 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Fullført i 1849 i klassisistisk stil med søylefront og trekantgavl.</p>',
      struct: '<h3>Bæresystem</h3><p>Bærende teglsteinsmurer med pussede fasader.</p>',
      energy: '<h3>Dagslys</h3><p>Høye rom og symmetriske vinduer.</p>',
      research: '<h3>Forskning</h3><p>Diskré energioptimalisering med varevinduer.</p>'
    },

  },
  {
    id: 'ishavs', name: 'Ishavskatedralen', loc: 'Tromsø', tag: 'Modernisme',
    cam: [32, 16, 42], target: [0, 10, 0], inCam: [-15, 4.0, 0], inTarget: [14, 6.0, 0],
    inStyle: { h: 15, floorCol: 0x3a4048, wallCol: 0xe6edf5, colCol: 0xffffff, windowCol: 0x3b82f6, lightCol: 0xcce4ff },
    loads: { roofSlope: 58, ce: 1.15, ct: 1, roof: { position: [0, 20, 0], width: 18, depth: 20 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Tromsdalen kirke (1965) av Jan Inge Hovig.</p>',
      struct: '<h3>Bæresystem</h3><p>Selvbærende triangulære skiver i armert betong.</p>',
      energy: '<h3>Arktisk lys</h3><p>Glassspalter fanger lav vintersol og midnattssol.</p>',
      research: '<h3>Forskning</h3><p>Adaptiv geometri for snøstabilitet.</p>'
    },

  },
  {
    id: 'holmenkollen', name: 'Holmenkollbakken', loc: 'Oslo', tag: 'Idrett / Stål',
    cam: [48, 30, 44], target: [0, 16, 0], inCam: [-15, 3.8, 0], inTarget: [14, 4.5, 0],
    inStyle: { h: 10, floorCol: 0x3b4248, wallCol: 0x5c6670, colCol: 0xd0d6dc, windowCol: 0xaad4ff, lightCol: 0xe6f2ff },
    loads: { roofSlope: 26, ce: 0.95, ct: 1, roof: { position: [2, 24, 0], width: 42, depth: 12 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Verdens mest kjente hoppbakke (stålkonstruksjon fra 2010).</p>',
      struct: '<h3>Bæresystem</h3><p>Utkraget stålkonstruksjon for dynamiske vindlaster.</p>',
      energy: '<h3>Vindskjerming</h3><p>Perforerte sidevegger demper sidevind.</p>',
      research: '<h3>Forskning</h3><p>Lettvektskompositter med vibrasjonssensorer.</p>'
    },

  },
  {
    id: 'sverd', name: 'Sverd i fjell', loc: 'Stavanger', tag: 'Monument / Bronse',
    cam: [0, 12, 36], target: [0, 8, 0], inCam: [-10, 3.2, 0], inTarget: [10, 4.0, 0],
    inStyle: { h: 10, floorCol: 0x454a4f, wallCol: 0x2f353b, colCol: 0x735638, windowCol: 0xffcc77, lightCol: 0xffc266 },
    loads: { roofSlope: 10, ce: 0.85, ct: 1, roof: { position: [0, 4, 0], width: 32, depth: 28 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Tre 10 meter høye bronsesverd ved Hafrsfjord (Fritz Røed).</p>',
      struct: '<h3>Bæresystem</h3><p>Forankret dypt i svaberget mot kraftige vindkast.</p>',
      energy: '<h3>Materialbestandighet</h3><p>Bronse danner naturlig beskyttende patina.</p>',
      research: '<h3>Forskning</h3><p>Selvbeskyttende kystmaterialer.</p>'
    },

  },
  {
    id: 'preikestolen', name: 'Preikestolen', loc: 'Ryfylke', tag: 'Naturikon / Fjell',
    cam: [38, 26, 44], target: [0, 14, 0], inCam: [-12, 3.6, 0], inTarget: [12, 4.5, 0],
    inStyle: { h: 11, floorCol: 0x3b3f42, wallCol: 0x4d5154, colCol: 0x6c7175, windowCol: 0x77b5e5, lightCol: 0xd9ecff },
    loads: { roofSlope: 0, ce: 1.1, ct: 1, roof: { position: [6, 23, 0], width: 18, depth: 16 } },
    tabs: {
      overview: '<h3>Historie</h3><p>Fjellplatået 604 meter over Lysefjorden.</p>',
      struct: '<h3>Geoteknikk</h3><p>Grunnfjell og sprekkdannelser.</p>',
      energy: '<h3>Geotermi</h3><p>Stabil temperatur egner seg godt til bergvarme.</p>',
      research: '<h3>Forskning</h3><p>Kontinuerlig 3D-skanning og sesonglagring av varme.</p>'
    },

  }

];
