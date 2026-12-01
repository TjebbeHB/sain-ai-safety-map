import type { EventFormatType, OrgArchetype } from "./coalitionEngine";

export type ReportTone = "bestuurlijk" | "innovatie" | "netwerk";

export interface EventFormatProfile {
  id: EventFormatType;
  label: string;
  shortLabel: string;
  icon: string;
  defaultDurationMinutes: number;
  purposeVariants: Record<ReportTone, string[]>;
  formatDynamics: string[];
  mailFormatPhrase: Record<ReportTone, string[]>;
}

export const EVENT_FORMAT_PROFILES: Record<EventFormatType, EventFormatProfile> = {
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
      ],
      innovatie: [
        "een gerichte innovatieborrel waar R&D-afdelingen, projectteams en opkomende scale-ups nieuwe technische en commerciële combinaties verkennen",
        "een dynamische meetup die bewezen consortiumpartners verbindt met jonge technologie-aanbieders om nieuwe pilotkansen aan te jagen",
        "een energieke ecosysteem-borrel rondom gedeelde projectdossiers, gericht op directe kruisbestuiving tussen lab, netwerk en markt",
      ],
      netwerk: [
        "een inspirerende netwerkborrel waar de juiste afdelingen en projectteams elkaar in een ontspannen setting leren kennen",
        "een zorgvuldig samengestelde borrel die oude projectbekenden samenbrengt met frisse nieuwkomers in het Zuid-Hollandse energieveld",
        "een open en verbindende ontmoeting waar één goed gesprek aan een statafel kan uitgroeien tot het volgende innovatieproject",
      ],
    },
    formatDynamics: [
      "De opzet met overzichtelijke gesprekstafels voorkomt dat genodigden blijven hangen in hun eigen vaste kring en stimuleert natuurlijke ontmoetingen tussen grote kennisinstellingen en opkomende scale-ups.",
      "Door per organisatie gericht één of twee afdelingen/projectteams uit te nodigen, ontstaat direct inhoudelijke diepgang zonder het formele karakter van een vergadering.",
      "Elke sub-tafel fungeert tijdens de borrel als natuurlijk startpunt voor kennismakingen rond een herkenbaar gezamenlijk projectthema.",
    ],
    mailFormatPhrase: {
      bestuurlijk: [
        "een exclusieve netwerkborrel voor sleutelorganisaties binnen het Zuid-Hollandse energie-innovatie-ecosysteem",
        "een gecureerde bestuurlijk-inhoudelijke netwerkbijeenkomst",
      ],
      innovatie: [
        "een gerichte innovatieborrel waar projectleiders, R&D-teams en opkomende koplopers samenkomen",
        "een informele ecosysteem-meetup rond nieuwe samenwerkingskansen",
      ],
      netwerk: [
        "een kleinschalige, inspirerende netwerkborrel",
        "een informele kennismakingsborrel met geselecteerde partners uit de regio",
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
      ],
      innovatie: [
        "een inhoudelijke rondetafel waar technische kopstukken en marktpartijen knelpunten vertalen naar opschaalbare projectafspraken",
        "een gefocuste werksessie waarin gedeelde R&D-ervaringen worden benut om nieuwe innovaties sneller naar TRL 7–9 te brengen",
        "een probleem-oplossende expert-tafel die wetenschappelijke doorbraken koppelt aan concrete implementatie bij marktpartijen",
      ],
      netwerk: [
        "een interactieve rondetafelsessie waar elke deelnemer aan tafel zit vanuit een specifieke rol in de keten",
        "een praktische werksessie met korte lijnen tussen beleidsmakers, kennispartners en ondernemers",
        "een compacte dialoogtafel gericht op het direct leggen van werkrelaties die na afloop direct opvolging krijgen",
      ],
    },
    formatDynamics: [
      "De indeling in gerichte sub-tafels garandeert dat elke tafel een volledige keten aan tafel heeft: kennisontwikkeling, uitvoering, publieke randvoorwaarden en schaalcapaciteit.",
      "Doordat gevestigde consortiumpartners gecombineerd worden met opkomende uitdagers, wordt Tunnelvisie voorkomen en komen knelpunten uit zowel grootbedrijf als MKB op tafel.",
      "Elke organisatie levert gerichte domeinvertegenwoordiging vanuit het genoemde team, zodat direct mandaat en inhoudelijke kennis aanwezig zijn.",
    ],
    mailFormatPhrase: {
      bestuurlijk: [
        "een besloten strategische rondetafelsessie",
        "een bestuurlijk-inhoudelijke werksessie",
      ],
      innovatie: [
        "een verdiepende innovatie-rondetafel",
        "een gerichte expert-werksessie",
      ],
      netwerk: [
        "een interactieve rondetafelbijeenkomst",
        "een praktische ketensessie",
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
      ],
      innovatie: [
        "een technische consortium kick-off waarin bestaande samenwerkingsprojecten dienen als springplank voor vervolgonderzoek en pilots",
        "een R&D-matchmakingsessie waar specifieke onderzoeksafdelingen en innovatieve MKB-bedrijven werkpakketten rond nieuwe calls verkennen",
        "een project-gedreven coalitiesessie die sterke IP-houders en fieldlabs koppelt aan commerciële lanceerklanten",
      ],
      netwerk: [
        "een praktische consortium-meetup om rond lopende projectlijnen de juiste nieuwe partners aan te haken",
        "een energieke project-matchmaking waar bestaande projectteams kennis maken met aanvullende specialisten uit de regio",
        "een doelgerichte kick-off om sneller van losse ideeën naar een gedragen samenwerkingsaanvraag te komen",
      ],
    },
    formatDynamics: [
      "De samenstelling bouwt expliciet voort op bewezen samenwerkingen uit de CORDIS- en RVO MIT-registers, zodat vertrouwen en gedeelde projectervaring direct aan tafel zitten.",
      "Opkomende startups en scale-ups zijn bewust gekoppeld aan zware R&D-ankers om nieuwe technologieën snel in consortiumverband te kunnen valideren.",
      "Door per organisatie het exacte projectteam en de betrokken wing aan te wijzen, kan direct op inhoudelijk werkpakketniveau worden geschakeld.",
    ],
    mailFormatPhrase: {
      bestuurlijk: [
        "een strategische consortium-verkenning",
        "een coalitiebijeenkomst voor nieuwe gezamenlijke innovatieprogramma's",
      ],
      innovatie: [
        "een consortium kick-off & R&D-matchmakingsessie",
        "een projectgerichte consortiumbijeenkomst",
      ],
      netwerk: [
        "een project-matchmaking voor nieuwe consortiumkansen",
        "een praktische partnerbijeenkomst rond nieuwe innovatieprojecten",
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
      ],
      innovatie: [
        "een techniek- en praktijkgerichte velddag waar demonstratieprojecten, testopstellingen en nieuwe prototypes centraal staan",
        "een innovatiediner en showcase waar R&D-wings en scale-ups directe feedback uit de keten ophalen op lopende pilots",
        "een verdiepende veldontmoeting rond operationele installaties, fieldlabs en nieuwe systeemintegraties",
      ],
      netwerk: [
        "een inspirerend werkbezoek met ruimte voor inhoudelijke ontmoetingen op de werkvloer",
        "een laagdrempelige showcase-middag waar projectteams hun werk laten zien en nieuwe partners ontmoeten",
        "een verbindende innovatiedag die het verhaal achter de cijfers en projecten tastbaar maakt",
      ],
    },
    formatDynamics: [
      "Door bekende fieldlab- en kennispartners te combineren met jonge scale-ups krijgen bezoekers zowel bewezen schaal als aanstormend talent te zien.",
      "De sub-groepen zijn zo ingericht dat bezoekende partijen in kleine kring met directe projectuitvoerders in gesprek gaan.",
      "De keuze voor specifieke afdelingen zorgt ervoor dat niet alleen algemene woordvoerders, maar juist de inhoudelijke trekkers uit de projecten het gesprek voeren.",
    ],
    mailFormatPhrase: {
      bestuurlijk: [
        "een exclusieve innovatie-showcase en bestuurlijk werkbezoek",
        "een praktijkbijeenkomst rond Zuid-Hollandse koploperprojecten",
      ],
      innovatie: [
        "een techniek- & innovatieshowcase op locatie",
        "een praktijkgericht werkbezoek en ketenontmoeting",
      ],
      netwerk: [
        "een inspirerend werkbezoek en netwerkmoment",
        "een gezamenlijke innovatie-showcase",
      ],
    },
  },
};

