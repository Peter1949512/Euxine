export const employerSectors = ["Aerospace & defense", "Commercial space", "Civil space"] as const;

export type EmployerSector = (typeof employerSectors)[number];

type Employer = {
  name: string;
  sector: EmployerSector;
  description: string;
  website: string;
  careers: string;
};

export const employers = [
  {
    name: "Boeing",
    sector: "Aerospace & defense",
    description: "Commercial aircraft, aerospace services, and defense and space programs.",
    website: "https://www.boeing.com/",
    careers: "https://jobs.boeing.com/",
  },
  {
    name: "Lockheed Martin",
    sector: "Aerospace & defense",
    description: "Aeronautics, mission systems, and spacecraft programs.",
    website: "https://www.lockheedmartin.com/",
    careers: "https://www.lockheedmartinjobs.com/",
  },
  {
    name: "Northrop Grumman",
    sector: "Aerospace & defense",
    description: "Aeronautics, mission systems, and space systems.",
    website: "https://www.northropgrumman.com/",
    careers: "https://www.northropgrumman.com/careers",
  },
  {
    name: "RTX",
    sector: "Aerospace & defense",
    description: "Aircraft propulsion, avionics, services, and defense systems.",
    website: "https://www.rtx.com/",
    careers: "https://careers.rtx.com/global/en",
  },
  {
    name: "Blue Origin",
    sector: "Commercial space",
    description: "Launch vehicles, rocket engines, and lunar transportation.",
    website: "https://www.blueorigin.com/",
    careers: "https://www.blueorigin.com/careers",
  },
  {
    name: "Planet Labs",
    sector: "Commercial space",
    description: "Earth observation satellites, imagery, and geospatial analytics.",
    website: "https://www.planet.com/",
    careers: "https://www.planet.com/company/careers/",
  },
  {
    name: "Rocket Lab",
    sector: "Commercial space",
    description: "Orbital launch services, spacecraft, and satellite components.",
    website: "https://rocketlabcorp.com/",
    careers: "https://rocketlabcorp.com/careers/",
  },
  {
    name: "SpaceX",
    sector: "Commercial space",
    description: "Launch services, human spaceflight, and satellite broadband.",
    website: "https://www.spacex.com/",
    careers: "https://www.spacex.com/careers/",
  },
  {
    name: "NASA",
    sector: "Civil space",
    description: "U.S. civil space exploration, science, and aeronautics research.",
    website: "https://www.nasa.gov/",
    careers: "https://www.nasa.gov/careers/",
  },
] satisfies Employer[];
