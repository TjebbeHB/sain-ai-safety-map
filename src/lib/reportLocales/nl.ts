import type { ReportLocaleBundle } from "./types";

export const nlReportLocale: ReportLocaleBundle = {
  lang: "nl",
  dateLocale: "nl-NL",
  listConjunction: "en",
  toneOptions: [
    {
      id: "bestuurlijk",
      label: "Bestuurlijk & Beleidsmatig",
      desc: "Formeel, strategisch, geschikt voor directie & bestuur",
    },
    {
      id: "innovatie",
      label: "Innovatie & R&D",
      desc: "Inhoudelijk, keten-, TRL- en projectgericht",
    },
    {
      id: "netwerk",
      label: "Netwerk & Informeel",
      desc: "Toegankelijk, verbindend en energieke borreltoon",
    },
  ],
  orgTypes: {
    corporate: "Bedrijf / Corporate",
    startup: "Startup",
    scaleup: "Scale-up",
    research: "Kennisinstelling & Onderzoek",
    government: "Overheid & Publiek",
    ngo: "Stichting & Branche",
    cooperative: "Coöperatie / Hub",
  },
  phases: {
    early: "Vroege fase / Startup",
    growth: "Groeifase / Scale-up",
    mature: "Volwassen / Gevestigd",
    public: "Publiek / Kennis",
  },
  archetypeLabels: {
    kennis_anker: "Kennisanker",
    systeem_leider: "Systeemleider",
    opkomende_scaleup: "Opkomende Scale-up",
    publieke_regisseur: "Publieke Regisseur",
    financier_verbinder: "Financier & Verbinder",
  },
  transitionLabels: {
    enabling: "Enabling",
    transition: "Transitie",
    hybrid: "Hybride",
    fossil: "Fossiel",
    cleanCurrent: "Clean Energy",
    fossilToClean: "Fossil → Clean",
    hybridTransition: "Hybride / Transitie",
    fossilOther: "Fossiel / Overig",
    registered: "Geregistreerd",
  },
  ui: {
    reportLanguageLabel: "Rapporttaal",
    strategicCompanyDossier: "Strategisch Organisatiedossier",
    strategicEventReport: "Strategisch Selectie- & Bijeenkomstenrapport",
    subtitleCompanyModal: "Organisatieprofiel, FTE, talentstromen, netwerkbewijs en vervolgacties (1–4 A4)",
    subtitleEventModal: "Uitgewerkte party-planner gids met consortiumbewijs, talentbruggen en uitnodigingen (2–4 A4)",
    tabReport: "Strategisch Rapport",
    tabInvitations: "Uitnodigingsmails",
    tabMailCompany: "Benaderingsmail",
    writingStyleLabel: "Schrijfstijl",
    previewLabel: "A4 Rapportweergave",
    printPdf: "Print / PDF",
    copyMarkdown: "Kopieer Markdown",
    copied: "Gekopieerd!",
    copyEmail: "Kopieer e-mail",
    copyPromptOrText: "Kopieer tekst",
    openInMailApp: "Open in Mail-app",
    downloadCsv: "Download CSV",
    close: "Sluiten",
    dateLabel: "Datum",
    timeLabel: "Begintijd",
    locationLabel: "Locatie",
    organizerLabel: "Afzender / Organisator",
    kpiFteAndTalent: "FTE & Omvang",
    kpiTotalFtePrefix: "totaal FTE",
    kpiEnergyFtePrefix: "energie-FTE",
    kpiRegisteredProfessionals: "professionals in netwerkregister",
    kpiNetworkConnections: "Netwerkconnecties",
    kpiPartnerOrgsSub: "directe partners",
    kpiProjectsAndSubsidies: "Projecten & Subsidies",
    kpiSubsidyPrefix: "subsidie",
    kpiUniqueProjectsSub: "unieke projecten / consortia",
    kpiEcosystemArchetype: "Ecosysteem-Archetype",
    talentMobilityHeading: "Talentmobiliteit: Waar mensen vandaan en naartoe bewogen",
    movedFromLabel: "Instroom vanuit (Moved From)",
    movedToLabel: "Uitstroom naar (Moved To)",
    netFlowLabel: "Netto talentbalans",
    netInflowPrefix: "Netto instroom",
    netOutflowPrefix: "Netto uitstroom",
    netBalancedLabel: "Gebalanceerde uitwisseling",
    noInflowData: "Geen eerdere werkgevers geregistreerd in huidige extractie.",
    noOutflowData: "Geen uitstroombestemmingen geregistreerd in huidige extractie.",
    educationHeading: "Kennis- & Opleidingsachtergrond Medewerkers",
    educationAlumniLabel: "professionals met gekoppelde opleiding",
    subsidyHeading: "Subsidietrackrecord & Innovatieprojecten",
    subsidyTotalLabel: "Geregistreerd totaalbedrag",
    subsidyCoordLabel: "coördinatorrol",
    subsidySchemesLabel: "Actieve regelingen",
    subsidyTopProjectsLabel: "Belangrijkste subsidieprojecten",
    talentBridgesHeading: "Talentbruggen binnen Zuid-Holland",
    websiteLinkLabel: "Bezoek bedrijfswebsite",
    factsHeading: "Organisatiekenmerken & Registratie",
    wingsHeading: "Aanbevolen Afdelingen & Teams (Wings)",
    recommendedContactHeading: "Aanbevolen aanspreekpunt",
    agendaHeading: "Gespreksonderwerpen",
    opportunitiesHeading: "Kansrijke nieuwe ketenpartners",
    appendixBannerTitle: "Appendix & Post Scriptum",
    appendixPartnersTitle: "Appendix A — Geregistreerde Samenwerkingspartners",
    appendixPeopleTitle: "Appendix B — Geverifieerde Professionals & Benaderingsmail",
    appendixMailTitle: "Concept-uitnodiging / kennismaking",
    noPartnersFallback: "Geen directe Zuid-Hollandse consortiumkoppelingen in dit filterbereik geregistreerd.",
    noPeopleFallback: "Voor deze organisatie zijn in deze extractie geen individuele professionals publiek gekoppeld.",
    eventKpiOrgs: "Geselecteerde Organisaties",
    eventKpiSubTables: "sub-tafel(s)",
    eventKpiAnchorsLeaders: "Kennisankers & Systeemleiders",
    eventKpiScaleups: "Opkomende Scale-ups",
    eventKpiConnections: "Aantoonbare Verbindingen",
    eventKpiConsortiaAndBridges: "projectbanden & talentbruggen",
    consortiumProjectsTitle: "Aantoonbare Consortiumprojecten aan Tafel",
    talentBridgesTitle: "Gedeelde Talentstromen aan Tafel",
    sharedMovesUnit: "overstappen",
    recommendedDeptLabel: "Aanbevolen Afdeling / Wing",
    referenceProjectLabel: "Referentieproject",
    whoToInviteLabel: "Wie uitnodigen",
    followUpAdviceLabel: "Opvolgadvies",
    subjectLabel: "Onderwerp",
    selectOrgForMail: "Selecteer organisatie voor gepersonaliseerde uitnodiging",
    meetingDetailsHeading: "Praktische bijeenkomstgegevens",
    printHeroKickerCompany: "Provincie Zuid-Holland • Strategisch Organisatiedossier",
    printHeroKickerEvent: "Provincie Zuid-Holland • Energie-Innovatie-Ecosysteem Party Planner",
    printFooterCompany: "Provincie Zuid-Holland — EIE Organisatiedossier & Talentmobiliteit",
    printFooterEvent: "Provincie Zuid-Holland — EIE Bijeenkomsten & Netwerkanalyse",
    generatedOn: "Gegenereerd op",
    stylePrefix: "Stijl",
    formatPrefix: "Format",
    csvHeaders: [
      "Sub-tafel",
      "Organisatie",
      "Aanbevolen Afdeling / Wing",
      "Referentieproject",
      "Archetype / Rol",
      "Website",
      "Onderwerp Uitnodiging",
      "Uitnodigingsmail",
    ],
  },
  factLabels: {
    city: "Vestigingsplaats",
    regionName: "Zuid-Holland",
    pillar: "Innovatiepijler",
    typeAndGroup: "Organisatietype & Groep",
    phase: "Ontwikkelingsfase",
    founded: "Opgericht",
    sizeBand: "Omvangklasse",
    totalEmployees: "Totale organisatieomvang",
    fteEnergy: "Energie-innovatie FTE",
    address: "Adres (ZH)",
    kvk: "KvK-nummer",
    mainSbi: "Hoofd-SBI",
    transitionRole: "Transitierol",
    subsidySchemes: "Subsidieregelingen",
    subsidyTotal: "Geregistreerde subsidies",
    website: "Website",
  },
  eventFormats: {
    netwerkborrel: {
      id: "netwerkborrel",
      label: "Netwerkborrel & Ecosysteem-Meetup",
      shortLabel: "Netwerkborrel",
      icon: "cup",
      defaultDurationMinutes: 120,
      purposeVariants: {
        bestuurlijk: [
          "een laagdrempelige maar strategisch gecureerde netwerkborrel waar gevestigde sleutelspelers en opkomende vernieuwers elkaar gericht ontmoeten",
          "een hoogwaardige ecosysteem-bijeenkomst waarin informele kennismaking wordt gekoppeld aan concrete inhoudelijke raakvlakken in Zuid-Holland",
          "een doelgerichte netwerkbijeenkomst die de kloof overbrugt tussen gevestigde kennis- en marktpartijen en snelgroeiende innovators",
          "een zorgvuldig gebalanceerde ontmoeting waar besluitvormers en vernieuwers uit dezelfde technologische keten nieuwe allianties verkennen",
          "een strategische ecosysteem-borrel die bewezen consortiumkern en veelbelovende groeiers rond één helder provinciaal thema samenbrengt",
        ],
        innovatie: [
          "een gerichte innovatieborrel waar R&D-afdelingen, projectteams en opkomende scale-ups nieuwe technische en commerciële combinaties verkennen",
          "een dynamische meetup die bewezen consortiumpartners verbindt met jonge technologie-aanbieders om nieuwe pilotkansen aan te jagen",
          "een energieke ecosysteem-borrel rondom gedeelde projectdossiers, gericht op directe kruisbestuiving tussen lab, netwerk en markt",
          "een laagdrempelige R&D-ontmoeting waarin projectteams elkaars technologiebehoefte direct aftasten naast lopende subsidiekaders",
          "een inhoudelijke borrelsetting waarin multidisciplinaire teams elkaar via gedeelde partners en talentlijnen moeiteloos vinden",
        ],
        netwerk: [
          "een inspirerende netwerkborrel waar de juiste afdelingen en projectteams elkaar in een ontspannen setting leren kennen",
          "een zorgvuldig samengestelde borrel die oude projectbekenden samenbrengt met frisse nieuwkomers in het Zuid-Hollandse energieveld",
          "een open en verbindende ontmoeting waar één goed gesprek aan een statafel kan uitgroeien tot het volgende innovatieproject",
          "een informele maar trefzekere ecosysteem-meetup waarbij elk gesprek voortbouwt op herkenbare regionale thema's en projecten",
          "een levendige kennismakingsborrel waarin gevestigde koplopers en opkomende pioniers zonder drempels met elkaar in gesprek raken",
        ],
      },
      formatDynamics: [
        "De opzet met overzichtelijke gesprekstafels voorkomt dat genodigden blijven hangen in hun eigen vaste kring en stimuleert natuurlijke ontmoetingen tussen grote kennisinstellingen en opkomende scale-ups.",
        "Door per organisatie gericht één of twee afdelingen/projectteams uit te nodigen, ontstaat direct inhoudelijke diepgang zonder het formele karakter van een vergadering.",
        "Elke sub-tafel fungeert tijdens de borrel als natuurlijk startpunt voor kennismakingen rond een herkenbaar gezamenlijk projectthema.",
        "De mix van formele consortiumbanden en informele talentbruggen zorgt ervoor dat deelnemers meteen concrete aanknopingspunten hebben voor een eerste gesprek.",
        "Door niet willekeurig uit te nodigen maar op basis van complementaire waardeketens, levert elke tafelcombinatie directe potentiële vervolgafspraken op.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "een exclusieve netwerkborrel voor sleutelorganisaties binnen het Zuid-Hollandse energie-innovatie-ecosysteem",
          "een gecureerde bestuurlijk-inhoudelijke netwerkbijeenkomst",
          "een strategische ecosysteem-ontmoeting voor koplopers in Zuid-Holland",
        ],
        innovatie: [
          "een gerichte innovatieborrel waar projectleiders, R&D-teams en opkomende koplopers samenkomen",
          "een informele ecosysteem-meetup rond nieuwe samenwerkingskansen",
          "een R&D- en ketenborrel gericht op nieuwe pilotverbindingen",
        ],
        netwerk: [
          "een kleinschalige, inspirerende netwerkborrel",
          "een informele kennismakingsborrel met geselecteerde partners uit de regio",
          "een energieke ecosysteem-meetup met collega's uit de regio",
        ],
      },
    },
    rondetafel: {
      id: "rondetafel",
      label: "Strategische Rondetafel & Werksessie",
      shortLabel: "Rondetafel",
      icon: "target",
      defaultDurationMinutes: 120,
      purposeVariants: {
        bestuurlijk: [
          "een besloten strategische rondetafel gericht op het wegnemen van systeemknelpunten en het smeden van uitvoeringsallianties",
          "een hoog-niveau werksessie waarin overheid, kennisinstellingen, netbeheerders en bedrijfsleven gezamenlijk koers bepalen",
          "een bestuurlijk-strategische tafel waar beleidskaders en concrete praktijkprojecten rechtstreeks aan elkaar worden verbonden",
          "een doelgerichte regietafel waarin regionale kopstukken barrières rond netcapaciteit, vergunningen en financiering adresseren",
          "een gestructureerde dialoogsessie om publieke regie en private investeringsbereidheid rond één tafel gelijk te schakelen",
        ],
        innovatie: [
          "een inhoudelijke rondetafel waar technische kopstukken en marktpartijen knelpunten vertalen naar opschaalbare projectafspraken",
          "een gefocuste werksessie waarin gedeelde R&D-ervaringen worden benut om nieuwe innovaties sneller naar TRL 7–9 te brengen",
          "een probleem-oplossende expert-tafel die wetenschappelijke doorbraken koppelt aan concrete implementatie bij marktpartijen",
          "een technische architectuurtafel waarin onderzoekers, systeemintegrators en scale-ups gezamenlijke testbedden afspreken",
          "een werksessie rond systeemintegratie waar ketenknelpunten direct worden vertaald in gedragen innovatie-agendas",
        ],
        netwerk: [
          "een interactieve rondetafelsessie waar elke deelnemer aan tafel zit vanuit een specifieke rol in de keten",
          "een praktische werksessie met korte lijnen tussen beleidsmakers, kennispartners en ondernemers",
          "een compacte dialoogtafel gericht op het direct leggen van werkrelaties die na afloop direct opvolging krijgen",
          "een scherpe maar open tafelsessie waarin gevestigde spelers en nieuwe uitdagers openhartig ervaringen uitwisselen",
          "een resultaatgerichte ontmoetingstafel met directe lijnen tussen idee, pilot en uitvoering",
        ],
      },
      formatDynamics: [
        "De indeling in gerichte sub-tafels garandeert dat elke tafel een volledige keten aan tafel heeft: kennisontwikkeling, uitvoering, publieke randvoorwaarden en schaalcapaciteit.",
        "Doordat gevestigde consortiumpartners gecombineerd worden met opkomende uitdagers, wordt tunnelvisie voorkomen en komen knelpunten uit zowel grootbedrijf als MKB op tafel.",
        "Elke organisatie levert gerichte domeinvertegenwoordiging vanuit het genoemde team, zodat direct mandaat en inhoudelijke kennis aanwezig zijn.",
        "De aanwezigheid van zowel publieke regisseurs als industriële uitvoerders verkort de doorlooptijd van afspraak naar concrete pilot.",
        "Sub-tafels combineren bestaande vertrouwensbanden (projecten en talentoverstappen) met nieuwe ketenintroducties.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "een besloten strategische rondetafelsessie",
          "een bestuurlijk-inhoudelijke werksessie",
          "een regionale strategietafel voor systeemknelpunten",
        ],
        innovatie: [
          "een verdiepende innovatie-rondetafel",
          "een gerichte expert-werksessie",
          "een technische werksessie rond systeemopschaling",
        ],
        netwerk: [
          "een interactieve rondetafelbijeenkomst",
          "een praktische ketensessie",
          "een compacte dialoogtafel met regionale partners",
        ],
      },
    },
    consortium: {
      id: "consortium",
      label: "Consortium Kick-off & R&D Matchmaking",
      shortLabel: "Consortium",
      icon: "users",
      defaultDurationMinutes: 150,
      purposeVariants: {
        bestuurlijk: [
          "een gerichte consortium-bijeenkomst om bewezen Horizon Europe-, RVO MIT- en SDE++-partners te verbinden met nieuwe coalitiegenoten",
          "een strategische coalitievormingssessie gericht op gezamenlijke subsidie- en investeringsprogramma's in Zuid-Holland",
          "een pre-consortium bijeenkomst waarin leidende kennisinstellingen en industriële uitvoerders nieuwe programmalijnen verkennen",
          "een alliantievormende sessie waarin sterke subsidiepartners nieuwe regionale MKB-innovators opnemen in vervolgprogramma's",
          "een coalitie-opbouwende werksessie die bestaande onderzoeksconsortia uitbreidt richting commerciële schaalvergroting",
        ],
        innovatie: [
          "een technische consortium kick-off waarin bestaande samenwerkingsprojecten dienen als springplank voor vervolgonderzoek en pilots",
          "een R&D-matchmakingsessie waar specifieke onderzoeksafdelingen en innovatieve MKB-bedrijven werkpakketten rond nieuwe calls verkennen",
          "een project-gedreven coalitiesessie die sterke IP-houders en fieldlabs koppelt aan commerciële lanceerklanten",
          "een gerichte voorbereidingssessie op nieuwe nationale en Europese subsidiecalls (MIT, TKI, Horizon Europe)",
          "een consortium-ontwerpsessie waarin complementaire TRL-stappen over de hele keten worden afgedekt",
        ],
        netwerk: [
          "een praktische consortium-meetup om rond lopende projectlijnen de juiste nieuwe partners aan te haken",
          "een energieke project-matchmaking waar bestaande projectteams kennis maken met aanvullende specialisten uit de regio",
          "een doelgerichte kick-off om sneller van losse ideeën naar een gedragen samenwerkingsaanvraag te komen",
          "een snelle partnercarrousel rond gedeelde innovatiedossiers en Europese subsidiethema's",
          "een hands-on projectbijeenkomst waar bestaande en nieuwe partners concreet werkpakketten verkennen",
        ],
      },
      formatDynamics: [
        "De samenstelling bouwt expliciet voort op bewezen samenwerkingen uit de CORDIS- en RVO MIT-registers, zodat vertrouwen en gedeelde projectervaring direct aan tafel zitten.",
        "Opkomende startups en scale-ups zijn bewust gekoppeld aan zware R&D-ankers om nieuwe technologieën snel in consortiumverband te kunnen valideren.",
        "Door per organisatie het exacte projectteam en de betrokken wing aan te wijzen, kan direct op inhoudelijk werkpakketniveau worden geschakeld.",
        "Naast formele projectbanden zijn ook organisaties meegenomen die al talent met elkaar delen, wat het onderlinge begrip in een nieuw consortium aanzienlijk versnelt.",
        "Elke tafel bezit zowel onderzoeks- als implementatiekracht, ideaal voor directe call-voorbereiding.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "een strategische consortium-verkenning",
          "een coalitiebijeenkomst voor nieuwe gezamenlijke innovatieprogramma's",
          "een pre-consortium bijeenkomst met sleutelpartners",
        ],
        innovatie: [
          "een consortium kick-off & R&D-matchmakingsessie",
          "een projectgerichte consortiumbijeenkomst",
          "een technische R&D-coalitiesessie",
        ],
        netwerk: [
          "een project-matchmaking voor nieuwe consortiumkansen",
          "een praktische partnerbijeenkomst rond nieuwe innovatieprojecten",
          "een gerichte partnerontmoeting voor gezamenlijke projectcalls",
        ],
      },
    },
    velddag: {
      id: "velddag",
      label: "Innovatie-Showcase & Werkbezoek",
      shortLabel: "Werkbezoek",
      icon: "compass",
      defaultDurationMinutes: 180,
      purposeVariants: {
        bestuurlijk: [
          "een bestuurlijk werkbezoek en innovatie-showcase waar Zuid-Hollandse koplopers tastbare projectresultaten delen met beleidsmakers en investeerders",
          "een praktijkgericht werkbezoek dat de brug slaat tussen lopende proeftuinen en bestuurlijke opschalingskeuzes",
          "een exclusieve innovatie-etalage waarin koplopers en opkomende ondernemers samen laten zien wat er in de regio gerealiseerd wordt",
          "een strategische veldontmoeting waar fysieke demonstratieprojecten dienen als katalysator voor nieuwe regionale afspraken",
          "een werkbezoek op locatie om beleidsmakers en financiers directe aansluiting te geven op realisaties uit de praktijk",
        ],
        innovatie: [
          "een techniek- en praktijkgerichte velddag waar demonstratieprojecten, testopstellingen en nieuwe prototypes centraal staan",
          "een innovatiediner en showcase waar R&D-wings en scale-ups directe feedback uit de keten ophalen op lopende pilots",
          "een verdiepende veldontmoeting rond operationele installaties, fieldlabs en nieuwe systeemintegraties",
          "een praktijk-demo waarin testopstellingen en marktklare oplossingen ter plekke worden getoetst met ketenpartners",
          "een technische expeditie langs concrete Zuid-Hollandse proeftuinen en industriële pilots",
        ],
        netwerk: [
          "een inspirerend werkbezoek met ruimte voor inhoudelijke ontmoetingen op de werkvloer",
          "een laagdrempelige showcase-middag waar projectteams hun werk laten zien en nieuwe partners ontmoeten",
          "een verbindende innovatiedag die het verhaal achter de cijfers en projecten tastbaar maakt",
          "een energieke kijk-en-verbind middag op een sprekende innovatielocatie in Zuid-Holland",
          "een open praktijkontmoeting waar makers, onderzoekers en partners rechtstreeks ideeën uitwisselen",
        ],
      },
      formatDynamics: [
        "Door bekende fieldlab- en kennispartners te combineren met jonge scale-ups krijgen bezoekers zowel bewezen schaal als aanstormend talent te zien.",
        "De sub-groepen zijn zo ingericht dat bezoekende partijen in kleine kring met directe projectuitvoerders in gesprek gaan.",
        "De keuze voor specifieke afdelingen zorgt ervoor dat niet alleen algemene woordvoerders, maar juist de inhoudelijke trekkers uit de projecten het gesprek voeren.",
        "Tijdens een werkbezoek versnellen gedeelde locatiebezoeken het wederzijds vertrouwen tussen partijen die elkaar nog niet formeel kenden.",
        "Elke sub-groep combineert demonstratiehouders met potentiële afnemers, onderzoekers en financiers.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "een exclusieve innovatie-showcase en bestuurlijk werkbezoek",
          "een praktijkbijeenkomst rond Zuid-Hollandse koploperprojecten",
          "een strategisch werkbezoek op locatie",
        ],
        innovatie: [
          "een techniek- & innovatieshowcase op locatie",
          "een praktijkgericht werkbezoek en ketenontmoeting",
          "een verdiepende velddag langs demonstratieprojecten",
        ],
        netwerk: [
          "een inspirerend werkbezoek en netwerkmoment",
          "een gezamenlijke innovatie-showcase",
          "een kijkje achter de schermen bij regionale koplopers",
        ],
      },
    },
  },
  domains: {
    SOLAR_PV: {
      themeHeadline: "Zonne-energie, PV-innovatie & Systeeminpassing",
      regionalContext: {
        bestuurlijk: [
          "In Zuid-Holland verschuift de opgave voor zonne-energie van louter volume-uitrol naar hoogwaardige ruimtelijke inpassing, netvriendelijke aansluiting en technologische vernieuwing (zoals BIPV, drijvende PV en hoogrendementscellen).",
          "De provincie combineert een sterke onderzoekstraditie rond fotovoltaïsche technologie met pioniers in zon-op-water, agrivoltaics en slimme gelijkstroom-oplossingen.",
          "Voor grootschalige zonne-energie liggen de belangrijkste versnellingskansen op het snijvlak van havengebied, glastuinbouw en directe netkoppeling.",
        ],
        innovatie: [
          "De volgende groeifase van zonne-energie vraagt om nauwe aansluiting tussen materiaalinnovatie (perovskiet, lichtgewicht modules, bifacialiteit), systeemintegratie op het elektriciteitsnet en schaalbare productie in de regio.",
          "Door kennisgroepen rond opto-elektronische materialen en vermogenselektronica te koppelen aan jonge PV-ontwikkelaars ontstaan directe kansen voor efficiëntere opwek en netontlastende concepten.",
          "Integratie van lokale opslag, omvormer-intelligentie en tandem-celtechnologie opent nieuwe exportkansen voor Zuid-Hollandse maakbedrijven.",
        ],
        netwerk: [
          "Rondom zonnepanelen gebeurt er enorm veel in Zuid-Holland: van wereldwijd toonaangevend celonderzoek tot jonge bedrijven die zon-PV combineren met glastuinbouw, scheepvaart of offshore-locaties.",
          "Door de juiste PV-afdelingen en snelgroeiende zonne-energiebedrijven aan één tafel te zetten, ontstaan direct nieuwe koppelingen tussen uitvinders, installateurs en netpartijen.",
          "Aan deze tafel zitten de teams die zon-PV slimmer, lichter en beter integreerbaar maken voor stedelijke en maritieme toepassingen.",
        ],
      },
      agendaTopics: [
        "Netvriendelijke inpassing van grootschalige dak-PV, zon-op-water en gelijkstroom-microgrids",
        "Doorvertaling van nieuw materiaal- en module-onderzoek (zoals tandem- en lichtgewicht PV) naar Nederlandse maakbedrijven",
        "Kansen voor dubbelfuncties: zonne-energie in glastuinbouw, havens, bedrijventerreinen en maritieme toepassingen",
        "Koppeling van lokale PV-opwek aan batterijbuffers en slimme vermogenselektronica",
      ],
    },
    GRID_CONGESTION: {
      themeHeadline: "Netcongestie, Kabelinfrastructuur & Systeemflexibiliteit",
      regionalContext: {
        bestuurlijk: [
          "Netcongestie vormt momenteel een van de meest urgente knelpunten voor zowel verduurzaming als economische groei op Zuid-Hollandse bedrijventerreinen en in de glastuinbouw.",
          "Het versnellen van netverzwaring vraagt om gelijktijdige afstemming tussen netbeheerders, overheden, grootverbruikers en leveranciers van slimme flexibiliteitsoplossingen.",
          "Regionale regie op energiehubs en collectieve transportcontracten is cruciaal om verduurzamingsprojecten in Zuid-Holland niet te laten vastlopen.",
        ],
        innovatie: [
          "Naast fysieke netuitbreiding bieden energiehubs, DC-microgrids, slimme onderstations en geautomatiseerd congestiemanagement direct benutbare ruimte op het bestaande elektriciteitsnet.",
          "De combinatie van netmodellen, vermogenselektronica en praktijkpilots bij energiecollectieven vormt de sleutel tot snellere aansluitmogelijkheden.",
          "Slimme nettopologie, realtime voorspellingsmodellen en achter-de-meter batterijsturing vergroten de benutting van bestaand koper aanzienlijk.",
        ],
        netwerk: [
          "Iedereen merkt de gevolgen van een vol stroomnet; juist daarom is het cruciaal om netbeheerders, technische onderzoekers en wendbare aanbieders van slimme sturing bij elkaar aan tafel te brengen.",
          "Door partijen met concrete congestie-projecten direct te koppelen aan opkomende software- en opslagbedrijven wordt de beschikbare netcapaciteit slimmer benut.",
          "Aan tafel koppelen we netbeheerders en tech-pioniers rechtstreeks aan de bedrijven die vandaag extra aansluitruimte nodig hebben.",
        ],
      },
      agendaTopics: [
        "Praktische inrichting van lokale energiehubs en groepscontracten op bedrijventerreinen",
        "Snellere inzet van batterij-opslag, DC-netten en flexibiliteitsdiensten tegen piekbelasting",
        "Afstemming tussen netinvesteringsplannen en ruimtelijk-economische gebiedsontwikkeling",
        "Standaardisatie van congestiemanagement-interfaces tussen grootverbruikers en netbeheerder",
      ],
    },
    SMART_GRIDS: {
      themeHeadline: "Smart Grids, Energiehubs & Flexibiliteit",
      regionalContext: {
        bestuurlijk: [
          "Slimme energiesystemen maken het mogelijk om lokaal opgewekte duurzame stroom direct te balanceren met mobiliteit, warmtebehoefte en industriële processen.",
          "Zuid-Holland biedt met haar dichte stedelijke en industriële clusters een ideale proeftuin voor geïntegreerde slimme netten.",
        ],
        innovatie: [
          "De doorbraak in smart grids ligt bij interoperabele energiemanagementsystemen (EMS), V2X-laadoplossingen en digitale tweelingen die realtime sturing mogelijk maken.",
          "Door academische systeemmodellering te verbinden met praktijkgerichte software- en hardware-scale-ups versnellen we de transitie van losse pilots naar robuuste marktstandaarden.",
        ],
        netwerk: [
          "Slimme netten werken pas echt als opwek, opslag en verbruik met elkaar praten. Dat begint met een goed gesprek tussen de mensen achter deze technologieën.",
          "Juist tussen energiesoftware, laadinfrastructuur en lokale energiecoöperaties liggen nu snel verzilverbare kansen.",
        ],
      },
      agendaTopics: [
        "Interoperabiliteit en datastandaarden voor lokaal energiemanagement en congestiediensten",
        "Koppeling van V2X-laadinfrastructuur, lokale PV-opwek en batterijbuffers",
        "Verdienmodellen en risicodeling voor collectieve flexibiliteit",
      ],
    },
    H2_ELECTROLYSIS: {
      themeHeadline: "Waterstofketen, Elektrolyse & Industriële Toepassing",
      regionalContext: {
        bestuurlijk: [
          "De waterstofeconomie in Zuid-Holland — met het Rotterdamse havencluster als Europees knooppunt en Delft als kennisbasis — vereist nauwe regie over infrastructuur, import, elektrolyse en veiligheid.",
          "Voor een succesvolle waterstofketen moeten kennisontwikkeling, industriële afname en ondersteunend beleid synchroon optrekken.",
        ],
        innovatie: [
          "Van flexibel schakelbare elektrolysetechnologie tot membraaninnovatie en veilig waterstoftransport: de regio huisvest de volledige innovatieketen van lab naar haven.",
          "Door ervaren industriële partijen te verbinden met gespecialiseerde componentbouwers en waterstof-startups ontstaat een sterke lokale toeleveringsketen.",
        ],
        netwerk: [
          "In de waterstofwereld liggen de grootste kansen op het snijvlak van havenlogistiek, elektrochemisch onderzoek en wendbare technologie-ontwikkelaars.",
          "Aan deze tafel verbinden we elektrolyse-pioniers rechtstreeks aan de infrastructuur-, haven- en onderzoeksleiders van de regio.",
        ],
      },
      agendaTopics: [
        "Opschaling van flexibele elektrolyse-systemen en lokale componentproductie",
        "Aansluiting van waterstofproductie op haveninfrastructuur, transport en eindgebruikers",
        "Veiligheidsstandaarden, vergunningverlening en ketenfinanciering voor waterstofprojecten",
      ],
    },
    OFFSHORE_WIND: {
      themeHeadline: "Offshore Wind, Maritieme Techniek & Systeemintegratie",
      regionalContext: {
        bestuurlijk: [
          "Zuid-Holland vormt het maritieme en ingenieurscentrum voor de uitrol van offshore wind op de Noordzee, waarbij ecologische inpassing, netaansluiting en havenruimte centraal staan.",
          "De opschaling op de Noordzee vraagt nauwe afstemming tussen maritieme aannemers, havenbedrijven, kennisinstellingen en overheden.",
        ],
        innovatie: [
          "Innovaties in grotere rotorontwerpen, drijvende windconcepten, offshore onderhoudsrobotica en systeemintegratie op zee vragen om intensieve samenwerking tussen maritieme koplopers, kennisinstellingen en toeleveranciers.",
          "Koppeling tussen offshore elektriciteitsopwek en offshore/onshore waterstofproductie biedt grote kansen voor de Zuid-Hollandse maakindustrie.",
        ],
        netwerk: [
          "Van havenkade tot hoogspanningsaansluiting op land: Zuid-Hollandse offshore-experts en jonge technologiebedrijven kunnen elkaar enorm versterken rond wind op zee.",
          "Deze bijeenkomst brengt maritieme grootmachten en wendbare sensortechnologie- of roboticaspelers bij elkaar.",
        ],
      },
      agendaTopics: [
        "Integratie van grootschalige offshore wind met industriële elektrificatie en waterstof op land",
        "Maritieme installatie-, inspectie- en onderhoudsinnovaties voor de volgende generatie windparken",
        "Ruimtelijk medegebruik op zee en ecologische monitoring",
      ],
    },
    BATTERY_STORAGE: {
      themeHeadline: "Energieopslag, Batterijsystemen & Flexibiliteit",
      regionalContext: {
        bestuurlijk: [
          "Grootschalige en decentrale energieopslag is onmisbaar om pieken in duurzame opwek op te vangen, netcongestie te dempen en leveringszekerheid te borgen.",
          "Heldere ruimtelijke kaders en brandveiligheidsnormen zijn essentieel om vergunde opslagcapaciteit in Zuid-Holland sneller te realiseren.",
        ],
        innovatie: [
          "De opslagsector ontwikkelt zich razendsnel richting veiligere celchemie, modulaire BESS-systemen, tweede-levenbatterijen en slimme aansturing op energie- en onbalansmarkten.",
          "Samenwerking tussen elektrochemisch onderzoek, thermisch management en energiehandelsplatforms versnelt de weg naar schaalbare Europese opslagsystemen.",
        ],
        netwerk: [
          "Opslag verbindt opwekkers, netbeheerders en grootverbruikers; aan tafel brengen we chemisch onderzoek, projectontwikkeling en markttoepassing samen.",
        ],
      },
      agendaTopics: [
        "Ruimtelijke inpassing, brandveiligheid en vergunningverlening voor batterijsystemen",
        "Combinatie van batterij-opslag met zon-PV, laadpleinen en bedrijventerreinen",
        "Europese batterijwaarde-keten: nieuwe celmaterialen, circulair ontwerp en recycling",
      ],
    },
    GEOTHERMAL: {
      themeHeadline: "Geothermie, Warmtenetten & Gebouwde Omgeving",
      regionalContext: {
        bestuurlijk: [
          "Zuid-Holland is koploper in diepe geothermie en collectieve warmtenetten voor zowel de glastuinbouw als stedelijke wijken.",
          "Publiek-private risicodeling en voorspelbaar vergunningenbeleid zijn bepalend voor het tempo van nieuwe aardwarmteprojecten.",
        ],
        innovatie: [
          "Slimme ondergrondmodellering, efficiëntere warmtepompen, hoge-temperatuur-opslag en integratie in open warmtenetten verlagen de kostprijs en het risico van aardgasvrije warmte.",
        ],
        netwerk: [
          "Een geslaagde warmtetransitie vraagt om samenwerking tussen ondergrond-experts, warmtebedrijven, gemeenten en innovatieve installateurs.",
        ],
      },
      agendaTopics: [
        "Risicobeheersing en financiering bij opschaling van geothermie en open warmtenetten",
        "Koppeling van industriële restwarmte, aquathermie en glastuinbouw-clusters",
        "Technische standaardisatie van warmte-overdracht en gebouw-aansluitingen",
      ],
    },
    DISTRICT_HEATING: {
      themeHeadline: "Warmtenetten, Stadswarmte & Warmtebronnen",
      regionalContext: {
        bestuurlijk: [
          "De uitrol van betrouwbare en betaalbare warmtenetten in Zuid-Hollandse gemeenten vereist nauwe samenwerking tussen publieke regisseurs, netbedrijven en bronhouders.",
        ],
        innovatie: [
          "Modulaire warmtepomp-technologie, digitale netsturing en slimme integratie van rest- en aardwarmte verhogen het rendement van collectieve warmtesystemen.",
        ],
        netwerk: [
          "Warmtenetten brengen heel verschillende werelden samen: van ondergrond- en bronexperts tot gemeenten en slimme installatie-scale-ups.",
        ],
      },
      agendaTopics: [
        "Brondiversificatie en leveringszekerheid binnen regionale warmtenetten",
        "Betaalbaarheid, publiek-private governance en versnelling van wijkuitvoeringsplannen",
        "Innovatieve warmtetechnologie voor bestaande bouw en monumentale wijken",
      ],
    },
    DEFAULT: {
      themeHeadline: "Regionale Energie-innovatie & Ecosysteemversterking",
      regionalContext: {
        bestuurlijk: [
          "De Zuid-Hollandse energietransitie vraagt om krachtige dwarsverbanden tussen wetenschap, industrie, overheid, financiers en vernieuwende ondernemers.",
          "Door gericht partijen samen te brengen rond gedeelde projecten ontstaat zowel verdieping van bestaande allianties als ruimte voor nieuwe koplopers.",
          "Een veerkrachtig regionaal ecosysteem koppelt gevestigde infrastructuurspelers aan de dynamiek van snelgroeiende innovators.",
        ],
        innovatie: [
          "Juist op de raakvlakken tussen sectoren ontstaan de meest kansrijke doorbraken — wanneer bewezen R&D-capaciteit en marktkracht worden gekoppeld aan wendbare startups en scale-ups.",
          "Deze samenstelling benut aantoonbare projectervaring uit Europese en nationale innovatieregelingen als fundament voor nieuwe initiatieven.",
          "Door technologische kennis, talentmobiliteit en concrete pilotlocaties slim te combineren, wordt de stap van lab naar praktijk fors verkort.",
        ],
        netwerk: [
          "Een sterk innovatie-ecosysteem draait om mensen en teams die elkaar weten te vinden op het juiste moment — precies daarom brengt deze selectie complementaire afdelingen en projecten bij elkaar.",
          "Overzichtelijke tafels met herkenbare inhoudelijke raakvlakken zorgen voor energieke gesprekken die direct na afloop een vervolg krijgen.",
        ],
      },
      agendaTopics: [
        "Koppeling van lopend toegepast onderzoek aan concrete demonstratie- en opschalingsprojecten",
        "Versterken van de regionale toeleveringsketen en zichtbaarheid van opkomende scale-ups",
        "Weghalen van knelpunten rond regelgeving, infrastructuur en vroege-fase financiering",
        "Beter benutten van talentuitwisseling tussen kennisinstellingen, corporates en groeibedrijven",
      ],
    },
  },
  archetypeTemplates: {
    kennis_anker: {
      bestuurlijk: [
        "{org} ({city}) fungeert als wetenschappelijk ankerpunt; met name de afdeling {dept} levert diepgaande systeemkennis rond {domain}.",
        "Als toonaangevende kennisinstelling borgt {org} via {dept} de inhoudelijke onderbouwing en onafhankelijke validatie binnen {domain}.",
        "De deelname van {org} ({dept}) verankert de analyse stevig in bewezen onderzoeksprogramma's en ontsluit een breed partnernetwerk in de regio.",
        "Via {dept} brengt {org} ({city}) jarenlange onderzoekservaring naar {domain}, ondersteund door geregistreerd consortiumwerk rond '{project}'.",
        "Met {org} — specifiek vertegenwoordigd door {dept} — wordt direct wetenschappelijk gezag en een bewezen Europees en nationaal projecttrackrecord gekoppeld.",
        "Binnen het Zuid-Hollandse kennislandschap neemt {org} ({dept}) een sleutelpositie in door fundamentele kennis rond {domain} toepasbaar te maken voor beleid en markt.",
      ],
      innovatie: [
        "{org} ({dept}) vormt de R&D-ruggengraat voor {domain}; hun betrokkenheid bij '{project}' biedt directe aanknopingspunten voor technologietransfer naar marktpartijen.",
        "Door specifiek {dept} van {org} te betrekken, wordt toegepast onderzoek rond '{project}' rechtstreeks gekoppeld aan commerciële opschalers.",
        "Binnen {org} is {dept} de aangewezen wing om TRL 3–6 doorbraken in {domain} (zoals '{project}') te vertalen naar gezamenlijke vervolgpilots.",
        "Het onderzoekswerk van {org} ({dept}) in {domain} vormt een natuurlijke magneet voor zowel industriële partners als opkomende spin-outs.",
        "{org} brengt via {dept} niet alleen labfaciliteiten en methodieken rond {domain}, maar ook concrete implementatie-ervaring uit '{project}'.",
        "Vanuit {dept} ontsluit {org} hoogwaardige testinfrastructuur en onderzoekscapaciteit die cruciaal zijn om innovaties binnen {domain} betrouwbaar op te schalen.",
      ],
      netwerk: [
        "{org} is een echte spin in het web voor {domain}: via {dept} hebben zij talloze projecten opgezet en vormen zij een logische gesprekspartner voor zowel gevestigde bedrijven als nieuwkomers.",
        "Met {dept} namens {org} komt er meteen een schat aan praktijkervaring uit o.a. '{project}' binnen bereik van de andere ecosysteempartijen.",
        "{org} ({city}) verbindt via {dept} wetenschap en praktijk; ideaal om nieuwe ondernemers kennis te laten maken met lopend onderzoek rond {domain}.",
        "Wie over {domain} praat in Zuid-Holland, kan eigenlijk niet om {org} heen — en dan vooral het team van {dept} rond '{project}'.",
        "Het mooie van {org} ({dept}) is de enorme verbindende rol: zij kennen zowel de grote marktspelers als de nieuwste onderzoeksinitiatieven in {city}.",
        "Met {dept} aan boord haal je bij {org} precies de onderzoekers en projecttrekkers binnen die gewend zijn om nieuwe partners snel op weg te helpen.",
      ],
    },
    opkomende_scaleup: {
      bestuurlijk: [
        "{org} ({city}) positioneert zich als snelgroeiende vernieuwer binnen {domain}; via {dept} ontwikkelt de organisatie veelbelovende toepassingen zoals '{project}'.",
        "Om bestuurlijk beleid aan te laten sluiten bij nieuwe marktrealiteit, brengt {org} ({dept}) het perspectief van een opkomende technologie-ontwikkelaar in.",
        "Als relatief compacte en wendbare speler in {city} vertegenwoordigt {org} een nieuwe generatie ondernemers die via '{project}' concreet bouwt aan {domain}.",
        "De betrokkenheid van {org} ({dept}) zorgt dat gevestigde belangen direct worden verrijkt met de snelheid en vernieuwingskracht van opkomende innovators.",
        "{org} geldt in {domain} als opkomende groeispeler ({city}); koppeling aan gevestigde partijen rond '{project}' versnelt hun maatschappelijke en economische impact.",
        "In het provinciale innovatie-ecosysteem vertegenwoordigt {org} ({dept}) de onmisbare opschalingsdynamiek tussen prille innovatie en commerciële toepassing.",
      ],
      innovatie: [
        "{org} ({city}) is een uitgesproken opkomende scale-up in {domain} die recentelijk vaart maakt met '{project}'; het team van {dept} zorgt voor snelheid en productfocus.",
        "Juist omdat {org} nu volop projecten opstart rond {domain} (waaronder '{project}'), biedt de ontmoeting met grote koplopers directe kansen voor pilotvalidatie en launching customership.",
        "Via {dept} bouwt {org} aan een wendbare nieuwkomer-propositie binnen {domain}, waarbij het project '{project}' een ideaal gespreksthema vormt richting gevestigde partners.",
        "Als jong en ambitieus innovatiebedrijf in {city} vult {org} het R&D-aanbod van de grotere spelers perfect aan met gerichte toepassingsexpertise in '{project}'.",
        "De combinatie van grote onderzoeks- en marktpartijen met het opkomende team van {org} ({dept}) maakt technologische doorstroming direct concreet.",
        "{org} vertaalt recente R&D-inzichten binnen {domain} razendsnel naar werkbare producten via {dept}, waardoor zij een wendbare pilotpartner zijn voor grotere ketenspelers.",
      ],
      netwerk: [
        "{org} ({city}) is zo'n partij die flink in opkomst is en volop nieuwe projecten start in {domain} — hun team van {dept} hoort juist daarom naast de grote spelers te staan.",
        "Door {org} uit te nodigen — specifiek de trekkers achter '{project}' — geef je een veelbelovende groeispeler direct toegang tot het netwerk van de gevestigde orde.",
        "{org} brengt frisse energie en hands-on innovatie vanuit {city}; met {dept} aan tafel ontstaan vanzelf verrassende matches met grotere partijen.",
        "Als opkomend bedrijf rond {domain} heeft {org} met '{project}' al laten zien dat ze doorpakken; dit is het perfecte moment voor hun volgende netwerkstap.",
        "Juist bij een jong bedrijf als {org} zit je via {dept} meteen dicht op de makers en beslissers binnen {domain}.",
        "{org} laat vanuit {city} zien hoe snel nieuwe spelers impact kunnen maken in {domain} wanneer ze de juiste partners uit het ecosysteem treffen.",
      ],
    },
    systeem_leider: {
      bestuurlijk: [
        "{org} ({city}) brengt als gevestigde markt- en systeempartij de benodigde investeringskracht, uitvoeringsorganisatie en infrastructuurschaal voor {domain}.",
        "Via {dept} draagt {org} bij aan de vertaling van strategische ambities rond {domain} naar grootschalige realisatie in Zuid-Holland.",
        "Als toonaangevende ketenspeler in {city} vervult {org} een sleutelrol bij het opschalen van innovaties binnen {domain}, voortbouwend op dossiers als '{project}'.",
        "De aanwezigheid van {org} ({dept}) waarborgt dat vraagstukken rond leveringszekerheid, ketenintegratie en industriële haalbaarheid volwaardig worden meegewogen.",
        "{org} behoort tot de structurele dragers van de Zuid-Hollandse energie-infrastructuur en kan vanuit {dept} nieuwe marktstandaarden helpen vestigen.",
        "Als systeemspeler met aanzienlijke uitvoeringsomvang vormt {org} ({city}) een onmisbaar anker voor langjarige transitie-investeringen rond {domain}.",
      ],
      innovatie: [
        "{org} ({dept}) levert de industriële praktijkcontext en afnamekracht die nodig zijn om vernieuwingen in {domain} voorbij de pilotfase te brengen.",
        "Met lopende initiatieven zoals '{project}' fungeert {org} vanuit {dept} als cruciale schakel tussen techniekontwikkeling en grootschalige exploitatie.",
        "De deelname van {org} ({city}) stelt innovatieve partners in staat om hun oplossingen te toetsen aan reële operationele eisen binnen {domain}.",
        "Door {dept} van {org} aan te haken, wordt directe aansluiting gecreëerd op lopende investeringslijnen en industriële ketens rond {domain}.",
        "Via {dept} brengt {org} concrete systeemvraagstukken uit de praktijk mee, die voor startups en onderzoekers directe aanleiding vormen voor gezamenlijke R&D.",
        "{org} combineert schaalbare infrastructuur met actieve vernieuwingsprogramma's zoals '{project}', wat hen aantrekkelijk maakt als launching customer.",
      ],
      netwerk: [
        "Met {org} ({dept}) zit er een zwaargewicht aan tafel dat weet hoe projecten op schaal van de grond komen in {domain}.",
        "{org} kent de praktijk van binnenuit; het team van {dept} kan voor zowel kennispartners als jongere bedrijven het verschil maken als partner of opdrachtgever.",
        "Als grote speler in {city} brengt {org} slagkracht en marktkennis rond '{project}' mee naar de ontmoeting.",
        "Het netwerk van {org} reikt diep in de keten van {domain}; een gesprek met {dept} opent deuren naar serieuze praktijktoepassing.",
        "Ondanks hun omvang weet {org} via teams als {dept} verrassend goed aan te sluiten bij nieuwe samenwerkingen in Zuid-Holland.",
        "{org} ({city}) geeft als ervaren ketenspeler direct gewicht en realiteitszin aan elk gesprek over {domain}.",
      ],
    },
    publieke_regisseur: {
      bestuurlijk: [
        "{org} vervult als publieke regisseur via {dept} een onmisbare rol bij ruimtelijke inpassing, vergunningverlening en regionale programmatische sturing rond {domain}.",
        "De betrokkenheid van {org} ({dept}) zorgt voor directe koppeling tussen publieke beleidsdoelen, infrastructuurbesluiten en de praktijkvragen van marktpartijen.",
        "Door {org} expliciet via {dept} te betrekken, ontstaat kort-cyclische afstemming over publieke randvoorwaarden voor {domain} in Zuid-Holland.",
        "Als publieke actor in {city} verbindt {org} langetermijndoelen voor klimaat en economie aan concrete gebiedsontwikkeling rond {domain}.",
        "{org} biedt vanuit {dept} het bestuurlijke mandaat en maatschappelijke overzicht dat nodig is om complexe ketenprojecten haalbaar te maken.",
        "Binnen het ecosysteem fungeert {org} ({city}) als regisserende partner die publieke instrumenten en Europese programma's rond {domain} ontsluit.",
      ],
      innovatie: [
        "{org} ({dept}) brengt het cruciale regelgevings- en locatieperspectief in, zodat technische projecten rond {domain} niet vastlopen in vergunningen of ruimtelijke procedures.",
        "Als publieke partner helpt {org} via {dept} om proeftuinen en gebiedsgerichte innovaties rond {domain} bestuurlijk te faciliteren.",
        "De aanwezigheid van {org} ({city}) versnelt het oplossen van niet-technische barrières rond normering, locatiekeuze en publieke co-financiering.",
        "Via {dept} verbindt {org} concrete innovatiebehoeften vanuit het publieke domein rechtstreeks aan technologische aanbieders en kennisinstellingen.",
        "Samenwerking met {org} vergroot de kans dat veelbelovende pilots rond '{project}' sneller doorstromen naar reguliere aanbestedingen en gebiedsimplementatie.",
        "{org} ({dept}) ondersteunt experimenteerruimte en fieldlabs binnen {domain}, wat essentieel is voor praktijkvalidatie van nieuwe technologie.",
      ],
      netwerk: [
        "Zonder publieke rugdekking strandt menig goed idee; {org} ({dept}) zit erbij om juist die verbinding tussen beleid en uitvoering soepel te maken.",
        "{org} brengt via {dept} het overzicht over wat er in de regio speelt en waar overheid en ondernemers elkaar direct kunnen helpen.",
        "Met {org} ({city}) heb je direct de mensen aan boord die de weg weten in vergunningen, subsidies en regionale energietafels rond {domain}.",
        "Via {dept} schakelt {org} opvallend praktisch met marktpartijen en onderzoekers om knelpunten rond {domain} gezamenlijk op te lossen.",
        "{org} vervult in Zuid-Holland een natuurlijke gidsrol voor bedrijven die willen opschalen binnen het publieke krachtenveld van {domain}.",
        "Een goed gesprek met {dept} bij {org} voorkomt maanden uitzoekwerk en opent direct het juiste beleidsnetwerk.",
      ],
    },
    financier_verbinder: {
      bestuurlijk: [
        "{org} fungeert via {dept} als onafhankelijke bruggenbouwer en financieringskatalysator voor nieuwe samenwerkingsverbanden rond {domain}.",
        "Als intermediaire of financierende schakel helpt {org} ({city}) om losse initiatieven in {domain} te bundelen tot financierbare programma's.",
        "De deelname van {org} ({dept}) versterkt het ecosysteem met toegang tot kapitaal, programmamanagement en bovenregionale netwerken.",
        "Vanuit een neutrale ketenpositie verbindt {org} ({city}) publieke investeringsinstrumenten met privaat risicokapitaal rond {domain}.",
        "{org} speelt via {dept} een sleutelrol bij het structureren van consortia die een volgende groei- of investeringsfase ingaan.",
        "Als ecosysteem-verbinder overbrugt {org} de bekende 'valley of death' tussen vroege innovatie en grootschalige marktuitrol binnen {domain}.",
      ],
      innovatie: [
        "{org} ({dept}) vormt de verbindende schakel tussen prille technologie en groeikapitaal, onmisbaar voor opkomende bedrijven en consortia in {domain}.",
        "Via {dept} brengt {org} overzicht over subsidieregelingen, investeerders en open innovatieplatforms binnen {domain}.",
        "{org} ({city}) fungeert als versneller door kansrijke technologische combinaties direct te koppelen aan financieringsroutes en vervolgtrajecten.",
        "Met betrokkenheid van {dept} wordt bij complexe projecten zoals '{project}' vroegtijdig meegedacht over businesscase, IP-strategie en vervolgfinanciering.",
        "{org} signaleert vanuit een brede portefeuille precies welke aanvullende partners of investeringsfondsen nodig zijn om {domain} te versnellen.",
        "Door {org} vroeg aan te sluiten, vergroten R&D-teams en scale-ups de slaagkans richting RVO-regelingen en Europese fondsen.",
      ],
      netwerk: [
        "{org} is bij uitstek de partij die mensen en bedrijven aan elkaar verbindt; met {dept} blijft het na de ontmoeting niet bij praten alleen.",
        "Als katalysator en verbinder in {city} weet {org} precies hoe je nieuwe ideeën rond {domain} omzet in een vliegende start.",
        "Het team van {dept} bij {org} kent half energie-innoverend Zuid-Holland en legt moeiteloos warme introducties tussen ondernemers en investeerders.",
        "Wie zoekt naar de juiste partner, subsidieroute of investeerder rond {domain}, vindt in {org} ({dept}) een uiterst waardevolle gids.",
        "{org} brengt altijd energie en daadkracht mee: hun specialisten uit {dept} denken meteen mee over de vervolgstap naar financiering.",
        "Een ontmoeting met {org} levert naast inhoudelijk advies vrijwel altijd directe toegang op tot nieuwe project- of investeerdersnetwerken.",
      ],
    },
  },
  synergy: {
    projectSynergy: {
      bestuurlijk: [
        "Binnen deze tafel bestaat een aantoonbare samenwerkingsrelatie tussen {org} en {partner} op basis van {count} gedeelde project(en), waaronder '{project}'.",
        "{org} en {partner} bouwen aan deze tafel voort op een bewezen consortiumband rond '{project}', wat direct bestuurlijk vertrouwen en inhoudelijke diepgang geeft.",
        "De aanwezigheid van zowel {org} als {partner} verankert de discussie in lopende samenwerkingen uit het ecosysteem, in het bijzonder rond '{project}'.",
        "Tussen {org} en {partner} is reeds publiek-private of wetenschappelijke samenwerking geregistreerd ('{project}'), wat als vliegwiel dient voor de rest van de tafel.",
        "Op basis van {count} gezamenlijke projectlijn(en) (o.a. '{project}') beschikken {org} en {partner} al over een bewezen samenwerkingsbasis aan tafel.",
      ],
      innovatie: [
        "{org} en {partner} delen aantoonbare projectervaring (o.a. '{project}'), waardoor technische teams aan tafel direct op elkaars kennis kunnen voortbouwen.",
        "Op basis van de geregistreerde samenwerking rond '{project}' vormt het duo {org} × {partner} een sterke inhoudelijke kern waaraan nieuwere partners kunnen aanhaken.",
        "De gezamenlijke trackrecord van {org} en {partner} in '{project}' verlaagt de drempel voor nieuwe werkpakketten en snellere technologie-overdracht.",
        "Met zowel {org} als {partner} aan boord wordt het bewezen netwerk achter '{project}' direct ontsloten voor aanvullende ketenspelers aan dezelfde tafel.",
        "Rondom '{project}' bewezen {org} en {partner} al complementaire R&D-kracht over {count} projectkoppeling(en) heen.",
      ],
      netwerk: [
        "{org} en {partner} kennen de praktijk van samenwerken al vanuit '{project}' — een ideaal ankerpunt om andere tafelgenoten bij aan te haken.",
        "Leuk detail aan deze tafel: {org} en {partner} werkten al samen aan '{project}', waardoor het gesprek meteen concreet wordt en minder ervaren partners kunnen meeliften.",
        "Rondom '{project}' hebben {org} en {partner} elkaar al eerder gevonden; tijdens dit event brengen we precies daar nieuwe bedrijven mee in contact.",
        "Dankzij de samenwerking achter '{project}' hebben {org} en {partner} aan een half woord genoeg om nieuwe tafelpartners op weg te helpen.",
      ],
    },
    talentBridgeSynergy: {
      bestuurlijk: [
        "Daarnaast bestaat tussen {org} en {partner} een concrete talentbrug: uit de carrièrehistorie blijken {count} geregistreerde loopbaanoverstappen tussen beide organisaties, wat het onderlinge begrip aan tafel versterkt.",
        "Ook via de arbeidsmarkt zijn {org} en {partner} aantoonbaar met elkaar verweven ({count} gedeelde carrière-overstappen), wat een natuurlijk vertrouwensfundament biedt.",
        "Naast formele dossiers delen {org} en {partner} directe menselijke kennisuitwisseling via {count} geregistreerde talentbewegingen in het Zuid-Hollandse netwerk.",
        "De talentstroom tussen {org} en {partner} ({count} professionals) laat zien dat beide culturen en werkgebieden nauw op elkaar aansluiten.",
      ],
      innovatie: [
        "Op de werkvloer kennen {org} en {partner} elkaar via {count} geregistreerde carrière-overstappen — ex-collega's vormen vaak de snelste route naar nieuwe R&D-samenwerking.",
        "De arbeidsmarktanalyse toont een directe talentbrug van {count} professionals tussen {org} en {partner}, wat inhoudelijke kennisoverdracht aan deze tafel sterk vereenvoudigt.",
        "Door {count} onderlinge talentbewegingen beschikken teams bij {org} en {partner} al over gedeelde vaktaal en domeinkennis.",
      ],
      netwerk: [
        "Opvallende verbindingsfactor: tussen {org} en {partner} zijn al {count} professionals heen en weer bewogen, dus de kans is groot dat er meteen oude bekenden worden herkend!",
        "Via {count} overstappen in het verleden delen {org} en {partner} al een stukje gezamenlijk DNA — een mooi haakje om het ijs te breken.",
        "Naast zakelijke raakvlakken delen {org} en {partner} ook {count} loopbaankoppelingen, wat het gesprek aan tafel meteen heel natuurlijk maakt.",
      ],
    },
    subsidySynergy: {
      bestuurlijk: [
        "Beide partijen zijn bovendien aantoonbaar actief binnen dezelfde innovatiekaders (zoals {scheme}), wat gezamenlijke programmavorming vereenvoudigt.",
        "Gedeelde ervaring binnen subsidie-instrumenten als {scheme} helpt {org} en andere tafelgenoten om snel richting uitvoerbare publiek-private afspraken te schakelen.",
      ],
      innovatie: [
        "Ervaring met {scheme} bij meerdere tafelpartners verlaagt de opstarttijd voor nieuwe gezamenlijke subsidie- en R&D-aanvragen.",
        "Door bewezen trekkers binnen {scheme} aan één tafel te plaatsen, kunnen vervolgvoorstellen technisch en administratief sneller worden opgebouwd.",
      ],
      netwerk: [
        "Meerdere partijen aan deze tafel — waaronder {org} — kennen de weg binnen {scheme}, handig om samen direct vervolgkansen te spotten.",
      ],
    },
    crossTableBridge: {
      bestuurlijk: [
        "{org} vervult zonder directe 1-op-1 projectband aan deze tafel een strategische bruggenbouwersfunctie vanuit {pillar} en brengt een nieuwe ketenschakel in.",
        "Als bewuste nieuwe introductie doorbreekt {org} bestaande eilandjes binnen {domain} en voegt complementaire capaciteit vanuit {city} toe.",
        "Juist doordat {org} nog niet formeel aan alle overige tafelgenoten is gekoppeld, creëert deze ontmoeting netto nieuwe verbindingen in het Zuid-Hollandse netwerk.",
        "Vanuit {pillar} ({city}) fungeert {org} als essentiële nieuwe schakel om de bestaande alliantie rond deze tafel te verbreden.",
      ],
      innovatie: [
        "{org} voegt als nieuwe schakel rond {domain} een fris technisch of marktperspectief toe dat nog niet via bestaande projecten aan deze tafel vertegenwoordigd was.",
        "De opname van {org} overbrugt een structurele leemte in de waardeketen en koppelt hun expertise in {dept} aan partners waarmee nog geen directe band bestond.",
        "Door {org} naast gevestigde projectpartners te zetten, ontstaat de benodigde kruisbestuiving tussen bewezen consortia en nieuwe technologieën.",
        "Via {dept} brengt {org} nieuwe toepassingskennis rond {domain} aan boord waarmee het bestaande projectnetwerk direct verbreed kan worden.",
      ],
      netwerk: [
        "{org} is bewust als 'frisse blik' aan deze tafel gezet: nog weinig overlap met de rest van de groep, maar inhoudelijk een schot in de roos voor {domain}.",
        "Voor {org} biedt deze tafel directe nieuwe kennismakingen met relevante koplopers rond {domain}.",
        "Juist de combinatie van bekende partners en nieuwkomer {org} ({dept}) zorgt aan deze tafel voor nieuwe energie en onverwachte matches.",
      ],
    },
  },
  companyNarrative: {
    chapter1Title: "1. Strategisch Organisatieprofiel & Positie in Zuid-Holland",
    chapter2Title: "2. Omvang (FTE), Talentmobiliteit & Afdelingen (Wings)",
    chapter3Title: "3. Samenwerkingsnetwerk, Subsidies & Sleutelprojecten",
    chapter4Title: "4. Aanbevolen Gespreksagenda, Aanspreekpunt & Ketenkansen",
    chapter4Intro: "Concrete handvatten om {org} effectief te betrekken in het Zuid-Hollandse energie-innovatie-ecosysteem:",
    contextOpening: {
      bestuurlijk: [
        "{org}{foundedPhrase} is in {city} gepositioneerd als {typeLabel} binnen de innovatiepijler {domain} ({phaseLabel}). {domainContext}",
        "Binnen het Zuid-Hollandse energie-ecosysteem opereert {org}{foundedPhrase} vanuit {city} als {typeLabel} in de fase '{phaseLabel}', met inhoudelijke focus op {domain}. {domainContext}",
        "Als {typeLabel} gevestigd in {city}{foundedPhrase} vervult {org} een herkenbare rol rondom {domain} ({actorGroupLabel}). {domainContext}",
      ],
      innovatie: [
        "Vanuit vestigingslocatie {city}{foundedPhrase} opereert {org} binnen {domain} in de fase '{phaseLabel}'. {domainContext}",
        "Technologisch en marktinhoudelijk positioneert {org}{foundedPhrase} ({city}) zich als {typeLabel} rondom {domain}. {domainContext}",
        "In het Zuid-Hollandse innovatielandschap combineert {org}{foundedPhrase} ({city}) zijn profiel als {typeLabel} met gerichte activiteiten in {domain}. {domainContext}",
      ],
      netwerk: [
        "{org}{foundedPhrase} in {city} vormt een herkenbare schakel binnen {domain} ({actorGroupLabel}). {domainContext}",
        "Gevestigd in {city}{foundedPhrase} maakt {org} als {typeLabel} actief deel uit van de regionale dynamiek rond {domain}. {domainContext}",
        "Binnen het netwerk van {domain} springt {org}{foundedPhrase} vanuit {city} eruit als {typeLabel} in de ontwikkelfase '{phaseLabel}'. {domainContext}",
      ],
    },
    descriptionPrefix: "Profielomschrijving uit het ecosysteem- & bedrijfsregister:",
    fteScaleWithTotalAndEnergy:
      "Qua organisatieomvang telt {org} circa {totalEmployees} totale medewerkers ({sizeBand}), waarvan in de Zuid-Hollandse energiedataset {fteEnergy} directe energie-FTE en profielen zijn geïdentificeerd.",
    fteScaleEnergyOnly:
      "In de Zuid-Hollandse energiedataset vertegenwoordigt {org} circa {fteEnergy} geregistreerde energie-FTE ({sizeBand}).",
    fteScaleBandOnly:
      "Volgens de ecosysteem-classificatie valt {org} in omvangklasse '{sizeBand}', waarmee de organisatie een passend schaalniveau heeft binnen {domain}.",
    affiliatedTalentIntro:
      "Op persoonsniveau zijn {peopleCount} professionals direct gekoppeld aan {org}{variantSuffix}. Daarvan werkt {cleanPct}% in een schone of actief transiterende energierol ({breakdownText}).",
    talentUnlinkedFallback:
      "Voor {org} ligt de nadruk in deze extractie op organisatie-, sector- en projectdata ({fteHint}). De inhoudelijke aansluiting richt zich daardoor direct op het team '{primaryWing}'.",
    wingsPrimaryIntro: "Als voornaamste aanspreekpunt en interne inhoudelijke wing komt '{primaryWing}' naar voren",
    wingsSecondarySuffix: ", aangevuld met {otherWings}",
    mobilityNetMagnet: {
      bestuurlijk: [
        "De arbeidsmarktanalyse over het volledige regionale loopbaanregister toont dat {org} fungeert als duidelijke talentmagneet: tegenover {inflow} geregistreerde instromers staan {outflow} uitstromers (netto {netSigned}). Belangrijke herkomstorganisaties zijn {fromList}, terwijl uitstromend talent onder meer doorstroomt naar {toList}.",
        "{org} realiseert een positief talentensaldo ({netSigned}): {inflow} professionals maakten de overstap richting {org} (o.a. vanuit {fromList}), terwijl {outflow} oud-medewerkers vervolgstappen zetten richting partijen zoals {toList}.",
      ],
      innovatie: [
        "Wat talentstromen betreft trekt {org} netto kennis aan ({inflow} instroom vs. {outflow} uitstroom; saldo {netSigned}). Nieuwe medewerkers brengen vooral ervaring mee van {fromList}, terwijl voormalige specialisten doorstromen naar o.a. {toList}.",
      ],
      netwerk: [
        "{org} trekt meer talent aan dan er vertrekt ({inflow} in vs. {outflow} uit, netto {netSigned}): veel collega's kwamen over van {fromList}, terwijl oud-medewerkers later neerstrijken bij o.a. {toList}.",
      ],
    },
    mobilityTalentIncubator: {
      bestuurlijk: [
        "De loopbaandata laten zien dat {org} een belangrijke kweekvijver vormt voor het regionale energie-ecosysteem: {outflow} professionals stroomden na hun periode bij {org} door naar andere partijen (met name {toList}), tegenover {inflow} instromers (o.a. vanuit {fromList}; netto {netSigned}).",
        "{org} vervult een duidelijke opleidings- en doorstroomrol ({outflow} uitstroom vs. {inflow} instroom, saldo {netSigned}): kennis die bij {org} is opgebouwd vloeit breed het ecosysteem in richting o.a. {toList}.",
      ],
      innovatie: [
        "Als kraamkamer van domeinspecialisten zette {org} {outflow} ervaren professionals door naar o.a. {toList}, terwijl {inflow} instromers binnenkwamen vanuit {fromList} (netto {netSigned}). Dit creëert sterke alumni-lijnen voor consortia.",
      ],
      netwerk: [
        "Je ziet de oud-collega's van {org} overal in het netwerk terug: {outflow} professionals verhuisden naar o.a. {toList}, terwijl {inflow} nieuwe mensen binnenkwamen vanaf {fromList} (netto {netSigned}).",
      ],
    },
    mobilityBalanced: {
      bestuurlijk: [
        "{org} kent een evenwichtige kennisuitwisseling met het regionale netwerk ({inflow} instroom en {outflow} uitstroom). Talent komt binnen vanuit o.a. {fromList} en vindt later vervolgrollen bij o.a. {toList}.",
      ],
      innovatie: [
        "Met {inflow} instromers (o.a. {fromList}) en {outflow} uitstromers (o.a. {toList}) onderhoudt {org} een actieve, wederkerige talentcirculatie in het energiecluster.",
      ],
      netwerk: [
        "Bij {org} is er mooi tweerichtingsverkeer in talent: {inflow} mensen stroomden in vanaf {fromList} en {outflow} stroomden uit richting {toList}.",
      ],
    },
    mobilityInflowOnly: {
      bestuurlijk: [
        "In het geregistreerde talentenverkeer zijn voor {org} {inflow} instromende carrière-stappen geïdentificeerd, met name afkomstig van {fromList}.",
      ],
      innovatie: [
        "Nieuwe energieprofessionals bij {org} brengen aantoonbare ervaring mee vanuit organisaties als {fromList} ({inflow} geregistreerde instroomstappen).",
      ],
      netwerk: [
        "Veel nieuw talent bij {org} ({inflow} carrière-stappen) heeft eerdere ervaring opgedaan bij onder andere {fromList}.",
      ],
    },
    mobilityOutflowOnly: {
      bestuurlijk: [
        "Loopbaanpatronen tonen dat voormalige professionals van {org} ({outflow} geregistreerde uitstroomstappen) zijn doorgestroomd naar andere ecosysteempartners, waaronder {toList}.",
      ],
      innovatie: [
        "Oud-medewerkers van {org} ({outflow} gedetecteerde doorstappen) zijn actief gebleven in het innovatienetwerk bij onder andere {toList}.",
      ],
      netwerk: [
        "Oud-collega's van {org} kom je later weer tegen bij partijen zoals {toList} ({outflow} geregistreerde loopbaanstappen).",
      ],
    },
    fossilTransitionNote:
      "Opvallend is dat {count} van deze instromende professionals rechtstreeks de overstap maakten vanuit traditionele of fossiele energiesectoren richting een schone of transiterende rol.",
    educationNarrative: {
      bestuurlijk: [
        "Opleidingsanalyse onder {alumniCount} professionals met geregistreerde studieachtergrond wijst uit dat talent voornamelijk instroomt vanuit {institutesList}{fieldsClause}.",
      ],
      innovatie: [
        "De kennisbasis van medewerkers ({alumniCount} profielen) steunt sterk op alumni van {institutesList}{fieldsClause}, wat korte lijnen met Zuid-Hollandse kennisinstellingen biedt.",
      ],
      netwerk: [
        "Veel mensen binnen {org} delen een studieachtergrond aan {institutesList}{fieldsClause} — altijd een handig aanknopingspunt richting universiteiten en hogescholen.",
      ],
    },
    networkStrongParagraph: {
      bestuurlijk: [
        "{org} onderhoudt {partnerCount} geverifieerde samenwerkingsrelaties binnen het Zuid-Hollandse netwerk ({collabCount} gezamenlijke projectkoppelingen en {projectCount} unieke projecttitels), opgebouwd uit {typeSummary}.",
      ],
      innovatie: [
        "Met {partnerCount} geregistreerde ketenpartners ({collabCount} projectkoppelingen over {projectCount} unieke projectdossiers, o.a. {typeSummary}) beschikt {org} over een robuust samenwerkingsfundament.",
      ],
      netwerk: [
        "{org} zit al stevig in het netwerk verankerd met {partnerCount} bekende partners en {collabCount} gezamenlijke projectlijnen ({typeSummary}).",
      ],
    },
    networkPartnersLine: "De sterkst verankerde consortium- en ketenpartners zijn: {partnersList}.",
    networkUntappedParagraph: {
      bestuurlijk: [
        "Voor {org} zijn binnen deze Zuid-Hollandse extractie nog geen formele CORDIS- of RVO MIT-consortiumkoppelingen geregistreerd. Juist daarom vormt {org} een kansrijke nieuwe ketenaansluiting binnen {domain}.",
      ],
      innovatie: [
        "{org} is nog niet gekoppeld in formele Zuid-Hollandse subsidieconsortia rond {domain}, wat directe ruimte biedt om via een eerste R&D-verkenning of MIT-consortium aan te sluiten.",
      ],
      netwerk: [
        "In de officiële projectlijsten zien we {org} nog niet terug met directe Zuid-Hollandse consortia — precies het soort partij waarvoor nieuwe ecosysteem-introducties het grootste verschil maken!",
      ],
    },
    subsidyTrackRecordParagraph: {
      bestuurlijk: [
        "Uit de gekoppelde subsidieregisters blijkt voor {org} een geregistreerd trackrecord van {projectCount} project(en) met een totaal toegekend bedrag van {totalEur}{yearClause}{coordClause}.",
      ],
      innovatie: [
        "Binnen publieke innovatieprogramma's haalde {org} {projectCount} geregistreerde subsidietoekenning(en) binnen ({totalEur}{yearClause}{coordClause}).",
      ],
      netwerk: [
        "Ook qua innovatiesubsidies timmert {org} stevig aan de weg: {projectCount} projecten goed voor {totalEur}{yearClause}.",
      ],
    },
    subsidySchemesLine: "Actieve en historische innovatieregelingen bij deze organisatie omvatten onder meer: {schemes}.",
    talentBridgeNetworkLine: {
      bestuurlijk: [
        "Via onderlinge arbeidsmobiliteit heeft {org} bovendien directe talentbruggen met onder andere {bridgesList}.",
      ],
      innovatie: [
        "Aanvullend delen ex-medewerkers werkervaring met {bridgesList}, wat directe inhoudelijke ingangen creëert naast formele consortia.",
      ],
      netwerk: [
        "Qua talentuitwisseling zijn er al warme lijntjes met {bridgesList}.",
      ],
    },
    chainReasonComplement: "Complementaire ketenschakel vanuit {pillar} ({city}) zonder geregistreerde directe projectoverlap.",
    chainReasonSamePillar: "Sterke aanvulling binnen {pillar} als {archetype} in de regio {city}.",
    chainHookProject: "Verken raakvlakken rond '{project}' en mogelijke samenwerking met {city}.",
    chainHookGeneric: "Organiseer een bilaterale ketenintroductie rond {pillar} en gezamenlijke Zuid-Hollandse pilots.",
    topicScaleProject: "Doorvertaling en opschaling van opgebouwde resultaten rond '{project}' met Zuid-Hollandse ketenpartners",
    topicExploreChain: "Gerichte verkenning van nieuwe ketenverbindingen met partijen zoals {opportunities}",
    recommendedContactWithProject: "Benader idealiter 1 à 2 sleutelpersonen vanuit {primaryWing} met directe betrokkenheid bij '{project}'.",
    recommendedContactGeneric: "Benader idealiter 1 à 2 sleutelpersonen vanuit {primaryWing} rond {domain}.",
    closingNote: {
      bestuurlijk: "Advies voor opvolging: gebruik dit dossier als voorbereiding voor een bilateraal kennismakingsgesprek of plaats {org} (via {primaryWing}) direct aan tafel bij een thematische rondetafel rond {pillar}.",
      innovatie: "Vervolgstap: toets tijdens de eerste verkenning met {primaryWing} welke voorgestelde ketenpartners direct inzetbaar zijn voor een RVO MIT- of Horizon-vervolgvoorstel.",
      netwerk: "Praktische tip: deel vooraf het korte partneroverzicht en de concept-uitnodiging uit Appendix B zodat het team van {primaryWing} direct inhoudelijk kan aanhaken.",
    },
  },
  eventNarrative: {
    defaultEventTitle: "Strategische Bijeenkomst",
    subTableWord: "gesprekstafel",
    subTableWordPlural: "gesprekstafels",
    chapter1Heading: "1. Bestuurlijke Samenvatting & Aanleiding",
    chapter2Heading: "2. Ecosysteem-Architectuur: Gevestigde Orde × Opkomende Scale-ups",
    chapter3Heading: "3. Tafel-voor-Tafel Samenstelling, Projectsynergie & Talentbruggen",
    chapter3Intro: "Elke sub-tafel is geoptimaliseerd om bewezen samenwerkingskernen én gedeelde talentlijnen te verbinden met nieuwe ketenpartners.",
    chapter4Heading: "Appendix A — Specifiek Uitnodigingsadvies: Afdelingen (Wings) & Projectteams",
    chapter4Intro: "Overzicht per genodigde organisatie van de aanbevolen afdeling of faculteitswing, het concrete verbindingsbewijs (project, subsidie of talentbrug) en de inhoudelijke motivatie.",
    chapter5AgendaHeading: "4. Aanbevolen Gespreksagenda & Vervolgstappen",
    chapter5AgendaIntro: "Op basis van de geactiveerde transitiedomeinen en projectprofielen adviseren wij onderstaande gespreksonderwerpen:",
    execSummaryLead: {
      bestuurlijk: [
        "Voor de bijeenkomst \"{title}\" is op basis van Zuid-Hollandse ecosysteem-, subsidie-, talent- en organisatiedata een doelgerichte selectie van {orgCount} organisaties samengesteld (verdeeld over {tableCount} {tableWord}). De opzet betreft {purposePhrase}.",
        "Deze strategische selectie brengt voor \"{title}\" {orgCount} complementaire organisaties bijeen aan {tableCount} {tableWord}. De bijeenkomst is vormgegeven als {purposePhrase}.",
      ],
      innovatie: [
        "Voor \"{title}\" brengt het selectiemodel {orgCount} innovatieve organisaties en onderzoeksteams samen over {tableCount} {tableWord}, opgezet als {purposePhrase}.",
        "Op basis van project-, R&D- en talentdata zijn voor \"{title}\" {orgCount} organisaties geselecteerd ({tableCount} {tableWord}) voor {purposePhrase}.",
      ],
      netwerk: [
        "Voor \"{title}\" schuiven {orgCount} geselecteerde organisaties aan over {tableCount} {tableWord}, samenkomend voor {purposePhrase}.",
        "Met {orgCount} zorgvuldig gekozen organisaties verdeeld over {tableCount} {tableWord} biedt \"{title}\" precies de juiste mix voor {purposePhrase}.",
      ],
    },
    execSummaryPromptPrefix: "Als inhoudelijk uitgangspunt is gekozen voor:",
    archMethodologyNote:
      "Het selectiemodel voor bijeenkomsten stuurt bewust op verifieerbare organisatiedata: afdelingen/faculteiten, subsidieregisters (CORDIS Horizon Europe, RVO MIT, SDE++), arbeidsmobiliteit (talentbruggen) en geregistreerde samenwerkingsprojecten.",
    archMixSummary:
      "De groep combineert bewust {mixList}. Daarmee ontstaan aan tafel zowel {projectLinks} bewezen samenwerkingskoppelingen rond {distinctProjects} concrete innovatieprojecten als {talentBridges} directe talentbruggen uit gedeelde carrièrehistorie, naast gericht georganiseerde nieuwe introducties.",
    tableAnchorEmergingMix: {
      bestuurlijk: [
        "{tableLabel} ({seatCount} organisaties) koppelt gevestigde dragers zoals {anchors} rechtstreeks aan opkomende vernieuwers zoals {emerging}.",
        "Aan {tableLabel} ({seatCount} organisaties) ontmoeten zwaargewichten zoals {anchors} direct de groeiende innovatiekracht van {emerging}.",
      ],
      innovatie: [
        "{tableLabel} ({seatCount} organisaties) brengt de R&D- en schaalcapaciteit van {anchors} samen met wendbare toepassingskennis van {emerging}.",
      ],
      netwerk: [
        "{tableLabel} ({seatCount} organisaties) zet gevestigde namen als {anchors} gezellig maar doelgericht naast frisse spelers zoals {emerging}.",
      ],
    },
    tableBalancedMix: {
      bestuurlijk: [
        "{tableLabel} brengt {seatCount} complementaire organisaties bijeen ({orgs}).",
      ],
      innovatie: [
        "{tableLabel} bundelt {seatCount} complementaire teams en projectlijnen ({orgs}).",
      ],
      netwerk: [
        "{tableLabel} combineert {seatCount} partijen die elkaar inhoudelijk versterken ({orgs}).",
      ],
    },
    cardSharedPartnerSuffix:
      "Daarnaast vormt de gedeelde samenwerking met {partner} ({count} project(en), o.a. '{project}') een directe brug aan tafel.",
    cardTalentBridgeSuffix:
      "Bovendien deelt {org} via {moves} carrière-overstappen een aantoonbare talentbrug met tafelgenoot {partner}.",
    cardSubsidySuffix:
      "Opvallend detail: vanuit publieke innovatieregelingen ({schemes}) bracht {org} al {totalEur} aan onderzoeks- en transitiefinanciering mee.",
    whoToInviteWithProject: "Nodig 1 à 2 sleutelpersonen van {dept} uit met directe betrokkenheid bij '{project}'.",
    whoToInviteGeneric: "Nodig 1 à 2 inhoudelijke vertegenwoordigers vanuit {dept} uit.",
    closingNote: {
      bestuurlijk:
        "Advies voor opvolging: borg per tafel één trekkende partner (kennisanker of systeemleider) en koppel opkomende scale-ups binnen 14 dagen na de bijeenkomst aan concrete vervolgafspraken.",
      innovatie:
        "Vervolgstap: noteer per tafel de meest kansrijke R&D- of pilotcombinatie en toets direct welke RVO MIT-, TKI- of Horizon-regeling als katalysator kan dienen.",
      netwerk:
        "Praktische tip: deel vooraf het korte project- en partneroverzicht per tafel zodat de genodigde teams elkaar tijdens de kennismaking direct op inhoud vinden.",
    },
  },
  mail: {
    defaultLocationEvent: "Provinciehuis Zuid-Holland / InnovationQuarter",
    defaultLocationCompany: "Provinciehuis Zuid-Holland / Online",
    defaultOrganizer: "Provincie Zuid-Holland — EIE Team",
    dateTbd: "[Datum nader te bepalen]",
    timeTbd: "[Tijd nader te bepalen]",
    timeUnitSuffix: "uur",
    fallbackMates: "andere Zuid-Hollandse koplopers",
    eventSubjectPattern: "Uitnodiging: {title} — Afvaardiging {org} ({dept})",
    eventPracticalHeading: "Praktische gegevens:",
    eventPracticalEvent: "Bijeenkomst",
    eventPracticalDateTime: "Datum & tijd",
    eventPracticalLocation: "Locatie",
    eventPracticalDelegation: "Gewenste afvaardiging: 1 à 2 vertegenwoordigers vanuit {dept}",
    eventPracticalProjectSuffix: " (bij voorkeur betrokken bij '{project}')",
    eventSignOff: "Met vriendelijke groet,",
    greetings: {
      bestuurlijk: [
        "Geachte collega's van {dept} ({org}),",
        "Geacht team van {dept} bij {org},",
      ],
      innovatie: [
        "Beste team van {dept} ({org}),",
        "Beste collega's van {dept} bij {org},",
      ],
      netwerk: [
        "Beste collega's van {dept} ({org}),",
        "Hoi team van {dept} bij {org},",
      ],
    },
    openingLead: {
      bestuurlijk: [
        "Vanuit het netwerk voor het Energy Innovation Ecosystem (EIE) Zuid-Holland organiseren wij {formatPhrase} onder de titel \"{title}\".",
        "Graag nodigen wij een gerichte afvaardiging van {org} — en in het bijzonder uw afdeling {dept} — uit voor {formatPhrase}: \"{title}\".",
      ],
      innovatie: [
        "Voor het versnellen van samenwerking rond {domain} organiseren wij {formatPhrase} getiteld \"{title}\".",
        "Graag nodigen wij sleutelspelers van {dept} binnen {org} uit voor {formatPhrase}: \"{title}\".",
      ],
      netwerk: [
        "Binnenkort brengen wij een select gezelschap uit de Zuid-Hollandse energie-innovatie bij elkaar voor {formatPhrase}: \"{title}\".",
        "Vanuit EIE Zuid-Holland organiseren wij {formatPhrase} (\"{title}\"), en {org} — specifiek het team van {dept} — mag daar absoluut niet ontbreken!",
      ],
    },
    whyYouProjectLead: {
      bestuurlijk: [
        "De keuze voor uw specifieke afdeling hangt direct samen met uw sterke positie op het gebied van {domain}, in het bijzonder het project '{project}'.",
        "Uw betrokkenheid bij '{project}' maakt de expertise vanuit {dept} van grote strategische waarde voor het gesprek over {promptSummary}.",
      ],
      innovatie: [
        "Wij richten deze uitnodiging specifiek op {dept} vanwege uw concrete trackrecord in {domain}, waaronder het project '{project}'.",
        "Juist de mensen achter '{project}' binnen {dept} kunnen aan tafel waardevolle praktijkinzichten delen rondom {promptSummary}.",
      ],
      netwerk: [
        "We kloppen specifiek bij {dept} aan omdat jullie met projecten als '{project}' precies op het thema {domain} het verschil maken.",
        "Vooral de collega's die betrokken zijn bij '{project}' willen we graag een plek geven rondom {promptSummary}.",
      ],
    },
    whyYouTalentBridgeLead: {
      bestuurlijk: [
        "Uw afdeling ({dept}) is geselecteerd op basis van uw sleutelrol in {domain} en de opvallende kennis- en talentlijnen die {org} verbindt met andere Zuid-Hollandse koplopers rond {promptSummary}.",
      ],
      innovatie: [
        "Zowel uw inhoudelijke focus binnen {domain} als de gedeelde carrière- en samenwerkingslijnen in het regionale netwerk maken {dept} de aangewezen gesprekspartner rond {promptSummary}.",
      ],
      netwerk: [
        "Uit het ecosysteem blijkt dat {org} al sterke talent- en kennisbanden heeft met diverse partners aan tafel — precies waarom we jullie team van {dept} er graag bij hebben voor {promptSummary}.",
      ],
    },
    whyYouNoProjectLead: {
      bestuurlijk: [
        "De keuze voor uw afdeling ({dept}) komt voort uit uw sleutelrol binnen {domain} in Zuid-Holland en uw aansluiting op {promptSummary}.",
        "Wij nodigen specifiek vertegenwoordiging van {dept} uit vanwege de directe raakvlakken met {domain}.",
      ],
      innovatie: [
        "We nodigen specifiek {dept} uit vanwege uw diepgaande expertise in {domain} en uw potentie om bij te dragen aan {promptSummary}.",
        "Binnen deze bijeenkomst is de inbreng van {dept} essentieel om kennis, uitvoering en innovatie rond {domain} aan elkaar te verbinden.",
      ],
      netwerk: [
        "We hebben specifiek aan {dept} gedacht omdat jullie werk in {domain} naadloos aansluit bij {promptSummary}.",
        "De expertise van {dept} rond {domain} maakt jullie een heel waardevolle gesprekspartner tijdens deze bijeenkomst.",
      ],
    },
    tableMatesTeaser: {
      bestuurlijk: [
        "Aan uw tafel ({subTable}) schuiven onder andere {tableMates} aan — een bewuste combinatie van bewezen partners en opkomende spelers om direct vervolgafspraken mogelijk te maken.",
        "Uw delegatie wordt in {subTable} gekoppeld aan {tableMates}, waarmee zowel gevestigde ketenkennis als vernieuwende oplossingen vertegenwoordigd zijn.",
      ],
      innovatie: [
        "In {subTable} zit u aan tafel met onder meer {tableMates}. Zo verbinden we bewezen R&D- en consortiumpartijen direct met wendbare vernieuwers.",
        "We koppelen {dept} in {subTable} gericht aan {tableMates} om te verkennen waar lopende projecten en nieuwe technieken elkaar kunnen versterken.",
      ],
      netwerk: [
        "Tijdens de bijeenkomst delen jullie {subTable} met o.a. {tableMates} — een mooie mix van vertrouwde namen en vernieuwende spelers uit de regio.",
        "Aan {subTable} brengen we jullie samen met {tableMates}; precies de partijen waar nieuwe samenwerkingen of frisse ideeën uit kunnen ontstaan.",
      ],
    },
    closings: {
      bestuurlijk: [
        "Mogen wij 1 à 2 collega's vanuit {dept} (bij voorkeur met directe betrokkenheid bij bovengenoemd thema) namens {org} verwelkomen? Wij ontvangen uw reactie of doorverwijzing naar de juiste collega graag per kerende mail.",
        "Zou u deze uitnodiging willen doorgeleiden naar de relevante project- of afdelingsleiders binnen {dept}? Wij kijken ernaar uit u namens {org} te ontvangen.",
      ],
      innovatie: [
        "Kunnen wij rekenen op 1 of 2 collega's vanuit {dept} die direct inhoudelijk meepraten? Laat gerust weten wie namens {org} aansluit, of stuur deze uitnodiging door naar het betrokken projectteam.",
        "We horen graag of iemand uit {dept} namens {org} kan aanschuiven — we reserveren in ieder geval alvast een plek aan {subTable}.",
      ],
      netwerk: [
        "Laat je even weten of jullie vanuit {dept} met 1 of 2 collega's aansluiten (of stuur dit bericht gerust door naar de collega's van het projectteam)? We kijken ernaar uit jullie te zien!",
        "Zien we iemand vanuit {dept} van {org} bij {title}? Een kort seintje is genoeg — dan houden wij een mooie plek vrij!",
      ],
    },
    companySubjectPattern: "Kennismaking & Ecosysteemkansen Zuid-Holland: {org} ({dept})",
    companyGreetings: {
      bestuurlijk: ["Geachte collega's van {dept} ({org}),"],
      innovatie: ["Beste team van {dept} bij {org},"],
      netwerk: ["Beste collega's van {dept} ({org}),"],
    },
    companyOpenings: {
      bestuurlijk: [
        "Vanuit het Energy Innovation Ecosystem (EIE) Zuid-Holland brengen wij de sleutelorganisaties rondom {domain} gericht in beeld en nodigen wij graag vertegenwoordiging van {org} ({city}) uit voor een verkennend gesprek.",
      ],
      innovatie: [
        "In het kader van onze provinciale innovatieprogrammering rond {domain} zoeken wij actief aansluiting bij inhoudelijke trekkers binnen {dept} van {org}.",
      ],
      netwerk: [
        "Graag leggen wij vanuit het Zuid-Hollandse energie-innovatienetwerk (EIE) kort contact met jullie team van {dept} bij {org} in {city}!",
      ],
    },
    companyEvidenceProject:
      "Aanleiding hiervoor is onder meer uw sterke betrokkenheid bij '{project}'{partnerClause}.",
    companyEvidencePartner:
      "Aanleiding is onder meer uw bewezen samenwerking binnen het ecosysteem met onder andere {partner} rond {domain}.",
    companyEvidenceGeneric:
      "Uw profiel als {archetype} binnen {domain} maakt {org} een zeer relevante gesprekspartner in de regio.",
    companyOpportunityChain:
      "Concreet zien wij veelbelovende dwarsverbanden tussen {dept} en Zuid-Hollandse ketenpartijen zoals {opportunities} rondom {agendaTopic}.",
    companyOpportunityGeneric:
      "Wij bespreken graag hoe lopende projectlijnen vanuit {dept} nog beter kunnen aanhaken op lopende consortia en subsidiekansen (zoals RVO MIT en Horizon Europe).",
    companyProposalHeading: "Voorstel voor afstemming:",
    companyProposalFocus: "Focusonderwerp",
    companyProposalDateTime: "Datum & tijd",
    companyProposalLocation: "Locatie",
    companyProposalContact: "Gewenst aanspreekpunt: 1 à 2 collega's vanuit {dept}",
    companyClosings: {
      bestuurlijk: [
        "Mogen wij met een van de betrokken collega's vanuit {dept} een kort bilateraal gesprek inplannen (of ontvangt de juiste projectleider graag een doorstuurbericht)?",
      ],
      innovatie: [
        "Heeft iemand vanuit {dept} binnenkort 45 minuten tijd om kansrijke projectkoppelingen rond {domain} door te nemen?",
      ],
      netwerk: [
        "Lijkt het jullie leuk om vrijblijvend kennis te maken (online of bij jullie in {city})? Stuur gerust een paar datums of deel dit bericht met de betrokken collega!",
      ],
    },
  },
};