export interface DomainNarrative {
  themeHeadline: string;
  regionalContext: Record<ReportTone, string[]>;
  agendaTopics: string[];
}

export const DOMAIN_NARRATIVES: Record<string, DomainNarrative> = {
  SOLAR_PV: {
    themeHeadline: "Zonne-energie, PV-innovatie & Systeeminpassing",
    regionalContext: {
      bestuurlijk: [
        "In Zuid-Holland verschuift de opgave voor zonne-energie van louter volume-uitrol naar hoogwaardige ruimtelijke inpassing, netvriendelijke aansluiting en technologische vernieuwing (zoals BIPV, drijvende PV en hoogrendementscellen).",
        "De provincie combineert een sterke onderzoekstraditie rond fotovoltaïsche technologie met pioniers in zon-op-water, agrivoltaics en slimme gelijkstroom-oplossingen.",
      ],
      innovatie: [
        "De volgende groeifase van zonne-energie vraagt om nauwe aansluiting tussen materiaalinnovatie (perovskiet, lichtgewicht modules, bifacialiteit), systeemintegratie op het elektriciteitsnet en schaalbare productie in de regio.",
        "Door kennisgroepen rond opto-elektronische materialen en vermogenselektronica te koppelen aan jonge PV-ontwikkelaars ontstaan directe kansen voor efficiëntere opwek en netontlastende concepten.",
      ],
      netwerk: [
        "Rondom zonnepanelen gebeurt er enorm veel in Zuid-Holland: van wereldwijd toonaangevend celonderzoek tot jonge bedrijven die zon-PV combineren met glastuinbouw, scheepvaart of offshore-locaties.",
        "Door de juiste PV-afdelingen en snelgroeiende zonne-energiebedrijven aan één tafel te zetten, ontstaan direct nieuwe koppelingen tussen uitvinders, installateurs en netpartijen.",
      ],
    },
    agendaTopics: [
      "Netvriendelijke inpassing van grootschalige dak-PV, zon-op-water en gelijkstroom-microgrids",
      "Doorvertaling van nieuw materiaal- en module-onderzoek (zoals tandem- en lichtgewicht PV) naar Nederlandse maakbedrijven",
      "Kansen voor dubbelfuncties: zonne-energie in glastuinbouw, havens, bedrijventerreinen en maritieme toepassingen",
    ],
  },
  GRID_CONGESTION: {
    themeHeadline: "Netcongestie, Kabelinfrastructuur & Systeemflexibiliteit",
    regionalContext: {
      bestuurlijk: [
        "Netcongestie vormt momenteel een van de meest urgente knelpunten voor zowel verduurzaming als economische groei op Zuid-Hollandse bedrijventerreinen en in de glastuinbouw.",
        "Het versnellen van netverzwaring vraagt om gelijktijdige afstemming tussen netbeheerders, overheden, grootverbruikers en leveranciers van slimme flexibiliteitsoplossingen.",
      ],
      innovatie: [
        "Naast fysieke netuitbreiding bieden energiehubs, DC-microgrids, slimme onderstations en geautomatiseerd congestiemanagement direct benutbare ruimte op het bestaande elektriciteitsnet.",
        "De combinatie van netmodellen, vermogenselektronica en praktijkpilots bij energiecollectieven vormt de sleutel tot snellere aansluitmogelijkheden.",
      ],
      netwerk: [
        "Iedereen merkt de gevolgen van een vol stroomnet; juist daarom is het cruciaal om netbeheerders, technische onderzoekers en wendbare aanbieders van slimme sturing bij elkaar aan tafel te brengen.",
        "Door partijen met concrete congestie-projecten direct te koppelen aan opkomende software- en opslagbedrijven wordt de beschikbare netcapaciteit slimmer benut.",
      ],
    },
    agendaTopics: [
      "Praktische inrichting van lokale energiehubs en groepscontracten op bedrijventerreinen",
      "Snellere inzet van batterij-opslag, DC-netten en flexibiliteitsdiensten tegen piekbelasting",
      "Afstemming tussen netinvesteringsplannen en ruimtelijk-economische gebiedsontwikkeling",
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
      ],
      innovatie: [
        "Innovaties in grotere rotorontwerpen, drijvende windconcepten, offshore onderhoudsrobotica en systeemintegratie op zee vragen om intensieve samenwerking tussen maritieme koplopers, kennisinstellingen en toeleveranciers.",
      ],
      netwerk: [
        "Van havenkade tot hoogspanningsaansluiting op land: Zuid-Hollandse offshore-experts en jonge technologiebedrijven kunnen elkaar enorm versterken rond wind op zee.",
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
      ],
      innovatie: [
        "De opslagsector ontwikkelt zich razendsnel richting veiligere celchemie, modulaire BESS-systemen, tweede-levenbatterijen en slimme aansturing op energie- en onbalansmarkten.",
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
      ],
      innovatie: [
        "Juist op de raakvlakken tussen sectoren ontstaan de meest kansrijke doorbraken — wanneer bewezen R&D-capaciteit en marktkracht worden gekoppeld aan wendbare startups en scale-ups.",
        "Deze samenstelling benut aantoonbare projectervaring uit Europese en nationale innovatieregelingen als fundament voor nieuwe initiatieven.",
      ],
      netwerk: [
        "Een sterk innovatie-ecosysteem draait om mensen en teams die elkaar weten te vinden op het juiste moment — precies daarom brengt deze selectie complementaire afdelingen en projecten bij elkaar.",
      ],
    },
    agendaTopics: [
      "Koppeling van lopend toegepast onderzoek aan concrete demonstratie- en opschalingsprojecten",
      "Versterken van de regionale toeleveringsketen en zichtbaarheid van opkomende scale-ups",
      "Weghalen van knelpunten rond regelgeving, infrastructuur en vroege-fase financiering",
    ],
  },
};

