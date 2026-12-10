export const employerSectors = [
  "Aviation",
  "Aerospace & defense",
  "Commercial space",
  "Suppliers & manufacturing",
  "Civil space",
] as const;

export type EmployerSector = typeof employerSectors[number];

export type PublicJobBoard =
  | { provider: "greenhouse"; slug?: string; customHost?: string }
  | { provider: "lever"; slug?: string }
  | { provider: "ashby"; slug?: string; embedded?: boolean }
  | { provider: "pinpoint"; tenant: string }
  | { provider: "enterprise" };

export interface Employer {
  key: string;
  name: string;
  sector: EmployerSector;
  description: string;
  careers: string;
  board?: PublicJobBoard;
}

export const employers: readonly Employer[] = [
  { key: "astranis", name: "Astranis", sector: "Commercial space", description: "Communications satellites for geostationary orbit.", careers: "https://www.astranis.com/careers", board: { provider: "greenhouse" } },
  { key: "astspacemobile", name: "AST SpaceMobile", sector: "Commercial space", description: "Satellite broadband for standard mobile phones.", careers: "https://ast-science.com/company/careers/", board: { provider: "greenhouse", customHost: "ast-science.com" } },
  { key: "blacksky", name: "BlackSky", sector: "Commercial space", description: "Earth observation satellites and geospatial analytics.", careers: "https://www.blacksky.com/careers/", board: { provider: "greenhouse" } },
  { key: "blue-origin", name: "Blue Origin", sector: "Commercial space", description: "Launch vehicles, rocket engines, and lunar transportation.", careers: "https://www.blueorigin.com/careers" },
  { key: "boeing", name: "Boeing", sector: "Aviation", description: "Commercial aircraft, aerospace services, and defense and space programs.", careers: "https://jobs.boeing.com/", board: { provider: "enterprise" } },
  { key: "electraaero", name: "Electra", sector: "Aviation", description: "Hybrid-electric aircraft for short takeoff and landing.", careers: "https://electra.aero/careers/", board: { provider: "greenhouse" } },
  { key: "general-dynamics", name: "General Dynamics", sector: "Aerospace & defense", description: "Aerospace, shipbuilding, mission systems, and technology services.", careers: "https://www.gd.com/careers" },
  { key: "gd-mission-systems", name: "General Dynamics Mission Systems", sector: "Aerospace & defense", description: "Communications, computing, and mission systems for aerospace and defense.", careers: "https://gdmissionsystems.com/careers", board: { provider: "enterprise" } },
  { key: "impulsespace", name: "Impulse Space", sector: "Commercial space", description: "Spacecraft and in-space transportation services.", careers: "https://www.impulsespace.com/careers", board: { provider: "pinpoint", tenant: "impulsespace.pinpointhq.com" } },
  { key: "isaraerospace", name: "Isar Aerospace", sector: "Commercial space", description: "European orbital launch vehicles and services.", careers: "https://isaraerospace.com/career", board: { provider: "greenhouse" } },
  { key: "joby-aviation", name: "Joby Aviation", sector: "Aviation", description: "Electric vertical takeoff and landing aircraft for passenger transport.", careers: "https://www.jobyaviation.com/careers/", board: { provider: "enterprise" } },
  { key: "l3harris", name: "L3Harris Technologies", sector: "Aerospace & defense", description: "Avionics, communications, sensing, and space systems.", careers: "https://careers.l3harris.com/", board: { provider: "enterprise" } },
  { key: "lockheed-martin", name: "Lockheed Martin", sector: "Aerospace & defense", description: "Aeronautics, mission systems, and spacecraft programs.", careers: "https://www.lockheedmartinjobs.com/" },
  { key: "loftorbital", name: "Loft Orbital", sector: "Commercial space", description: "Shared satellite missions and infrastructure for customers’ payloads.", careers: "https://www.loftorbital.com/careers", board: { provider: "lever" } },
  { key: "nasa", name: "NASA", sector: "Civil space", description: "U.S. civil space exploration, science, and aeronautics research.", careers: "https://www.nasa.gov/careers/" },
  { key: "northrop-grumman", name: "Northrop Grumman", sector: "Aerospace & defense", description: "Aeronautics, mission systems, and spacecraft.", careers: "https://www.northropgrumman.com/careers" },
  { key: "planetlabs", name: "Planet Labs", sector: "Commercial space", description: "Earth observation satellites, imagery, and geospatial analytics.", careers: "https://www.planet.com/company/careers/", board: { provider: "greenhouse" } },
  { key: "relativity", name: "Relativity Space", sector: "Commercial space", description: "Orbital launch vehicles and additive manufacturing.", careers: "https://www.relativityspace.com/careers", board: { provider: "greenhouse" } },
  { key: "rocketlab", name: "Rocket Lab", sector: "Commercial space", description: "Orbital launch services, spacecraft, and satellite components.", careers: "https://rocketlabcorp.com/careers/", board: { provider: "greenhouse" } },
  { key: "rtx", name: "RTX", sector: "Aerospace & defense", description: "Aircraft propulsion, avionics, services, and defense systems.", careers: "https://careers.rtx.com/global/en/" },
  { key: "spacex", name: "SpaceX", sector: "Commercial space", description: "Launch services, human spaceflight, and satellite broadband.", careers: "https://www.spacex.com/careers/", board: { provider: "greenhouse" } },
  { key: "turion-space", name: "Turion Space", sector: "Commercial space", description: "Spacecraft and space situational awareness services.", careers: "https://www.turionspace.com/careers", board: { provider: "ashby" } },
  { key: "vast", name: "Vast", sector: "Commercial space", description: "Commercial space stations and related spaceflight systems.", careers: "https://www.vastspace.com/careers", board: { provider: "greenhouse" } },
  { key: "pivotal", name: "Pivotal", sector: "Aviation", description: "Lightweight electric vertical takeoff and landing aircraft.", careers: "https://www.pivotal.aero/careers", board: { provider: "lever" } },
  { key: "machindustries", name: "Mach Industries", sector: "Aerospace & defense", description: "Aerospace platforms, avionics, and manufacturing.", careers: "https://machindustries.com/careers", board: { provider: "greenhouse" } },
  { key: "regent", name: "REGENT", sector: "Aviation", description: "Electric seagliders for coastal transportation.", careers: "https://www.regentcraft.com/careers", board: { provider: "ashby", slug: "REGENT" } },
  { key: "pyka", name: "Pyka", sector: "Aviation", description: "Autonomous electric aircraft for agriculture and cargo.", careers: "https://www.flypyka.com/careers", board: { provider: "lever" } },
  { key: "whisperaero", name: "Whisper Aero", sector: "Suppliers & manufacturing", description: "Electric propulsion and low-noise fans for aviation.", careers: "https://www.whisper.aero/careers", board: { provider: "greenhouse" } },
  { key: "skyryse", name: "Skyryse", sector: "Aviation", description: "Flight controls and automation for piloted aircraft.", careers: "https://www.skyryse.com/careers", board: { provider: "greenhouse" } },
  { key: "reliable-robotics", name: "Reliable Robotics", sector: "Aviation", description: "Aircraft automation and remotely piloted cargo operations.", careers: "https://reliable.co/careers", board: { provider: "ashby" } },
  { key: "saronic", name: "Saronic Technologies", sector: "Aerospace & defense", description: "Autonomous maritime systems and shipbuilding.", careers: "https://www.saronic.com/careers/joblistings", board: { provider: "ashby", embedded: true } },
  { key: "divergent", name: "Divergent", sector: "Suppliers & manufacturing", description: "Digital design and additive manufacturing for complex structures.", careers: "https://www.divergent.us/#career", board: { provider: "greenhouse" } },
  { key: "ursamajor", name: "Ursa Major", sector: "Suppliers & manufacturing", description: "Propulsion and additive manufacturing.", careers: "https://www.ursamajor.com/careers", board: { provider: "greenhouse", customHost: "ursamajor.com" } },
  { key: "andurilindustries", name: "Anduril Industries", sector: "Aerospace & defense", description: "Aerospace, autonomous systems, and sensing technologies.", careers: "https://www.anduril.com/careers", board: { provider: "greenhouse" } },
  { key: "apex", name: "Apex", sector: "Commercial space", description: "Standardized satellite buses and spacecraft manufacturing.", careers: "https://www.apexspace.com/careers", board: { provider: "ashby", slug: "apex-technology-inc" } },
  { key: "k2-space", name: "K2 Space", sector: "Commercial space", description: "High-power satellite platforms and spacecraft manufacturing.", careers: "https://www.k2space.com/careers", board: { provider: "greenhouse", slug: "k2spacecorporation" } },
  { key: "true-anomaly", name: "True Anomaly", sector: "Commercial space", description: "Spacecraft and software for space domain awareness.", careers: "https://www.trueanomaly.space/careers", board: { provider: "greenhouse", slug: "trueanomalyinc" } },
  { key: "cesiumastro", name: "CesiumAstro", sector: "Suppliers & manufacturing", description: "Phased-array communications hardware and spacecraft avionics.", careers: "https://www.cesiumastro.com/careers", board: { provider: "lever", slug: "CesiumAstro" } },
  { key: "kepler", name: "Kepler Communications", sector: "Commercial space", description: "Satellite data relay and optical communications.", careers: "https://kepler.space/careers/", board: { provider: "lever" } },
  { key: "xona-space", name: "Xona Space Systems", sector: "Commercial space", description: "Satellite navigation and timing services.", careers: "https://www.xonaspace.com/careers", board: { provider: "ashby" } },
  { key: "starfish-space", name: "Starfish Space", sector: "Commercial space", description: "Satellite servicing and in-orbit logistics.", careers: "https://www.starfishspace.com/careers/", board: { provider: "ashby", slug: "starfish-space-inc" } },
  { key: "outpost", name: "Outpost", sector: "Commercial space", description: "Satellites designed to return cargo to Earth.", careers: "https://www.outpost.space/careers", board: { provider: "ashby", slug: "outpost-technologies-corporation" } },
  { key: "scoutspace", name: "Scout Space", sector: "Commercial space", description: "Space domain awareness sensors and spacecraft platforms.", careers: "https://www.scout.space/careers", board: { provider: "greenhouse" } },
  { key: "gitai", name: "GITAI", sector: "Commercial space", description: "Robotic systems for space station work and in-orbit servicing.", careers: "https://gitai.tech/careers/", board: { provider: "greenhouse" } },
  { key: "astrolab", name: "Astrolab", sector: "Commercial space", description: "Lunar mobility and rover systems.", careers: "https://astrolab.pinpointhq.com/", board: { provider: "pinpoint", tenant: "astrolab.pinpointhq.com" } },
  { key: "capellaspace", name: "Capella Space", sector: "Commercial space", description: "Synthetic-aperture radar satellites and Earth imagery.", careers: "https://www.capellaspace.com/careers", board: { provider: "greenhouse", customHost: "www.capellaspace.com" } },
  { key: "beta", name: "BETA Technologies", sector: "Aviation", description: "Electric aircraft, motors, and charging infrastructure.", careers: "https://beta.team/careers", board: { provider: "greenhouse", slug: "betatechnologiesinc" } },
  { key: "hermeus", name: "Hermeus", sector: "Aviation", description: "Research and development for high-speed aircraft.", careers: "https://www.hermeus.com/careers", board: { provider: "lever" } },
  { key: "hadrian", name: "Hadrian", sector: "Suppliers & manufacturing", description: "Automated precision machining for aerospace components.", careers: "https://www.hadrian.co/careers", board: { provider: "ashby", slug: "hadrian-automation" } },
  { key: "archer", name: "Archer", sector: "Aviation", description: "Electric vertical takeoff and landing aircraft for passenger transport.", careers: "https://archer.com/careers", board: { provider: "greenhouse", slug: "archer56" } },
];
