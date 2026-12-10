export const employerSectors = ["Aerospace & defense", "Commercial space", "Civil space"] as const;

export type EmployerSector = (typeof employerSectors)[number];

type Employer = {
  name: string;
  sector: EmployerSector;
  description: string;
};

export const employers = [
  {
    name: "Boeing",
    sector: "Aerospace & defense",
    description: "Commercial aircraft, aerospace services, and defense and space programs.",
  },
  {
    name: "Lockheed Martin",
    sector: "Aerospace & defense",
    description: "Aeronautics, mission systems, and spacecraft programs.",
  },
  {
    name: "Northrop Grumman",
    sector: "Aerospace & defense",
    description: "Aeronautics, mission systems, and space systems.",
  },
  {
    name: "RTX",
    sector: "Aerospace & defense",
    description: "Aircraft propulsion, avionics, services, and defense systems.",
  },
  {
    name: "Blue Origin",
    sector: "Commercial space",
    description: "Launch vehicles, rocket engines, and lunar transportation.",
  },
  {
    name: "Planet Labs",
    sector: "Commercial space",
    description: "Earth observation satellites, imagery, and geospatial analytics.",
  },
  {
    name: "Rocket Lab",
    sector: "Commercial space",
    description: "Orbital launch services, spacecraft, and satellite components.",
  },
  {
    name: "SpaceX",
    sector: "Commercial space",
    description: "Launch services, human spaceflight, and satellite broadband.",
  },
  {
    name: "NASA",
    sector: "Civil space",
    description: "U.S. civil space exploration, science, and aeronautics research.",
  },
] satisfies Employer[];