export function getDomainNarrative(domainKey?: string, pillar?: string): DomainNarrative {
  if (domainKey && DOMAIN_NARRATIVES[domainKey]) {
    return DOMAIN_NARRATIVES[domainKey];
  }
  const p = (pillar || "").toLowerCase();
  if (p.includes("solar") || p.includes("zon")) return DOMAIN_NARRATIVES.SOLAR_PV;
  if (p.includes("grid") || p.includes("net")) return DOMAIN_NARRATIVES.GRID_CONGESTION;
  if (p.includes("hydrogen") || p.includes("waterstof")) return DOMAIN_NARRATIVES.H2_ELECTROLYSIS;
  if (p.includes("wind")) return DOMAIN_NARRATIVES.OFFSHORE_WIND;
  if (p.includes("storage") || p.includes("batterij")) return DOMAIN_NARRATIVES.BATTERY_STORAGE;
  if (p.includes("heat") || p.includes("warmte")) return DOMAIN_NARRATIVES.GEOTHERMAL;
  return DOMAIN_NARRATIVES.DEFAULT;
}

// Large AI-augmented sentence banks with slot tokens:
// {org}, {city}, {dept}, {project}, {partner}, {partners}, {domain}, {count}, {scheme}
export const ARCHETYPE_REPORT_TEMPLATES: Record<OrgArchetype, Record<ReportTone, string[]>> = {
  kennis_anker: {
    bestuurlijk: [
      "{org} ({city}) fungeert als wetenschappelijk ankerpunt in de groep; met name de afdeling {dept} levert diepgaande systeemkennis rond {domain}.",
      "Als toonaangevende kennisinstelling borgt {org} via {dept} de inhoudelijke onderbouwing en onafhankelijke validatie binnen {domain}.",
      "De deelname van {org} ({dept}) verankert het gesprek stevig in bewezen onderzoeksprogramma's en ontsluit een breed partnernetwerk in de regio.",
      "Via {dept} brengt {org} ({city}) jarenlange onderzoekservaring naar {domain} aan tafel, waaronder bewezen consortiumwerk rond '{project}'.",
      "Met {org} aan tafel — specifiek vertegenwoordigd door {dept} — beschikt de bijeenkomst over direct wetenschappelijk gezag en een bewezen projecttrackrecord.",
    ],
    innovatie: [
      "{org} ({dept}) vormt de R&D-ruggengraat voor {domain}; hun betrokkenheid bij '{project}' biedt directe aanknopingspunten voor technologietransfer naar marktpartijen.",
      "Door specifiek {dept} van {org} uit te nodigen, wordt toegepast onderzoek rond '{project}' rechtstreeks gekoppeld aan commerciële opschalers aan tafel.",
      "Binnen {org} is {dept} de aangewezen wing om TRL 3–6 doorbraken in {domain} (zoals '{project}') te vertalen naar gezamenlijke vervolgpilots.",
      "Het onderzoekswerk van {org} ({dept}) in {domain} vormt een natuurlijke magneet voor zowel industriële partners als opkomende spin-outs.",
      "{org} brengt via {dept} niet alleen labfaciliteiten en methodieken rond {domain}, maar ook concrete ervaring uit '{project}'.",
    ],
    netwerk: [
      "{org} is een echte spin in het web voor {domain}: via {dept} hebben zij talloze projecten opgezet en vormen zij een logische gesprekspartner voor zowel gevestigde bedrijven als nieuwkomers.",
      "Met {dept} namens {org} aan tafel komt er meteen een schat aan praktijkervaring uit o.a. '{project}' binnen bereik van de andere gasten.",
      "{org} ({city}) verbindt via {dept} wetenschap en praktijk; ideaal om nieuwe ondernemers kennis te laten maken met lopend onderzoek rond {domain}.",
      "Wie over {domain} praat in Zuid-Holland, kan eigenlijk niet om {org} heen — en dan vooral het team van {dept} rond '{project}'.",
    ],
  },
  opkomende_scaleup: {
    bestuurlijk: [
      "{org} ({city}) is geselecteerd als snelgroeiende vernieuwer binnen {domain}; via {dept} ontwikkelt de organisatie veelbelovende toepassingen zoals '{project}'.",
      "Om bestuurlijk beleid aan te laten sluiten bij nieuwe marktrealiteit, brengt {org} ({dept}) het perspectief van een opkomende technologie-ontwikkelaar in.",
      "Als relatief compacte en wendbare speler in {city} vertegenwoordigt {org} een nieuwe generatie ondernemers die via '{project}' concreet bouwt aan {domain}.",
      "De toevoeging van {org} ({dept}) voorkomt dat de tafel uitsluitend door gevestigde belangen wordt gedomineerd en geeft opkomende innovatie een directe stem.",
      "{org} geldt in {domain} als opkomende groeispeler ({city}); koppeling aan gevestigde partijen rond '{project}' versnelt hun maatschappelijke en economische impact.",
    ],
    innovatie: [
      "{org} ({city}) is een uitgesproken opkomende scale-up in {domain} die recentelijk vaart maakt met '{project}'; aan tafel zorgt {dept} voor snelheid en productfocus.",
      "Juist omdat {org} nu volop projecten opstart rond {domain} (waaronder '{project}'), biedt de ontmoeting met grote koplopers directe kansen voor pilotvalidatie en launching customership.",
      "Via {dept} bouwt {org} aan een wendbare nieuwkomer-propositie binnen {domain}, waarbij het project '{project}' een ideaal gespreksthema vormt richting gevestigde partners.",
      "Als jong en ambitieus innovatiebedrijf in {city} vult {org} het R&D-aanbod van de grotere spelers perfect aan met gerichte toepassingsexpertise in '{project}'.",
      "De combinatie van grote onderzoeks- en marktpartijen met het opkomende team van {org} ({dept}) maakt technologische doorstroming direct concreet.",
    ],
    netwerk: [
      "{org} ({city}) is zo'n partij die flink in opkomst is en volop nieuwe projecten start in {domain} — hun team van {dept} hoort juist daarom naast de grote spelers te staan.",
      "Door {org} uit te nodigen — specifiek de trekkers achter '{project}' — geef je een veelbelovende groeispeler direct toegang tot het netwerk van de gevestigde orde.",
      "{org} brengt frisse energie en hands-on innovatie vanuit {city}; met {dept} aan tafel ontstaan vanzelf verrassende matches met grotere partijen.",
      "Als opkomend bedrijf rond {domain} heeft {org} met '{project}' al laten zien dat ze doorpakken; deze bijeenkomst is het perfecte podium voor hun volgende stap.",
    ],
  },
  systeem_leider: {
    bestuurlijk: [
      "{org} ({city}) brengt als gevestigde markt- en systeempartij de benodigde investeringskracht, uitvoeringsorganisatie en infrastructuurschaal voor {domain} aan tafel.",
      "Via {dept} draagt {org} bij aan de vertaling van strategische ambities rond {domain} naar grootschalige realisatie in Zuid-Holland.",
      "Als dominante ketenspeler in {city} vervult {org} een sleutelrol bij het opschalen van innovaties binnen {domain}, voortbouwend op dossiers als '{project}'.",
      "De aanwezigheid van {org} ({dept}) waarborgt dat vraagstukken rond leveringszekerheid, ketenintegratie en industriële haalbaarheid volwaardig worden meegewogen.",
    ],
    innovatie: [
      "{org} ({dept}) levert de industriële praktijkcontext en afnamekracht die nodig zijn om vernieuwingen in {domain} voorbij de pilotfase te brengen.",
      "Met lopende initiatieven zoals '{project}' fungeert {org} vanuit {dept} als cruciale schakel tussen techniekontwikkeling en grootschalige exploitatie.",
      "De deelname van {org} ({city}) stelt innovatieve partners in staat om hun oplossingen te toetsen aan reële operationele eisen binnen {domain}.",
      "Door {dept} van {org} aan te haken, wordt directe aansluiting gecreëerd op lopende investeringslijnen en industriële ketens rond {domain}.",
    ],
    netwerk: [
      "Met {org} ({dept}) zit er een zwaargewicht aan tafel dat weet hoe projecten op schaal van de grond komen in {domain}.",
      "{org} kent de praktijk van binnenuit; het team van {dept} kan voor zowel kennispartners als jongere bedrijven het verschil maken als partner of opdrachtgever.",
      "Als grote speler in {city} brengt {org} slagkracht en marktkennis rond '{project}' mee naar de bijeenkomst.",
    ],
  },
  publieke_regisseur: {
    bestuurlijk: [
      "{org} vervult als publieke regisseur via {dept} een onmisbare rol bij ruimtelijke inpassing, vergunningverlening en regionale programmatische sturing rond {domain}.",
      "De betrokkenheid van {org} ({dept}) zorgt voor directe koppeling tussen publieke beleidsdoelen, infrastructuurbesluiten en de praktijkvragen van marktpartijen.",
      "Door {org} expliciet via {dept} uit te nodigen, ontstaat kort-cyclische afstemming over publieke randvoorwaarden voor {domain} in Zuid-Holland.",
    ],
    innovatie: [
      "{org} ({dept}) brengt het cruciale regelgevings- en locatieperspectief in, zodat technische projecten rond {domain} niet vastlopen in vergunningen of ruimtelijke procedures.",
      "Als publieke partner helpt {org} via {dept} om proeftuinen en gebiedsgerichte innovaties rond {domain} bestuurlijk te faciliteren.",
      "De aanwezigheid van {org} ({city}) versnelt het oplossen van niet-technische barrières rond normering, locatiekeuze en publieke co-financiering.",
    ],
    netwerk: [
      "Zonder publieke rugdekking strandt menig goed idee; {org} ({dept}) zit aan tafel om juist die verbinding tussen beleid en uitvoering soepel te maken.",
      "{org} brengt via {dept} het overzicht over wat er in de regio speelt en waar overheid en ondernemers elkaar direct kunnen helpen.",
    ],
  },
  financier_verbinder: {
    bestuurlijk: [
      "{org} fungeert via {dept} als onafhankelijke bruggenbouwer en financieringskatalysator voor nieuwe samenwerkingsverbanden rond {domain}.",
      "Als intermediaire of financierende schakel helpt {org} ({city}) om losse initiatieven in {domain} te bundelen tot financierbare programma's.",
      "De deelname van {org} ({dept}) versterkt het ecosysteem met toegang tot kapitaal, programmamanagement en bovenregionale netwerken.",
    ],
    innovatie: [
      "{org} ({dept}) vormt de verbindende schakel tussen prille technologie en groeikapitaal, onmisbaar voor opkomende bedrijven en consortia in {domain}.",
      "Via {dept} brengt {org} overzicht over subsidieregelingen, investeerders en open innovatieplatforms binnen {domain}.",
      "{org} ({city}) fungeert als versneller aan tafel door kansrijke technologische combinaties direct te koppelen aan financieringsroutes en vervolgtrajecten.",
    ],
    netwerk: [
      "{org} is bij uitstek de partij die mensen en bedrijven aan elkaar verbindt; met {dept} aan tafel blijft het na de bijeenkomst niet bij praten alleen.",
      "Als katalysator en verbinder in {city} weet {org} precies hoe je nieuwe ideeën rond {domain} omzet in een vliegende start.",
    ],
  },
};

