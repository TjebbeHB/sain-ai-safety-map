import type { ReportLocaleBundle } from "./types";

export const enReportLocale: ReportLocaleBundle = {
  lang: "en",
  dateLocale: "en-GB",
  listConjunction: "and",
  toneOptions: [
    {
      id: "bestuurlijk",
      label: "Executive & Policy",
      desc: "Formal, strategic, tailored for executive boards & policymakers",
    },
    {
      id: "innovatie",
      label: "Innovation & R&D",
      desc: "Substantive, value-chain, TRL- and project-focused",
    },
    {
      id: "netwerk",
      label: "Network & Informal",
      desc: "Approachable, engaging and lively meetup tone",
    },
  ],
  orgTypes: {
    corporate: "Corporate / Industry",
    startup: "Startup",
    scaleup: "Scale-up",
    research: "Knowledge & Research Institution",
    government: "Government & Public Sector",
    ngo: "Foundation & Industry Association",
    cooperative: "Cooperative / Innovation Hub",
  },
  phases: {
    early: "Early Stage / Startup",
    growth: "Growth Stage / Scale-up",
    mature: "Mature / Established",
    public: "Public / Academic",
  },
  archetypeLabels: {
    kennis_anker: "Knowledge Anchor",
    systeem_leider: "System Leader",
    opkomende_scaleup: "Emerging Scale-up",
    publieke_regisseur: "Public Orchestrator",
    financier_verbinder: "Financier & Connector",
  },
  transitionLabels: {
    enabling: "Enabling",
    transition: "Transition",
    hybrid: "Hybrid",
    fossil: "Fossil",
    cleanCurrent: "Clean Energy",
    fossilToClean: "Fossil → Clean",
    hybridTransition: "Hybrid / Transition",
    fossilOther: "Fossil / Other",
    registered: "Registered",
  },
  ui: {
    reportLanguageLabel: "Report language",
    strategicCompanyDossier: "Strategic Organisation Dossier",
    strategicEventReport: "Strategic Curation & Convening Report",
    subtitleCompanyModal: "Organisation profile, FTE, talent flows, network evidence and follow-up actions (1–4 A4)",
    subtitleEventModal: "Comprehensive event-planner guide with consortium evidence, talent bridges and invitations (2–4 A4)",
    tabReport: "Strategic Report",
    tabInvitations: "Invitation Emails",
    tabMailCompany: "Outreach Email",
    writingStyleLabel: "Writing style",
    previewLabel: "A4 Report Preview",
    printPdf: "Print / PDF",
    copyMarkdown: "Copy Markdown",
    copied: "Copied!",
    copyEmail: "Copy email",
    copyPromptOrText: "Copy text",
    openInMailApp: "Open in Mail app",
    downloadCsv: "Download CSV",
    close: "Close",
    dateLabel: "Date",
    timeLabel: "Start time",
    locationLabel: "Location",
    organizerLabel: "Sender / Organiser",
    kpiFteAndTalent: "FTE & Scale",
    kpiTotalFtePrefix: "total FTE",
    kpiEnergyFtePrefix: "energy FTE",
    kpiRegisteredProfessionals: "professionals in network registry",
    kpiNetworkConnections: "Network Connections",
    kpiPartnerOrgsSub: "direct partners",
    kpiProjectsAndSubsidies: "Projects & Subsidies",
    kpiSubsidyPrefix: "subsidy",
    kpiUniqueProjectsSub: "unique projects / consortia",
    kpiEcosystemArchetype: "Ecosystem Archetype",
    talentMobilityHeading: "Talent Mobility: Where Professionals Came From and Moved To",
    movedFromLabel: "Inflow from (Moved From)",
    movedToLabel: "Outflow to (Moved To)",
    netFlowLabel: "Net talent balance",
    netInflowPrefix: "Net inflow",
    netOutflowPrefix: "Net outflow",
    netBalancedLabel: "Balanced exchange",
    noInflowData: "No previous employers recorded in the current extract.",
    noOutflowData: "No outflow destinations recorded in the current extract.",
    educationHeading: "Workforce Knowledge & Educational Background",
    educationAlumniLabel: "professionals with linked education",
    subsidyHeading: "Subsidy Track Record & Innovation Projects",
    subsidyTotalLabel: "Registered total amount",
    subsidyCoordLabel: "coordinator role",
    subsidySchemesLabel: "Active schemes",
    subsidyTopProjectsLabel: "Key subsidised projects",
    talentBridgesHeading: "Talent Bridges within South Holland",
    websiteLinkLabel: "Visit organisation website",
    factsHeading: "Organisation Characteristics & Registration",
    wingsHeading: "Recommended Departments & Teams (Wings)",
    recommendedContactHeading: "Recommended point of contact",
    agendaHeading: "Discussion Topics",
    opportunitiesHeading: "High-Potential New Value-Chain Partners",
    appendixBannerTitle: "Appendix & Postscript",
    appendixPartnersTitle: "Appendix A — Registered Collaboration Partners",
    appendixPeopleTitle: "Appendix B — Verified Professionals & Outreach Email",
    appendixMailTitle: "Draft invitation / introductory note",
    noPartnersFallback: "No direct South Holland consortium links recorded within this filter scope.",
    noPeopleFallback: "No individual professionals are publicly linked to this organisation in this extract.",
    eventKpiOrgs: "Selected Organisations",
    eventKpiSubTables: "sub-table(s)",
    eventKpiAnchorsLeaders: "Knowledge Anchors & System Leaders",
    eventKpiScaleups: "Emerging Scale-ups",
    eventKpiConnections: "Verifiable Connections",
    eventKpiConsortiaAndBridges: "project ties & talent bridges",
    consortiumProjectsTitle: "Verifiable Consortium Projects at the Table",
    talentBridgesTitle: "Shared Talent Flows at the Table",
    sharedMovesUnit: "career moves",
    recommendedDeptLabel: "Recommended Department / Wing",
    referenceProjectLabel: "Reference Project",
    whoToInviteLabel: "Who to invite",
    followUpAdviceLabel: "Follow-up advice",
    subjectLabel: "Subject",
    selectOrgForMail: "Select organisation for personalised invitation",
    meetingDetailsHeading: "Practical convening details",
    printHeroKickerCompany: "Province of South Holland • Strategic Organisation Dossier",
    printHeroKickerEvent: "Province of South Holland • Energy Innovation Ecosystem Event Planner",
    printFooterCompany: "Province of South Holland — EIE Organisation Dossier & Talent Mobility",
    printFooterEvent: "Province of South Holland — EIE Convenings & Network Analysis",
    generatedOn: "Generated on",
    stylePrefix: "Style",
    formatPrefix: "Format",
    csvHeaders: [
      "Sub-table",
      "Organisation",
      "Recommended Department / Wing",
      "Reference Project",
      "Archetype / Role",
      "Website",
      "Invitation Subject",
      "Invitation Email",
    ],
  },
  factLabels: {
    city: "Location / City",
    regionName: "South Holland",
    pillar: "Innovation Pillar",
    typeAndGroup: "Organisation Type & Group",
    phase: "Development Stage",
    founded: "Founded",
    sizeBand: "Size Band",
    totalEmployees: "Total organisation headcount",
    fteEnergy: "Energy-innovation FTE",
    address: "Address (South Holland)",
    kvk: "KvK (Chamber of Commerce) number",
    mainSbi: "Primary SBI code",
    transitionRole: "Transition Role",
    subsidySchemes: "Subsidy Schemes",
    subsidyTotal: "Registered Subsidies",
    website: "Website",
  },
  eventFormats: {
    netwerkborrel: {
      id: "netwerkborrel",
      label: "Networking Reception & Ecosystem Meetup",
      shortLabel: "Networking Reception",
      icon: "cup",
      defaultDurationMinutes: 120,
      purposeVariants: {
        bestuurlijk: [
          "an accessible yet strategically curated networking reception where established key players and emerging innovators meet with clear intent",
          "a high-calibre ecosystem gathering in which informal introductions are paired with concrete points of substantive alignment in South Holland",
          "a purposeful networking reception bridging the gap between established knowledge and market institutions and fast-growing innovators",
          "a carefully balanced gathering where decision-makers and pioneers from the same technological value chain explore new alliances",
          "a strategic ecosystem reception uniting a proven consortium core with promising growth companies around a clear regional theme",
        ],
        innovatie: [
          "a targeted innovation meetup where R&D departments, project teams and emerging scale-ups explore new technical and commercial combinations",
          "a dynamic meetup connecting proven consortium partners with young technology providers to spark new pilot opportunities",
          "an energetic ecosystem reception anchored in shared project dossiers, designed for direct cross-pollination between lab, grid and market",
          "an accessible R&D gathering in which project teams test each other's technology needs alongside active funding frameworks",
          "a substance-driven networking setting where multidisciplinary teams find one another effortlessly through shared partners and talent ties",
        ],
        netwerk: [
          "an inspiring networking reception where the right departments and project teams get to know one another in a relaxed setting",
          "a thoughtfully curated reception bringing familiar project peers together with fresh newcomers across South Holland's energy landscape",
          "an open, connective gathering where a single good conversation at a high table can grow into the next innovation project",
          "an informal yet well-targeted ecosystem meetup where every conversation builds on recognisable regional themes and projects",
          "a lively introductory reception in which established frontrunners and emerging pioneers connect without barriers",
        ],
      },
      formatDynamics: [
        "Organising the room into well-structured discussion tables prevents guests from staying inside their usual circles and encourages natural encounters between major knowledge institutions and emerging scale-ups.",
        "By inviting one or two specific departments or project teams per organisation, substantive depth emerges immediately without the stiffness of a formal board meeting.",
        "Each sub-table serves during the reception as a natural starting point for introductions around a recognisable shared project theme.",
        "Combining formal consortium ties with informal talent bridges ensures participants immediately have concrete talking points for an opening conversation.",
        "Curating invitations by complementary value chains rather than at random means every table combination yields immediate potential follow-up meetings.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "an exclusive networking reception for key organisations in South Holland's energy innovation ecosystem",
          "a curated executive and policy networking gathering",
          "a strategic ecosystem encounter for frontrunners in South Holland",
        ],
        innovatie: [
          "a targeted innovation meetup bringing together project leads, R&D teams and emerging frontrunners",
          "an informal ecosystem meetup centred on new collaboration opportunities",
          "an R&D and value-chain reception aimed at forging new pilot connections",
        ],
        netwerk: [
          "a small-scale, inspiring networking reception",
          "an informal introductory gathering with selected regional partners",
          "an energetic ecosystem meetup with peers from across the region",
        ],
      },
    },
    rondetafel: {
      id: "rondetafel",
      label: "Strategic Roundtable & Working Session",
      shortLabel: "Roundtable",
      icon: "target",
      defaultDurationMinutes: 120,
      purposeVariants: {
        bestuurlijk: [
          "a closed strategic roundtable focused on removing systemic bottlenecks and forging implementation alliances",
          "a high-level working session in which government, knowledge institutions, grid operators and industry align on a shared course of action",
          "an executive-strategic table linking policy frameworks directly to concrete operational projects",
          "a focused steering roundtable where regional leaders address barriers around grid capacity, permitting and financing",
          "a structured dialogue session to align public orchestration with private investment appetite around a single table",
        ],
        innovatie: [
          "a substantive roundtable where technical leads and market actors translate bottlenecks into scalable project agreements",
          "a focused working session leveraging shared R&D experience to accelerate new innovations towards TRL 7–9",
          "a problem-solving expert table linking scientific breakthroughs to concrete deployment with market partners",
          "a technical architecture table in which researchers, system integrators and scale-ups agree on joint testbeds",
          "a system-integration working session translating value-chain bottlenecks directly into shared innovation agendas",
        ],
        netwerk: [
          "an interactive roundtable session where every participant joins from a distinct role along the value chain",
          "a practical working session with short lines between policymakers, knowledge partners and entrepreneurs",
          "a compact dialogue table aimed at building immediate working relationships that translate into swift follow-up",
          "a candid yet open table session where established players and emerging challengers exchange practical lessons",
          "a results-oriented convening table creating direct links between idea, pilot and implementation",
        ],
      },
      formatDynamics: [
        "Grouping participants into dedicated sub-tables ensures every table spans the full value chain: knowledge development, deployment, public enabling conditions and scaling capacity.",
        "Pairing established consortium partners with emerging challengers prevents tunnel vision and surfaces bottlenecks faced by both corporates and SMEs.",
        "Each organisation contributes targeted domain representation from the named team, ensuring both mandate and deep technical expertise are at the table.",
        "Having public orchestrators and industrial implementers in the same room shortens the lead time from agreement to concrete pilot.",
        "Sub-tables combine existing bonds of trust (projects and career moves) with deliberate new value-chain introductions.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "a closed strategic roundtable session",
          "an executive and policy working session",
          "a regional strategy roundtable on systemic bottlenecks",
        ],
        innovatie: [
          "an in-depth innovation roundtable",
          "a targeted expert working session",
          "a technical working session on system scale-up",
        ],
        netwerk: [
          "an interactive roundtable gathering",
          "a practical value-chain session",
          "a compact dialogue table with regional partners",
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
          "a targeted consortium meeting to connect proven Horizon Europe, RVO MIT and SDE++ partners with new coalition allies",
          "a strategic coalition-building session geared towards joint subsidy and investment programmes in South Holland",
          "a pre-consortium convening in which leading knowledge institutions and industrial implementers explore new programme lines",
          "an alliance-building session integrating strong subsidy partners with emerging regional SME innovators in follow-on programmes",
          "a coalition-forming working session expanding existing research consortia towards commercial scale-up",
        ],
        innovatie: [
          "a technical consortium kick-off where existing collaborative projects serve as a springboard for follow-on research and pilots",
          "an R&D matchmaking session where specific research departments and innovative SMEs scope work packages around upcoming calls",
          "a project-driven coalition session pairing strong IP holders and fieldlabs with commercial launching customers",
          "a focused preparation session for upcoming national and European funding calls (MIT, TKI, Horizon Europe)",
          "a consortium design session covering complementary TRL steps across the entire value chain",
        ],
        netwerk: [
          "a practical consortium meetup to bring the right new partners alongside active project lines",
          "an energetic project matchmaking session where established project teams meet complementary regional specialists",
          "a purposeful kick-off to move faster from loose ideas to a backed collaborative grant proposal",
          "a fast-paced partner carousel centred on shared innovation dossiers and European funding themes",
          "a hands-on project gathering where existing and prospective partners concretely explore work packages",
        ],
      },
      formatDynamics: [
        "The lineup explicitly builds on proven collaborations from the CORDIS and RVO MIT registries, ensuring trust and shared project experience are already at the table.",
        "Emerging startups and scale-ups are deliberately paired with heavyweight R&D anchors so new technologies can be validated rapidly in a consortium setting.",
        "Pinpointing the exact project team and wing per organisation enables participants to align immediately at work-package level.",
        "Alongside formal project links, organisations that already share talent flows are included, significantly accelerating mutual understanding in a new consortium.",
        "Every table combines research depth with deployment capability, ideal for direct call preparation.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "a strategic consortium exploration",
          "a coalition meeting for new joint innovation programmes",
          "a pre-consortium convening with key partners",
        ],
        innovatie: [
          "a consortium kick-off & R&D matchmaking session",
          "a project-focused consortium meeting",
          "a technical R&D coalition session",
        ],
        netwerk: [
          "a project matchmaking session for new consortium opportunities",
          "a practical partner meetup around new innovation projects",
          "a targeted partner gathering for joint funding calls",
        ],
      },
    },
    velddag: {
      id: "velddag",
      label: "Innovation Showcase & Site Visit",
      shortLabel: "Site Visit",
      icon: "compass",
      defaultDurationMinutes: 180,
      purposeVariants: {
        bestuurlijk: [
          "an executive site visit and innovation showcase where South Holland frontrunners share tangible project results with policymakers and investors",
          "a practice-oriented site visit bridging active living labs and executive scale-up decisions",
          "an exclusive innovation showcase where frontrunners and emerging entrepreneurs demonstrate what is being delivered in the region",
          "a strategic field encounter in which physical demonstration projects act as a catalyst for new regional agreements",
          "an on-site visit giving policymakers and financiers direct exposure to real-world implementations",
        ],
        innovatie: [
          "a technology- and practice-oriented field day centred on demonstration projects, test rigs and new prototypes",
          "an innovation showcase where R&D wings and scale-ups gather direct value-chain feedback on live pilots",
          "an in-depth field encounter built around operational installations, fieldlabs and new system integrations",
          "a hands-on demonstration where test facilities and market-ready solutions are assessed on site with value-chain partners",
          "a technical expedition across concrete South Holland living labs and industrial pilots",
        ],
        netwerk: [
          "an inspiring site visit with ample room for substantive conversations on the operational floor",
          "an approachable showcase afternoon where project teams present their work and meet new partners",
          "a connective innovation day that brings the story behind the figures and projects to life",
          "an energetic see-and-connect afternoon at a flagship innovation site in South Holland",
          "an open field encounter where builders, researchers and partners exchange ideas directly",
        ],
      },
      formatDynamics: [
        "Combining well-known fieldlab and knowledge partners with young scale-ups gives visitors both proven scale and emerging talent.",
        "Sub-groups are structured so visiting parties engage in small-group conversations directly with project leads.",
        "Selecting specific departments ensures that substantive project drivers—rather than general spokespersons—lead the dialogue.",
        "During a site visit, shared walkthroughs accelerate mutual trust among parties who have not yet formally collaborated.",
        "Each sub-group pairs demonstration hosts with prospective off-takers, researchers and financiers.",
      ],
      mailFormatPhrase: {
        bestuurlijk: [
          "an exclusive innovation showcase and executive site visit",
          "a field gathering centred on South Holland flagship projects",
          "a strategic on-site visit",
        ],
        innovatie: [
          "an on-site technology & innovation showcase",
          "a practice-oriented site visit and value-chain meetup",
          "an in-depth field day across demonstration projects",
        ],
        netwerk: [
          "an inspiring site visit and networking moment",
          "a joint innovation showcase",
          "a behind-the-scenes visit with regional frontrunners",
        ],
      },
    },
  },
  domains: {
    SOLAR_PV: {
      themeHeadline: "Solar Power, PV Innovation & System Integration",
      regionalContext: {
        bestuurlijk: [
          "In South Holland, the solar energy challenge is shifting from pure volume deployment towards high-quality spatial integration, grid-friendly connection and technological innovation (such as BIPV, floating PV and high-efficiency cells).",
          "The province combines a strong research tradition in photovoltaic technology with pioneers in floating solar, agrivoltaics and smart DC solutions.",
          "For utility-scale solar, the strongest acceleration opportunities lie at the intersection of port areas, greenhouse horticulture and direct grid coupling.",
        ],
        innovatie: [
          "The next growth phase of solar PV requires tight alignment between materials innovation (perovskite, lightweight modules, bifaciality), electricity-grid integration and scalable regional manufacturing.",
          "Linking research groups in optoelectronic materials and power electronics with young PV developers creates immediate opportunities for higher-efficiency generation and grid-relieving concepts.",
          "Integrating local storage, inverter intelligence and tandem-cell technology opens new export markets for South Holland manufacturing companies.",
        ],
        netwerk: [
          "A great deal is happening around solar PV in South Holland: from world-leading cell research to agile companies combining solar PV with greenhouse horticulture, shipping or offshore locations.",
          "Bringing the right PV departments and fast-growing solar companies to the same table sparks immediate connections between inventors, installers and grid stakeholders.",
          "This table gathers the teams making solar PV smarter, lighter and easier to integrate across urban and maritime applications.",
        ],
      },
      agendaTopics: [
        "Grid-friendly integration of large-scale rooftop PV, floating solar and DC microgrids",
        "Translating new materials and module research (such as tandem and lightweight PV) to Dutch manufacturers",
        "Dual-use opportunities: solar power in greenhouse horticulture, ports, business parks and maritime applications",
        "Coupling local PV generation with battery buffers and smart power electronics",
      ],
    },
    GRID_CONGESTION: {
      themeHeadline: "Grid Congestion, Cable Infrastructure & System Flexibility",
      regionalContext: {
        bestuurlijk: [
          "Grid congestion is currently one of the most urgent bottlenecks for both decarbonisation and economic growth across South Holland's business parks and greenhouse horticulture.",
          "Accelerating grid reinforcement requires simultaneous coordination among grid operators, public authorities, large energy users and providers of smart flexibility solutions.",
          "Regional orchestration of energy hubs and collective transport contracts is vital to keep South Holland's decarbonisation projects moving.",
        ],
        innovatie: [
          "Alongside physical grid expansion, energy hubs, DC microgrids, smart substations and automated congestion management unlock immediate headroom on the existing electricity grid.",
          "Combining grid modelling, power electronics and live pilots within energy collectives is key to faster connection capacity.",
          "Smart grid topology, real-time forecasting models and behind-the-meter battery control significantly increase utilisation of existing copper infrastructure.",
        ],
        netwerk: [
          "Everyone feels the impact of a congested power grid—which is precisely why it is crucial to seat grid operators, technical researchers and agile smart-control providers at the same table.",
          "Connecting parties facing concrete congestion projects directly with emerging software and storage firms helps put available grid capacity to smarter use.",
          "At this table, we link grid operators and tech pioneers directly with the businesses that need additional connection headroom today.",
        ],
      },
      agendaTopics: [
        "Practical design of local energy hubs and group transport contracts on business parks",
        "Faster deployment of battery storage, DC grids and flexibility services to shave peak loads",
        "Aligning grid investment plans with spatial and economic area development",
        "Standardising congestion-management interfaces between large consumers and grid operators",
      ],
    },
    SMART_GRIDS: {
      themeHeadline: "Smart Grids, Energy Hubs & Flexibility",
      regionalContext: {
        bestuurlijk: [
          "Smart energy systems make it possible to balance locally generated renewable electricity directly with mobility, heat demand and industrial processes.",
          "With its dense urban and industrial clusters, South Holland offers an ideal testbed for integrated smart grids.",
        ],
        innovatie: [
          "The breakthrough in smart grids lies in interoperable energy management systems (EMS), V2X charging solutions and digital twins enabling real-time control.",
          "Connecting academic system modelling with practice-oriented software and hardware scale-ups accelerates the shift from isolated pilots to robust market standards.",
        ],
        netwerk: [
          "Smart grids only truly work when generation, storage and demand talk to one another—which starts with a good conversation among the people behind these technologies.",
          "Right at the intersection of energy software, charging infrastructure and local energy cooperatives lie opportunities ready to be captured now.",
        ],
      },
      agendaTopics: [
        "Interoperability and data standards for local energy management and congestion services",
        "Linking V2X charging infrastructure, local PV generation and battery buffers",
        "Revenue models and risk-sharing for collective flexibility",
      ],
    },
    H2_ELECTROLYSIS: {
      themeHeadline: "Hydrogen Value Chain, Electrolysis & Industrial Deployment",
      regionalContext: {
        bestuurlijk: [
          "The hydrogen economy in South Holland—anchored by the Port of Rotterdam cluster as a European hub and Delft as its knowledge base—requires tight orchestration across infrastructure, imports, electrolysis and safety.",
          "For a successful hydrogen value chain, knowledge development, industrial off-take and supportive policy must advance in lockstep.",
        ],
        innovatie: [
          "From flexible, dynamic electrolysis technology to membrane innovation and safe hydrogen transport: the region hosts the full innovation chain from lab to port.",
          "Connecting experienced industrial players with specialised component builders and hydrogen startups builds a resilient local supply chain.",
        ],
        netwerk: [
          "In the hydrogen sector, the biggest opportunities sit at the crossroads of port logistics, electrochemical research and agile technology developers.",
          "At this table, we connect electrolysis pioneers directly with the region's infrastructure, port and research leaders.",
        ],
      },
      agendaTopics: [
        "Scaling up flexible electrolysis systems and local component manufacturing",
        "Connecting hydrogen production to port infrastructure, transport networks and end-users",
        "Safety standards, permitting and value-chain financing for hydrogen projects",
      ],
    },
    OFFSHORE_WIND: {
      themeHeadline: "Offshore Wind, Maritime Engineering & System Integration",
      regionalContext: {
        bestuurlijk: [
          "South Holland serves as the maritime and engineering centre for offshore wind deployment in the North Sea, where ecological integration, grid connection and port space are central priorities.",
          "Scaling up in the North Sea demands close alignment between maritime contractors, port authorities, knowledge institutions and public bodies.",
        ],
        innovatie: [
          "Innovations in larger rotor designs, floating wind concepts, offshore maintenance robotics and offshore system integration require intensive collaboration between maritime frontrunners, research institutes and suppliers.",
          "Coupling offshore electricity generation with offshore and onshore hydrogen production offers major opportunities for South Holland's manufacturing industry.",
        ],
        netwerk: [
          "From quayside to onshore high-voltage substation: South Holland offshore experts and young tech firms can reinforce one another tremendously around offshore wind.",
          "This gathering brings maritime heavyweights together with agile sensor-technology and robotics players.",
        ],
      },
      agendaTopics: [
        "Integrating large-scale offshore wind with industrial electrification and onshore hydrogen",
        "Maritime installation, inspection and maintenance innovations for next-generation wind farms",
        "Multi-use marine spatial planning and ecological monitoring",
      ],
    },
    BATTERY_STORAGE: {
      themeHeadline: "Energy Storage, Battery Systems & Flexibility",
      regionalContext: {
        bestuurlijk: [
          "Utility-scale and decentralised energy storage are indispensable to absorb peaks in renewable generation, ease grid congestion and safeguard security of supply.",
          "Clear spatial frameworks and fire-safety standards are essential to accelerate permitted storage capacity in South Holland.",
        ],
        innovatie: [
          "The storage sector is evolving rapidly towards safer cell chemistries, modular BESS systems, second-life batteries and smart dispatch across energy and imbalance markets.",
          "Collaboration between electrochemical research, thermal management and energy-trading platforms speeds the path to scalable European storage systems.",
        ],
        netwerk: [
          "Storage connects generators, grid operators and large consumers; at this table we bring chemical research, project development and market deployment together.",
        ],
      },
      agendaTopics: [
        "Spatial integration, fire safety and permitting for battery storage systems",
        "Co-locating battery storage with solar PV, charging hubs and business parks",
        "European battery value chain: next-generation cell materials, circular design and recycling",
      ],
    },
    GEOTHERMAL: {
      themeHeadline: "Geothermal Energy, Heat Networks & Built Environment",
      regionalContext: {
        bestuurlijk: [
          "South Holland is a frontrunner in deep geothermal energy and collective heat networks serving both greenhouse horticulture and urban districts.",
          "Public-private risk sharing and predictable permitting policy determine the pace of new geothermal projects.",
        ],
        innovatie: [
          "Smart subsurface modelling, higher-efficiency heat pumps, high-temperature thermal storage and integration into open heat networks reduce both cost and risk in gas-free heating.",
        ],
        netwerk: [
          "A successful heat transition relies on collaboration among subsurface specialists, heat utilities, municipalities and innovative installers.",
        ],
      },
      agendaTopics: [
        "Risk management and financing when scaling geothermal energy and open heat networks",
        "Linking industrial waste heat, aquathermal energy and greenhouse horticulture clusters",
        "Technical standardisation of heat transfer and building-level connections",
      ],
    },
    DISTRICT_HEATING: {
      themeHeadline: "Heat Networks, District Heating & Heat Sources",
      regionalContext: {
        bestuurlijk: [
          "Rolling out reliable and affordable heat networks across South Holland municipalities demands close cooperation between public orchestrators, network operators and heat-source owners.",
        ],
        innovatie: [
          "Modular heat-pump technology, digital network control and smart integration of waste and geothermal heat boost the efficiency of collective heating systems.",
        ],
        netwerk: [
          "District heating brings very different worlds together: from subsurface and source experts to municipalities and agile installation scale-ups.",
        ],
      },
      agendaTopics: [
        "Source diversification and security of supply within regional heat networks",
        "Affordability, public-private governance and accelerating district heat transition plans",
        "Innovative heating technology for existing housing stock and heritage districts",
      ],
    },
    DEFAULT: {
      themeHeadline: "Regional Energy Innovation & Ecosystem Strengthening",
      regionalContext: {
        bestuurlijk: [
          "South Holland's energy transition calls for strong cross-sector links between science, industry, government, financiers and innovative entrepreneurs.",
          "Convening parties purposefully around shared projects both deepens existing alliances and creates room for new frontrunners.",
          "A resilient regional ecosystem pairs established infrastructure players with the dynamism of fast-growing innovators.",
        ],
        innovatie: [
          "The most promising breakthroughs emerge right at the interfaces between sectors—when proven R&D capacity and market reach are coupled with agile startups and scale-ups.",
          "This lineup builds on verifiable project experience from European and national innovation programmes as a foundation for new initiatives.",
          "Combining technological expertise, talent mobility and concrete pilot sites sharply shortens the journey from lab to deployment.",
        ],
        netwerk: [
          "A strong innovation ecosystem revolves around people and teams finding one another at the right moment—which is why this selection brings complementary departments and projects together.",
          "Well-structured tables with clear substantive overlap spark energetic conversations that lead straight to follow-up afterwards.",
        ],
      },
      agendaTopics: [
        "Linking ongoing applied research to concrete demonstration and scale-up projects",
        "Strengthening the regional supply chain and raising the visibility of emerging scale-ups",
        "Removing bottlenecks around regulation, infrastructure and early-stage financing",
        "Making better use of talent exchange between knowledge institutions, corporates and growth companies",
      ],
    },
  },
  archetypeTemplates: {
    kennis_anker: {
      bestuurlijk: [
        "{org} ({city}) serves as a scientific anchor; in particular, the {dept} department contributes deep systems expertise in {domain}.",
        "As a leading knowledge institution, {org} safeguards substantive rigour and independent validation within {domain} through {dept}.",
        "The participation of {org} ({dept}) firmly grounds the discussion in proven research programmes and unlocks a broad regional partner network.",
        "Through {dept}, {org} ({city}) brings years of research experience to {domain}, backed by registered consortium work on '{project}'.",
        "Having {org}—specifically represented by {dept}—at the table brings immediate scientific authority and a proven European and national project track record.",
        "Within South Holland's knowledge landscape, {org} ({dept}) holds a pivotal position by translating fundamental insights in {domain} for policy and market use.",
      ],
      innovatie: [
        "{org} ({dept}) forms the R&D backbone for {domain}; their involvement in '{project}' offers direct entry points for technology transfer to market actors.",
        "Engaging {dept} at {org} specifically links applied research around '{project}' directly to commercial scale-up partners.",
        "Within {org}, {dept} is the ideal wing to translate TRL 3–6 breakthroughs in {domain} (such as '{project}') into joint follow-on pilots.",
        "The research work of {org} ({dept}) in {domain} acts as a natural magnet for both industrial partners and emerging spin-outs.",
        "Through {dept}, {org} contributes not only laboratory facilities and methodologies in {domain}, but also hands-on implementation experience from '{project}'.",
        "From {dept}, {org} unlocks high-grade testing infrastructure and research capacity essential for reliably scaling innovations in {domain}.",
      ],
      netwerk: [
        "{org} is a true hub in {domain}: through {dept} they have launched countless projects and serve as a natural conversation partner for incumbents and newcomers alike.",
        "With {dept} representing {org}, a wealth of hands-on experience from projects like '{project}' is immediately within reach of the other ecosystem partners.",
        "{org} ({city}) bridges science and practice via {dept}; ideal for introducing new entrepreneurs to ongoing research in {domain}.",
        "Anyone discussing {domain} in South Holland can scarcely overlook {org}—especially the {dept} team behind '{project}'.",
        "One of the great strengths of {org} ({dept}) is their connective role: they know both the major market players and the newest research initiatives in {city}.",
        "With {dept} on board, you bring in precisely the researchers and project leads at {org} who are used to helping new partners get up to speed quickly.",
      ],
    },
    opkomende_scaleup: {
      bestuurlijk: [
        "{org} ({city}) is positioning itself as a fast-growing innovator in {domain}; through {dept}, the organisation is developing promising applications such as '{project}'.",
        "To keep policy aligned with emerging market realities, {org} ({dept}) brings the perspective of an up-and-coming technology developer.",
        "As a compact, agile actor in {city}, {org} represents a new generation of entrepreneurs tangibly advancing {domain} through '{project}'.",
        "Involving {org} ({dept}) ensures established perspectives are directly enriched by the pace and innovative drive of emerging players.",
        "{org} is recognised as an emerging growth player in {domain} ({city}); pairing them with incumbents around '{project}' accelerates their societal and economic impact.",
        "Within the provincial innovation ecosystem, {org} ({dept}) embodies the indispensable scale-up momentum between early innovation and commercial deployment.",
      ],
      innovatie: [
        "{org} ({city}) is a standout emerging scale-up in {domain} currently building momentum with '{project}'; the {dept} team brings speed and sharp product focus.",
        "Precisely because {org} is actively launching projects in {domain} (including '{project}'), meeting major frontrunners offers immediate scope for pilot validation and launching customership.",
        "Via {dept}, {org} is building an agile challenger proposition in {domain}, with '{project}' serving as an ideal conversation starter towards established partners.",
        "As a young, ambitious innovation firm in {city}, {org} complements the R&D portfolio of larger players with targeted application expertise in '{project}'.",
        "Combining major research and market institutions with the emerging team at {org} ({dept}) makes technology pull-through tangible right away.",
        "{org} rapidly translates recent R&D insights in {domain} into deployable products through {dept}, making them an agile pilot partner for larger value-chain players.",
      ],
      netwerk: [
        "{org} ({city}) is one of those fast-rising players launching new projects across {domain}—which is exactly why their {dept} team belongs alongside the big names.",
        "Inviting {org}—specifically the people driving '{project}'—gives a promising growth company direct access to the established ecosystem network.",
        "{org} brings fresh energy and hands-on innovation from {city}; with {dept} at the table, unexpected matches with larger partners happen naturally.",
        "As an emerging company in {domain}, {org} has already shown with '{project}' that they deliver; this is the ideal moment for their next network step.",
        "With a young company like {org}, connecting through {dept} puts you straight in touch with the builders and decision-makers in {domain}.",
        "From {city}, {org} shows how quickly new entrants can make an impact in {domain} once they meet the right ecosystem partners.",
      ],
    },
    systeem_leider: {
      bestuurlijk: [
        "{org} ({city}) brings the investment capacity, delivery organisation and infrastructure scale required as an established market and system player in {domain}.",
        "Through {dept}, {org} helps translate strategic ambitions in {domain} into large-scale delivery across South Holland.",
        "As a leading value-chain actor in {city}, {org} plays a central role in scaling innovations in {domain}, building on dossiers such as '{project}'.",
        "The presence of {org} ({dept}) ensures considerations of security of supply, value-chain integration and industrial feasibility are fully weighed.",
        "{org} is one of the structural pillars of South Holland's energy infrastructure and can help establish new market standards from {dept}.",
        "As a system player with substantial operational reach, {org} ({city}) forms an indispensable anchor for long-term transition investments in {domain}.",
      ],
      innovatie: [
        "{org} ({dept}) provides the industrial operating context and off-take power needed to move innovations in {domain} beyond the pilot stage.",
        "With active initiatives like '{project}', {org} acts via {dept} as a crucial link between technology development and full-scale operation.",
        "The participation of {org} ({city}) enables innovation partners to test their solutions against real operational requirements in {domain}.",
        "Bringing {dept} from {org} into the conversation creates direct alignment with ongoing investment pipelines and industrial value chains in {domain}.",
        "Through {dept}, {org} contributes concrete real-world system challenges that offer startups and researchers immediate triggers for joint R&D.",
        "{org} pairs scalable infrastructure with active innovation programmes such as '{project}', making them an attractive launching customer.",
      ],
      netwerk: [
        "With {org} ({dept}), there is a heavyweight at the table who knows how to get large-scale projects off the ground in {domain}.",
        "{org} knows operational reality inside out; the {dept} team can make the difference as a partner or client for knowledge institutions and younger firms alike.",
        "As a major player in {city}, {org} brings execution clout and market insight around '{project}' into the room.",
        "{org}'s network reaches deep into the {domain} value chain; a conversation with {dept} opens doors to serious real-world deployment.",
        "Despite its scale, {org} connects surprisingly well with new collaborations in South Holland through teams such as {dept}.",
        "As an experienced value-chain actor, {org} ({city}) brings immediate weight and realism to any discussion on {domain}.",
      ],
    },
    publieke_regisseur: {
      bestuurlijk: [
        "As a public orchestrator, {org} plays an indispensable role through {dept} in spatial integration, permitting and regional programme steering for {domain}.",
        "Involving {org} ({dept}) ensures a direct link between public policy objectives, infrastructure decisions and the practical questions of market actors.",
        "Explicitly engaging {org} via {dept} enables short-cycle alignment on public enabling conditions for {domain} in South Holland.",
        "As a public actor in {city}, {org} connects long-term climate and economic goals to concrete area development around {domain}.",
        "From {dept}, {org} provides the administrative mandate and societal oversight needed to make complex value-chain projects viable.",
        "Within the ecosystem, {org} ({city}) acts as an orchestrating partner unlocking public instruments and European programmes around {domain}.",
      ],
      innovatie: [
        "{org} ({dept}) brings the vital regulatory and siting perspective so technical projects in {domain} do not stall in permitting or spatial procedures.",
        "As a public partner, {org} helps through {dept} to facilitate living labs and area-based innovations in {domain}.",
        "The presence of {org} ({city}) speeds up the resolution of non-technical barriers around standards, site selection and public co-financing.",
        "Via {dept}, {org} connects concrete innovation needs from the public domain directly to technology providers and knowledge institutions.",
        "Collaborating with {org} increases the likelihood that promising pilots around '{project}' progress smoothly into regular procurement and area-wide roll-out.",
        "{org} ({dept}) supports regulatory sandboxes and fieldlabs within {domain}, which is essential for real-world validation of new technology.",
      ],
      netwerk: [
        "Without public backing, many strong ideas stall; {org} ({dept}) is at the table precisely to keep the link between policy and delivery running smoothly.",
        "Through {dept}, {org} brings an overview of what is happening across the region and where government and businesses can help one another immediately.",
        "With {org} ({city}), you have people in the room who know their way around permitting, subsidies and regional energy roundtables in {domain}.",
        "Via {dept}, {org} engages remarkably practically with market actors and researchers to resolve bottlenecks in {domain} together.",
        "In South Holland, {org} plays a natural guiding role for companies looking to scale within the public landscape of {domain}.",
        "A good conversation with {dept} at {org} saves months of guesswork and opens the right policy network straight away.",
      ],
    },
    financier_verbinder: {
      bestuurlijk: [
        "{org} acts via {dept} as an independent bridge-builder and financing catalyst for new partnerships around {domain}.",
        "As an intermediary or financing link, {org} ({city}) helps bundle isolated initiatives in {domain} into bankable programmes.",
        "The participation of {org} ({dept}) strengthens the ecosystem with access to capital, programme management and supra-regional networks.",
        "From a neutral value-chain position, {org} ({city}) connects public investment instruments with private risk capital around {domain}.",
        "Through {dept}, {org} plays a key role in structuring consortia entering their next growth or investment phase.",
        "As an ecosystem connector, {org} bridges the familiar 'valley of death' between early-stage innovation and full-scale market deployment in {domain}.",
      ],
      innovatie: [
        "{org} ({dept}) forms the connective link between early-stage technology and growth capital, indispensable for emerging companies and consortia in {domain}.",
        "Via {dept}, {org} brings clarity on subsidy schemes, investors and open innovation platforms within {domain}.",
        "{org} ({city}) acts as an accelerator by matching promising technology combinations directly with financing routes and follow-on pathways.",
        "Involving {dept} brings early thinking on business case, IP strategy and follow-on financing to complex projects such as '{project}'.",
        "Drawing on a broad portfolio, {org} pinpoints exactly which complementary partners or investment funds are needed to accelerate {domain}.",
        "Engaging {org} early raises the success rate of R&D teams and scale-ups targeting RVO schemes and European funds.",
      ],
      netwerk: [
        "{org} is the quintessential organisation for connecting people and businesses; with {dept} involved, the conversation doesn't stop at talk.",
        "As a catalyst and connector in {city}, {org} knows exactly how to turn new ideas in {domain} into a flying start.",
        "The {dept} team at {org} knows half of South Holland's energy-innovation scene and effortlessly makes warm introductions between founders and investors.",
        "Anyone looking for the right partner, funding route or investor in {domain} will find an invaluable guide in {org} ({dept}).",
        "{org} always brings energy and momentum: their specialists in {dept} immediately think through the next step towards financing.",
        "Meeting {org} almost always delivers not just sharp advice, but direct access to new project or investor networks.",
      ],
    },
  },
  synergy: {
    projectSynergy: {
      bestuurlijk: [
        "At this table, a verifiable collaborative relationship exists between {org} and {partner} based on {count} shared project(s), including '{project}'.",
        "{org} and {partner} build at this table on a proven consortium tie around '{project}', lending immediate executive confidence and substantive depth.",
        "Having both {org} and {partner} present anchors the discussion in active ecosystem collaborations, particularly around '{project}'.",
        "Public-private or scientific cooperation is already registered between {org} and {partner} ('{project}'), acting as a flywheel for the rest of the table.",
        "Based on {count} joint project line(s) (including '{project}'), {org} and {partner} already share a proven collaborative footing at the table.",
      ],
      innovatie: [
        "{org} and {partner} share verifiable project experience (including '{project}'), allowing technical teams at the table to build directly on each other's work.",
        "Based on their registered collaboration around '{project}', the {org} × {partner} pairing forms a strong substantive core that newer partners can plug into.",
        "The joint track record of {org} and {partner} in '{project}' lowers the threshold for new work packages and faster technology transfer.",
        "With both {org} and {partner} on board, the proven network behind '{project}' is opened directly to complementary value-chain actors at the same table.",
        "Around '{project}', {org} and {partner} have already demonstrated complementary R&D strength across {count} project link(s).",
      ],
      netwerk: [
        "{org} and {partner} already know how to work together from '{project}'—an ideal anchor around which other table guests can connect.",
        "Great detail at this table: {org} and {partner} have already teamed up on '{project}', making the conversation concrete right away and helping newer partners plug in.",
        "Around '{project}', {org} and {partner} have already found common ground; at this event we put new companies directly in touch with that partnership.",
        "Thanks to their collaboration behind '{project}', {org} and {partner} need few words to help new table partners get moving.",
      ],
    },
    talentBridgeSynergy: {
      bestuurlijk: [
        "In addition, a concrete talent bridge links {org} and {partner}: career histories show {count} registered career moves between the two organisations, strengthening mutual understanding at the table.",
        "{org} and {partner} are also demonstrably interwoven through the labour market ({count} shared career moves), offering a natural foundation of trust.",
        "Alongside formal dossiers, {org} and {partner} share direct human knowledge exchange via {count} registered talent moves across the South Holland network.",
        "The talent flow between {org} and {partner} ({count} professionals) indicates that both cultures and fields of activity align closely.",
      ],
      innovatie: [
        "On the working floor, {org} and {partner} know each other through {count} registered career moves—former colleagues are often the fastest route to new R&D collaboration.",
        "Labour-market analysis reveals a direct talent bridge of {count} professionals between {org} and {partner}, greatly easing technical knowledge transfer at this table.",
        "Through {count} mutual talent moves, teams at {org} and {partner} already share common technical language and domain expertise.",
      ],
      netwerk: [
        "Notable connecting thread: {count} professionals have moved between {org} and {partner}, so there is a fair chance familiar faces will be spotted immediately!",
        "Through {count} past career moves, {org} and {partner} already share a bit of common DNA—a great way to break the ice.",
        "Beyond business overlap, {org} and {partner} also share {count} career links, making the table conversation flow naturally right from the start.",
      ],
    },
    subsidySynergy: {
      bestuurlijk: [
        "Both parties are also demonstrably active within the same innovation frameworks (such as {scheme}), simplifying joint programme formation.",
        "Shared experience within funding instruments like {scheme} helps {org} and fellow table members move quickly towards actionable public-private agreements.",
      ],
      innovatie: [
        "Familiarity with {scheme} among multiple table partners reduces ramp-up time for new joint grant and R&D applications.",
        "Seating proven {scheme} participants at the same table allows follow-on proposals to be structured faster both technically and administratively.",
      ],
      netwerk: [
        "Several parties at this table—including {org}—know the ropes of {scheme}, handy for spotting follow-on opportunities together on the spot.",
      ],
    },
    crossTableBridge: {
      bestuurlijk: [
        "Without a direct one-to-one project tie at this table, {org} fulfils a strategic bridge-building role from {pillar} and contributes a new link in the value chain.",
        "As a deliberate new introduction, {org} breaks through existing silos within {domain} and adds complementary capability from {city}.",
        "Precisely because {org} is not yet formally linked to every other table member, this convening generates net new connections across South Holland's network.",
        "From {pillar} ({city}), {org} serves as an essential new link to broaden the existing alliance around this table.",
      ],
      innovatie: [
        "As a new link around {domain}, {org} adds a fresh technical or market perspective not yet represented at this table via existing projects.",
        "Including {org} bridges a structural gap in the value chain, connecting their expertise in {dept} with partners where no direct tie existed before.",
        "Placing {org} alongside established project partners sparks the cross-pollination needed between proven consortia and emerging technologies.",
        "Via {dept}, {org} brings fresh application expertise in {domain} on board with which the existing project network can broaden immediately.",
      ],
      netwerk: [
        "{org} has been deliberately seated at this table as a 'fresh perspective': little overlap with the rest of the group yet, but spot-on substantively for {domain}.",
        "For {org}, this table offers immediate new introductions to relevant frontrunners in {domain}.",
        "Combining familiar partners with newcomer {org} ({dept}) brings fresh energy and unexpected matches to this table.",
      ],
    },
  },
  companyNarrative: {
    chapter1Title: "1. Strategic Organisation Profile & Position in South Holland",
    chapter2Title: "2. Scale (FTE), Talent Mobility & Departments (Wings)",
    chapter3Title: "3. Collaboration Network, Subsidies & Key Projects",
    chapter4Title: "4. Recommended Discussion Agenda, Contact & Value-Chain Opportunities",
    chapter4Intro: "Concrete pointers for effectively engaging {org} within South Holland's energy innovation ecosystem:",
    contextOpening: {
      bestuurlijk: [
        "{org}{foundedPhrase} is positioned in {city} as a {typeLabel} within the {domain} innovation pillar ({phaseLabel}). {domainContext}",
        "Within South Holland's energy ecosystem, {org}{foundedPhrase} operates from {city} as a {typeLabel} in the '{phaseLabel}' stage, focusing substantively on {domain}. {domainContext}",
        "As a {typeLabel} based in {city}{foundedPhrase}, {org} plays a recognisable role around {domain} ({actorGroupLabel}). {domainContext}",
      ],
      innovatie: [
        "Operating from {city}{foundedPhrase}, {org} is active in {domain} at the '{phaseLabel}' stage. {domainContext}",
        "Technologically and commercially, {org}{foundedPhrase} ({city}) positions itself as a {typeLabel} in {domain}. {domainContext}",
        "Across South Holland's innovation landscape, {org}{foundedPhrase} ({city}) combines its profile as a {typeLabel} with targeted activities in {domain}. {domainContext}",
      ],
      netwerk: [
        "{org}{foundedPhrase} in {city} is a recognisable link within {domain} ({actorGroupLabel}). {domainContext}",
        "Based in {city}{foundedPhrase}, {org} actively participates as a {typeLabel} in the regional momentum around {domain}. {domainContext}",
        "Within the {domain} network, {org}{foundedPhrase} stands out from {city} as a {typeLabel} in the '{phaseLabel}' stage. {domainContext}",
      ],
    },
    descriptionPrefix: "Profile description from the ecosystem & company registry:",
    fteScaleWithTotalAndEnergy:
      "In terms of organisational scale, {org} employs approximately {totalEmployees} total staff ({sizeBand}), of whom {fteEnergy} direct energy FTE and profiles are identified in the South Holland energy dataset.",
    fteScaleEnergyOnly:
      "In the South Holland energy dataset, {org} represents approximately {fteEnergy} registered energy FTE ({sizeBand}).",
    fteScaleBandOnly:
      "According to the ecosystem classification, {org} falls into size band '{sizeBand}', giving the organisation an appropriate scale within {domain}.",
    affiliatedTalentIntro:
      "At individual level, {peopleCount} professionals are directly linked to {org}{variantSuffix}. Of these, {cleanPct}% work in a clean or actively transitioning energy role ({breakdownText}).",
    talentUnlinkedFallback:
      "For {org}, the emphasis in this extract lies on organisation, sector and project data ({fteHint}). Substantive engagement therefore centres directly on the '{primaryWing}' team.",
    wingsPrimaryIntro: "The primary recommended point of contact and internal substantive wing is '{primaryWing}'",
    wingsSecondarySuffix: ", complemented by {otherWings}",
    mobilityNetMagnet: {
      bestuurlijk: [
        "Labour-market analysis across the full regional career registry shows that {org} acts as a clear talent magnet: {inflow} recorded inflows compare against {outflow} outflows (net {netSigned}). Key source organisations include {fromList}, while departing talent moves on to organisations such as {toList}.",
        "{org} achieves a positive net talent balance ({netSigned}): {inflow} professionals moved into {org} (including from {fromList}), while {outflow} former staff took next steps towards organisations such as {toList}.",
      ],
      innovatie: [
        "In terms of talent flows, {org} draws in net expertise ({inflow} inflow vs. {outflow} outflow; net {netSigned}). Incoming staff bring experience primarily from {fromList}, while former specialists move on to places such as {toList}.",
      ],
      netwerk: [
        "{org} attracts more talent than it loses ({inflow} in vs. {outflow} out, net {netSigned}): many colleagues joined from {fromList}, while alumni later land at organisations such as {toList}.",
      ],
    },
    mobilityTalentIncubator: {
      bestuurlijk: [
        "Career data show that {org} serves as an important talent incubator for the regional energy ecosystem: {outflow} professionals progressed from {org} to other organisations (notably {toList}), compared with {inflow} inflows (including from {fromList}; net {netSigned}).",
        "{org} fulfils a clear training and talent-feeder role ({outflow} outflow vs. {inflow} inflow, net {netSigned}): expertise built at {org} flows broadly into the ecosystem towards organisations such as {toList}.",
      ],
      innovatie: [
        "As a breeding ground for domain specialists, {org} fed {outflow} experienced professionals into organisations such as {toList}, while welcoming {inflow} inflows from {fromList} (net {netSigned}). This creates strong alumni ties for consortia.",
      ],
      netwerk: [
        "You spot {org} alumni everywhere across the network: {outflow} professionals moved on to organisations such as {toList}, while {inflow} newcomers joined from {fromList} (net {netSigned}).",
      ],
    },
    mobilityBalanced: {
      bestuurlijk: [
        "{org} maintains a balanced knowledge exchange with the regional network ({inflow} inflow and {outflow} outflow). Talent arrives from organisations such as {fromList} and later takes up roles at peers including {toList}.",
      ],
      innovatie: [
        "With {inflow} inflows (including {fromList}) and {outflow} outflows (including {toList}), {org} sustains active, reciprocal talent circulation in the energy cluster.",
      ],
      netwerk: [
        "At {org}, talent moves briskly in both directions: {inflow} people joined from {fromList} and {outflow} moved on towards {toList}.",
      ],
    },
    mobilityInflowOnly: {
      bestuurlijk: [
        "In recorded talent movements, {inflow} incoming career transitions have been identified for {org}, originating primarily from {fromList}.",
      ],
      innovatie: [
        "Incoming energy professionals at {org} bring verifiable experience from organisations such as {fromList} ({inflow} recorded inflow moves).",
      ],
      netwerk: [
        "Much of the new talent at {org} ({inflow} career moves) gained prior experience at organisations including {fromList}.",
      ],
    },
    mobilityOutflowOnly: {
      bestuurlijk: [
        "Career patterns show that former professionals of {org} ({outflow} recorded outflow moves) have progressed to other ecosystem partners, including {toList}.",
      ],
      innovatie: [
        "Former staff of {org} ({outflow} detected career transitions) have remained active across the innovation network at organisations including {toList}.",
      ],
      netwerk: [
        "Former colleagues from {org} reappear across the network at peers such as {toList} ({outflow} recorded career moves).",
      ],
    },
    fossilTransitionNote:
      "Notably, {count} of these incoming professionals transitioned directly from traditional or fossil-energy sectors into a clean or transitioning role.",
    educationNarrative: {
      bestuurlijk: [
        "Educational analysis across {alumniCount} professionals with a recorded academic background shows that talent enters primarily from {institutesList}{fieldsClause}.",
      ],
      innovatie: [
        "The workforce knowledge base ({alumniCount} profiles) draws heavily on alumni from {institutesList}{fieldsClause}, providing short lines to South Holland knowledge institutions.",
      ],
      netwerk: [
        "Many people at {org} share a study background at {institutesList}{fieldsClause}—always a handy bridge towards universities and universities of applied sciences.",
      ],
    },
    networkStrongParagraph: {
      bestuurlijk: [
        "{org} maintains {partnerCount} verified collaborative relationships within the South Holland network ({collabCount} joint project links and {projectCount} unique project titles), comprising {typeSummary}.",
      ],
      innovatie: [
        "With {partnerCount} registered value-chain partners ({collabCount} project links across {projectCount} unique project dossiers, including {typeSummary}), {org} holds a robust collaborative foundation.",
      ],
      netwerk: [
        "{org} is already firmly embedded in the network with {partnerCount} known partners and {collabCount} joint project lines ({typeSummary}).",
      ],
    },
    networkPartnersLine: "The most strongly anchored consortium and value-chain partners are: {partnersList}.",
    networkUntappedParagraph: {
      bestuurlijk: [
        "Within this South Holland extract, no formal CORDIS or RVO MIT consortium ties are currently recorded for {org}. That makes {org} an especially promising new value-chain connection within {domain}.",
      ],
      innovatie: [
        "{org} is not yet linked into formal South Holland subsidy consortia in {domain}, leaving clear scope to connect via an initial R&D exploration or MIT consortium.",
      ],
      netwerk: [
        "In the official project registries, {org} does not yet appear in direct South Holland consortia—precisely the type of organisation where new ecosystem introductions make the biggest difference!",
      ],
    },
    subsidyTrackRecordParagraph: {
      bestuurlijk: [
        "Linked subsidy registries show a recorded track record for {org} of {projectCount} project(s) with total awarded funding of {totalEur}{yearClause}{coordClause}.",
      ],
      innovatie: [
        "Within public innovation programmes, {org} secured {projectCount} registered grant award(s) ({totalEur}{yearClause}{coordClause}).",
      ],
      netwerk: [
        "{org} is also active on the innovation-funding front: {projectCount} projects accounting for {totalEur}{yearClause}.",
      ],
    },
    subsidySchemesLine: "Active and historical innovation schemes at this organisation include: {schemes}.",
    talentBridgeNetworkLine: {
      bestuurlijk: [
        "Through mutual labour mobility, {org} also holds direct talent bridges with organisations including {bridgesList}.",
      ],
      innovatie: [
        "Additionally, former staff share work experience with {bridgesList}, creating direct substantive entry points alongside formal consortia.",
      ],
      netwerk: [
        "On the talent-exchange side, warm ties already exist with {bridgesList}.",
      ],
    },
    chainReasonComplement: "Complementary value-chain link from {pillar} ({city}) with no recorded direct project overlap.",
    chainReasonSamePillar: "Strong complement within {pillar} as a {archetype} in the {city} area.",
    chainHookProject: "Explore synergies around '{project}' and potential collaboration with {city}.",
    chainHookGeneric: "Arrange a bilateral value-chain introduction around {pillar} and joint South Holland pilots.",
    topicScaleProject: "Translating and scaling results built around '{project}' with South Holland value-chain partners",
    topicExploreChain: "Targeted exploration of new value-chain connections with partners such as {opportunities}",
    recommendedContactWithProject: "Ideally approach 1 to 2 key contacts from {primaryWing} with direct involvement in '{project}'.",
    recommendedContactGeneric: "Ideally approach 1 to 2 key contacts from {primaryWing} active in {domain}.",
    closingNote: {
      bestuurlijk: "Follow-up advice: use this dossier to prepare a bilateral exploratory meeting, or seat {org} (via {primaryWing}) directly at a thematic roundtable on {pillar}.",
      innovatie: "Next step: during initial outreach with {primaryWing}, test which proposed value-chain partners can be mobilised immediately for an RVO MIT or Horizon follow-on proposal.",
      netwerk: "Practical tip: share the concise partner overview and draft invitation from Appendix B in advance so the {primaryWing} team can plug straight into the substance.",
    },
  },
  eventNarrative: {
    defaultEventTitle: "Strategic Convening",
    subTableWord: "discussion table",
    subTableWordPlural: "discussion tables",
    chapter1Heading: "1. Executive Summary & Rationale",
    chapter2Heading: "2. Ecosystem Architecture: Established Players × Emerging Scale-ups",
    chapter3Heading: "3. Table-by-Table Composition, Project Synergy & Talent Bridges",
    chapter3Intro: "Each sub-table is optimised to connect proven collaborative cores and shared talent lines with new value-chain partners.",
    chapter4Heading: "Appendix A — Specific Invitation Advice: Departments (Wings) & Project Teams",
    chapter4Intro: "Per-organisation overview of the recommended department or faculty wing, concrete evidence of connection (project, subsidy or talent bridge) and substantive rationale.",
    chapter5AgendaHeading: "4. Recommended Discussion Agenda & Next Steps",
    chapter5AgendaIntro: "Based on the activated transition domains and project profiles, we recommend the following discussion topics:",
    execSummaryLead: {
      bestuurlijk: [
        "For the convening \"{title}\", a targeted selection of {orgCount} organisations (arranged across {tableCount} {tableWord}) has been curated using South Holland ecosystem, subsidy, talent and organisation data. The format is {purposePhrase}.",
        "This strategic curation brings {orgCount} complementary organisations together across {tableCount} {tableWord} for \"{title}\". The gathering is structured as {purposePhrase}.",
      ],
      innovatie: [
        "For \"{title}\", the curation model brings {orgCount} innovative organisations and research teams together across {tableCount} {tableWord}, designed as {purposePhrase}.",
        "Drawing on project, R&D and talent data, {orgCount} organisations have been selected for \"{title}\" ({tableCount} {tableWord}) for {purposePhrase}.",
      ],
      netwerk: [
        "For \"{title}\", {orgCount} selected organisations will gather across {tableCount} {tableWord} for {purposePhrase}.",
        "With {orgCount} carefully chosen organisations distributed over {tableCount} {tableWord}, \"{title}\" strikes just the right balance for {purposePhrase}.",
      ],
    },
    execSummaryPromptPrefix: "The substantive starting point chosen for this curation is:",
    archMethodologyNote:
      "The convening curation model deliberately steers on verifiable organisation data: departments/faculties, subsidy registries (CORDIS Horizon Europe, RVO MIT, SDE++), labour mobility (talent bridges) and registered collaborative projects.",
    archMixSummary:
      "The group intentionally combines {mixList}. This puts both {projectLinks} proven collaborative ties across {distinctProjects} concrete innovation projects and {talentBridges} direct talent bridges from shared career histories at the table, alongside purposefully orchestrated new introductions.",
    tableAnchorEmergingMix: {
      bestuurlijk: [
        "{tableLabel} ({seatCount} organisations) pairs established anchors such as {anchors} directly with emerging innovators such as {emerging}.",
        "At {tableLabel} ({seatCount} organisations), heavyweights such as {anchors} meet the growing innovation capacity of {emerging} face to face.",
      ],
      innovatie: [
        "{tableLabel} ({seatCount} organisations) brings together the R&D and scaling capacity of {anchors} with the agile application know-how of {emerging}.",
      ],
      netwerk: [
        "{tableLabel} ({seatCount} organisations) seats familiar names like {anchors} warmly yet purposefully alongside fresh players such as {emerging}.",
      ],
    },
    tableBalancedMix: {
      bestuurlijk: [
        "{tableLabel} brings together {seatCount} complementary organisations ({orgs}).",
      ],
      innovatie: [
        "{tableLabel} bundles {seatCount} complementary teams and project lines ({orgs}).",
      ],
      netwerk: [
        "{tableLabel} combines {seatCount} organisations that reinforce one another substantively ({orgs}).",
      ],
    },
    cardSharedPartnerSuffix:
      "In addition, shared collaboration with {partner} ({count} project(s), including '{project}') provides a direct bridge at the table.",
    cardTalentBridgeSuffix:
      "Furthermore, {org} shares a verifiable talent bridge of {moves} career moves with fellow table member {partner}.",
    cardSubsidySuffix:
      "Notable detail: through public innovation schemes ({schemes}), {org} has already attracted {totalEur} in research and transition funding.",
    whoToInviteWithProject: "Invite 1 to 2 key contacts from {dept} with direct involvement in '{project}'.",
    whoToInviteGeneric: "Invite 1 to 2 substantive representatives from {dept}.",
    closingNote: {
      bestuurlijk:
        "Follow-up advice: designate one lead partner per table (Knowledge Anchor or System Leader) and connect emerging scale-ups to concrete follow-up meetings within 14 days of the convening.",
      innovatie:
        "Next step: note the most promising R&D or pilot pairing at each table and immediately assess which RVO MIT, TKI or Horizon scheme can serve as a catalyst.",
      netwerk:
        "Practical tip: share the concise per-table project and partner overview beforehand so invited teams can connect straight on substance during introductions.",
    },
  },
  mail: {
    defaultLocationEvent: "Provinciehuis Zuid-Holland / InnovationQuarter",
    defaultLocationCompany: "Provinciehuis Zuid-Holland / Online",
    defaultOrganizer: "Province of South Holland — EIE Team",
    dateTbd: "[Date to be confirmed]",
    timeTbd: "[Time to be confirmed]",
    timeUnitSuffix: "hrs",
    fallbackMates: "other South Holland frontrunners",
    eventSubjectPattern: "Invitation: {title} — Delegation {org} ({dept})",
    eventPracticalHeading: "Practical details:",
    eventPracticalEvent: "Convening",
    eventPracticalDateTime: "Date & time",
    eventPracticalLocation: "Location",
    eventPracticalDelegation: "Requested delegation: 1 to 2 representatives from {dept}",
    eventPracticalProjectSuffix: " (ideally involved in '{project}')",
    eventSignOff: "Kind regards,",
    greetings: {
      bestuurlijk: [
        "Dear colleagues at {dept} ({org}),",
        "Dear {dept} team at {org},",
      ],
      innovatie: [
        "Dear {dept} team ({org}),",
        "Dear colleagues in {dept} at {org},",
      ],
      netwerk: [
        "Dear colleagues at {dept} ({org}),",
        "Hi {dept} team at {org},",
      ],
    },
    openingLead: {
      bestuurlijk: [
        "On behalf of the Energy Innovation Ecosystem (EIE) Zuid-Holland network, we are hosting {formatPhrase} entitled \"{title}\".",
        "We would be delighted to invite a targeted delegation from {org}—and specifically your {dept} department—to {formatPhrase}: \"{title}\".",
      ],
      innovatie: [
        "To accelerate collaboration around {domain}, we are organising {formatPhrase} titled \"{title}\".",
        "We would like to invite key leads from {dept} at {org} to join {formatPhrase}: \"{title}\".",
      ],
      netwerk: [
        "We will shortly be bringing together a select group from South Holland's energy innovation scene for {formatPhrase}: \"{title}\".",
        "From EIE Zuid-Holland, we are hosting {formatPhrase} (\"{title}\"), and {org}—specifically the {dept} team—simply shouldn't miss it!",
      ],
    },
    whyYouProjectLead: {
      bestuurlijk: [
        "The selection of your specific department stems directly from your strong standing in {domain}, and in particular the project '{project}'.",
        "Your involvement in '{project}' makes the expertise of {dept} of high strategic value to our discussion on {promptSummary}.",
      ],
      innovatie: [
        "We are directing this invitation specifically to {dept} given your concrete track record in {domain}, including the project '{project}'.",
        "It is precisely the people behind '{project}' within {dept} who can bring valuable practical insights to the table on {promptSummary}.",
      ],
      netwerk: [
        "We are reaching out specifically to {dept} because your work on projects like '{project}' makes a real difference in {domain}.",
        "We would especially love to have the colleagues involved in '{project}' around the table for {promptSummary}.",
      ],
    },
    whyYouTalentBridgeLead: {
      bestuurlijk: [
        "Your department ({dept}) was selected on the strength of your key role in {domain} and the notable knowledge and talent ties connecting {org} with other South Holland frontrunners on {promptSummary}.",
      ],
      innovatie: [
        "Both your substantive focus within {domain} and the shared career and collaboration lines across the regional network make {dept} the natural conversation partner on {promptSummary}.",
      ],
      netwerk: [
        "Our ecosystem mapping shows {org} already shares strong talent and knowledge ties with several partners at the table—which is why we would love to have your {dept} team join us for {promptSummary}.",
      ],
    },
    whyYouNoProjectLead: {
      bestuurlijk: [
        "The selection of your department ({dept}) reflects your key role within {domain} in South Holland and your alignment with {promptSummary}.",
        "We are specifically inviting representation from {dept} given its direct points of contact with {domain}.",
      ],
      innovatie: [
        "We are inviting {dept} specifically for your deep expertise in {domain} and your potential to contribute to {promptSummary}.",
        "Within this gathering, input from {dept} is essential to link knowledge, delivery and innovation around {domain}.",
      ],
      netwerk: [
        "We thought specifically of {dept} because your work in {domain} aligns seamlessly with {promptSummary}.",
        "The expertise of {dept} in {domain} makes you a highly valuable conversation partner at this gathering.",
      ],
    },
    tableMatesTeaser: {
      bestuurlijk: [
        "At your table ({subTable}), you will be joined by {tableMates}, among others—a deliberate pairing of proven partners and emerging players designed to enable direct follow-up commitments.",
        "Your delegation will be seated in {subTable} alongside {tableMates}, ensuring both established value-chain expertise and innovative solutions are represented.",
      ],
      innovatie: [
        "In {subTable}, you will be seated with {tableMates}, among others, connecting proven R&D and consortium actors directly with agile innovators.",
        "We are pairing {dept} in {subTable} with {tableMates} to explore where active projects and new technologies can reinforce one another.",
      ],
      netwerk: [
        "During the gathering, you will share {subTable} with peers including {tableMates}—a great mix of familiar names and emerging players from the region.",
        "At {subTable}, we are bringing you together with {tableMates}; just the right partners to spark new collaborations or fresh ideas.",
      ],
    },
    closings: {
      bestuurlijk: [
        "May we welcome 1 to 2 colleagues from {dept} (ideally with direct involvement in the theme above) on behalf of {org}? We would appreciate your reply or referral to the appropriate colleague by return email.",
        "Could you kindly forward this invitation to the relevant project or department leads within {dept}? We look forward to welcoming {org}.",
      ],
      innovatie: [
        "Can we count on 1 or 2 colleagues from {dept} to join the technical conversation? Please let us know who will attend on behalf of {org}, or feel free to forward this invitation to the relevant project team.",
        "We would love to hear whether someone from {dept} can represent {org}—we are already holding a seat at {subTable}.",
      ],
      netwerk: [
        "Could you let us know if 1 or 2 colleagues from {dept} can join (or feel free to pass this message on to the project team)? We look forward to seeing you there!",
        "Will we see someone from {dept} at {org} for {title}? A quick note is all we need—and we will save you a great spot!",
      ],
    },
    companySubjectPattern: "Introduction & Ecosystem Opportunities in South Holland: {org} ({dept})",
    companyGreetings: {
      bestuurlijk: ["Dear colleagues at {dept} ({org}),"],
      innovatie: ["Dear {dept} team at {org},"],
      netwerk: ["Dear colleagues at {dept} ({org}),"],
    },
    companyOpenings: {
      bestuurlijk: [
        "Within the Energy Innovation Ecosystem (EIE) Zuid-Holland, we are mapping key organisations active in {domain} and would welcome an exploratory conversation with representatives of {org} ({city}).",
      ],
      innovatie: [
        "As part of our provincial innovation programming around {domain}, we are actively seeking to connect with substantive leads within {dept} at {org}.",
      ],
      netwerk: [
        "From the South Holland energy innovation network (EIE), we would love to make a brief connection with your {dept} team at {org} in {city}!",
      ],
    },
    companyEvidenceProject:
      "One reason for reaching out is your strong involvement in '{project}'{partnerClause}.",
    companyEvidencePartner:
      "One reason for reaching out is your proven ecosystem collaboration with partners such as {partner} in {domain}.",
    companyEvidenceGeneric:
      "Your profile as a {archetype} in {domain} makes {org} a highly relevant conversation partner in the region.",
    companyOpportunityChain:
      "Concretely, we see promising cross-links between {dept} and South Holland value-chain partners such as {opportunities} around {agendaTopic}.",
    companyOpportunityGeneric:
      "We would welcome discussing how active project lines from {dept} can connect even more effectively to ongoing consortia and funding opportunities (such as RVO MIT and Horizon Europe).",
    companyProposalHeading: "Proposed alignment call:",
    companyProposalFocus: "Focus topic",
    companyProposalDateTime: "Date & time",
    companyProposalLocation: "Location",
    companyProposalContact: "Suggested participants: 1 to 2 colleagues from {dept}",
    companyClosings: {
      bestuurlijk: [
        "Might we schedule a brief bilateral call with one of the relevant colleagues from {dept} (or could you forward this note to the appropriate project lead)?",
      ],
      innovatie: [
        "Would anyone in {dept} have 45 minutes soon to walk through promising project pairings around {domain}?",
      ],
      netwerk: [
        "Would you be up for an informal introductory chat (online or at your offices in {city})? Feel free to suggest a couple of dates or pass this along to the right colleague!",
      ],
    },
  },
};