export const PROJECT_SYNERGY_SENTENCES: Record<ReportTone, string[]> = {
  bestuurlijk: [
    "Binnen deze tafel bestaat een aantoonbare samenwerkingsrelatie tussen {org} en {partner} op basis van {count} gedeelde project(en), waaronder '{project}'.",
    "{org} en {partner} bouwen aan deze tafel voort op een bewezen consortiumband rond '{project}', wat direct bestuurlijk vertrouwen en inhoudelijke diepgang geeft.",
    "De aanwezigheid van zowel {org} als {partner} verankert de discussie in lopende samenwerkingen uit het ecosysteem, in het bijzonder rond '{project}'.",
    "Tussen {org} en {partner} is reeds publiek-private of wetenschappelijke samenwerking geregistreerd ('{project}'), wat als vliegwiel dient voor de rest van de tafel.",
  ],
  innovatie: [
    "{org} en {partner} delen aantoonbare projectervaring (o.a. '{project}'), waardoor technische teams aan tafel direct op elkaars kennis kunnen voortbouwen.",
    "Op basis van de geregistreerde samenwerking rond '{project}' vormt het duo {org} × {partner} een sterke inhoudelijke kern waaraan nieuwere partners kunnen aanhaken.",
    "De gezamenlijke trackrecord van {org} en {partner} in '{project}' verlaagt de drempel voor nieuwe werkpakketten en snellere technologie-overdracht.",
    "Met zowel {org} als {partner} aan boord wordt het bewezen netwerk achter '{project}' direct ontsloten voor aanvullende ketenspelers aan dezelfde tafel.",
  ],
  netwerk: [
    "{org} en {partner} kennen de praktijk van samenwerken al vanuit '{project}' — een ideaal ankerpunt om andere tafelgenoten bij aan te haken.",
    "Leuk detail aan deze tafel: {org} en {partner} werkten al samen aan '{project}', waardoor het gesprek meteen concreet wordt en minder ervaren partners kunnen meeliften.",
    "Rondom '{project}' hebben {org} en {partner} elkaar al eerder gevonden; tijdens dit event brengen we precies daar nieuwe bedrijven mee in contact.",
  ],
};

export const CROSS_TABLE_BRIDGE_SENTENCES: Record<ReportTone, string[]> = {
  bestuurlijk: [
    "{org} vervult zonder directe 1-op-1 projectband aan deze tafel een strategische bruggenbouwersfunctie vanuit {pillar} en brengt een nieuwe ketenschakel in.",
    "Als bewuste nieuwe introductie doorbreekt {org} bestaande eilandjes binnen {domain} en voegt complementaire capaciteit vanuit {city} toe.",
    "Juist doordat {org} nog niet formeel aan alle overige tafelgenoten is gekoppeld, creëert deze ontmoeting netto nieuwe verbindingen in het Zuid-Hollandse netwerk.",
  ],
  innovatie: [
    "{org} voegt als nieuwe schakel rond {domain} een fris technisch of marktperspectief toe dat nog niet via bestaande projecten aan deze tafel vertegenwoordigd was.",
    "De opname van {org} overbrugt een structurele leemte in de waardeketen en koppelt hun expertise in {dept} aan partners waarmee nog geen directe band bestond.",
    "Door {org} naast gevestigde projectpartners te zetten, ontstaat de benodigde kruisbestuiving tussen bewezen consortia en nieuwe technologieën.",
  ],
  netwerk: [
    "{org} is bewust als 'frisse blik' aan deze tafel gezet: nog weinig overlap met de rest van de groep, maar inhoudelijk een schot in de roos voor {domain}.",
    "Voor {org} biedt deze tafel directe nieuwe kennismakingen met relevante koplopers rond {domain}.",
  ],
};

export const MAIL_TEMPLATES = {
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
      "Wat ons betreft mag {org} — specifiek het team van {dept} — daar absoluut niet bij ontbreken!",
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
};
