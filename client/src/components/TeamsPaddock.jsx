// ============================================================
// TeamsPaddock.jsx — Official F1 2026 Teams & Drivers Showcase
// Pixel-accurate recreation matching formula1.com/en/teams & formula1.com/en/drivers
// ============================================================
import { useState, useEffect, useMemo, memo } from "react";
import { DRIVER_PHOTOS, TEAM_CARS, TEAM_LOGOS, NATIONALITY_TO_FIA, getDriverFaceUrl, getTeamLogo } from "../data/f1MediaAssets2026";
import { DRIVER_PROFILES_2026 } from "../data/driverProfiles2026";
import { TEAM_PERFORMANCE_2026 } from "../data/teamPerformance2026";
import { isDriverBelongingToTeam } from "../data/constructors2026";
import TeamRadioModal from "./TeamRadioModal";
import TeamsPaddockDriverModal from "./TeamsPaddockDriverModal";

const RAW_API = import.meta.env.VITE_API_URL || "";
const API = RAW_API ? (RAW_API.replace(/\/+$/, "").endsWith("/api") ? RAW_API.replace(/\/+$/, "") : `${RAW_API.replace(/\/+$/, "")}/api`) : "";

const STATIC_TEAMS = [
  {
    team: "McLaren",
    full_name: "McLaren Formula 1 Team",
    short_code: "MCL",
    primary_color: "#FF8000",
    secondary_color: "#111116",
    team_principal: "Andrea Stella",
    power_unit: "Mercedes 2026 Spec",
    base_location: "Woking, United Kingdom",
    car_model: "MCL40",
    championships: 9,
    drivers: ["NOR", "PIA"],
    total_budget: 215000000,
    spent: 188600000,
    car_image_url: TEAM_CARS["McLaren"],
    logo_url: TEAM_LOGOS["McLaren"],
  },
  {
    team: "Ferrari",
    full_name: "Scuderia Ferrari HP",
    short_code: "FER",
    primary_color: "#E8002D",
    secondary_color: "#FFF200",
    team_principal: "Fred Vasseur",
    power_unit: "Ferrari 2026 E-Turbo",
    base_location: "Maranello, Italy",
    car_model: "SF-26",
    championships: 16,
    drivers: ["LEC", "HAM"],
    total_budget: 215000000,
    spent: 193500000,
    car_image_url: TEAM_CARS["Ferrari"],
    logo_url: TEAM_LOGOS["Ferrari"],
  },
  {
    team: "Red Bull Racing",
    full_name: "Oracle Red Bull Racing",
    short_code: "RBR",
    primary_color: "#1E41FF",
    secondary_color: "#FF1801",
    team_principal: "Laurent Mekies",
    power_unit: "Red Bull Ford Powertrains",
    base_location: "Milton Keynes, United Kingdom",
    car_model: "RB22",
    championships: 6,
    drivers: ["VER", "HAD"],
    total_budget: 215000000,
    spent: 197200000,
    car_image_url: TEAM_CARS["Red Bull Racing"],
    logo_url: TEAM_LOGOS["Red Bull Racing"],
  },
  {
    team: "Mercedes",
    full_name: "Mercedes-AMG PETRONAS F1 Team",
    short_code: "MER",
    primary_color: "#00D2BE",
    secondary_color: "#C0C0C0",
    team_principal: "Toto Wolff",
    power_unit: "Mercedes 2026 Hybrid",
    base_location: "Brackley, United Kingdom",
    car_model: "W17",
    championships: 8,
    drivers: ["RUS", "ANT"],
    total_budget: 215000000,
    spent: 186700000,
    car_image_url: TEAM_CARS["Mercedes"],
    logo_url: TEAM_LOGOS["Mercedes"],
  },
  {
    team: "Aston Martin",
    full_name: "Aston Martin Aramco F1 Team",
    short_code: "AMR",
    primary_color: "#229971",
    secondary_color: "#CEDC00",
    team_principal: "Adrian Newey",
    power_unit: "Honda 2026 Works Hybrid",
    base_location: "Silverstone, United Kingdom",
    car_model: "AMR26",
    championships: 0,
    drivers: ["ALO", "STR"],
    total_budget: 215000000,
    spent: 182500000,
    car_image_url: TEAM_CARS["Aston Martin"],
    logo_url: TEAM_LOGOS["Aston Martin"],
  },
  {
    team: "Williams",
    full_name: "Williams Racing",
    short_code: "WIL",
    primary_color: "#00A0DE",
    secondary_color: "#041E42",
    team_principal: "James Vowles",
    power_unit: "Mercedes 2026 Customer",
    base_location: "Grove, United Kingdom",
    car_model: "FW48",
    championships: 9,
    drivers: ["ALB", "SAI"],
    total_budget: 215000000,
    spent: 174900000,
    car_image_url: TEAM_CARS["Williams"],
    logo_url: TEAM_LOGOS["Williams"],
  },
  {
    team: "Alpine",
    full_name: "BWT Alpine Formula One Team",
    short_code: "ALP",
    primary_color: "#0090FF",
    secondary_color: "#FF87BC",
    team_principal: "Flavio Briatore / Steve Nielsen",
    power_unit: "Mercedes Customer Spec",
    base_location: "Enstone, United Kingdom",
    car_model: "A526",
    championships: 2,
    drivers: ["GAS", "COL"],
    total_budget: 215000000,
    spent: 169600000,
    car_image_url: TEAM_CARS["Alpine"],
    logo_url: TEAM_LOGOS["Alpine"],
  },
  {
    team: "Haas",
    full_name: "MoneyGram Haas F1 Team",
    short_code: "HAA",
    primary_color: "#B6BABD",
    secondary_color: "#E10600",
    team_principal: "Ayao Komatsu",
    power_unit: "Ferrari 2026 Customer",
    base_location: "Kannapolis, United States",
    car_model: "VF-26",
    championships: 0,
    drivers: ["OCO", "BEA"],
    total_budget: 215000000,
    spent: 164400000,
    car_image_url: TEAM_CARS["Haas"],
    logo_url: TEAM_LOGOS["Haas"],
  },
  {
    team: "RB",
    full_name: "Visa Cash App RB F1 Team",
    short_code: "RBF",
    primary_color: "#6692FF",
    secondary_color: "#FFFFFF",
    team_principal: "Alan Permane",
    power_unit: "Red Bull Ford Powertrains",
    base_location: "Faenza, Italy",
    car_model: "VCARB 03",
    championships: 0,
    drivers: ["LAW", "LIN"],
    total_budget: 215000000,
    spent: 168500000,
    car_image_url: TEAM_CARS["RB"],
    logo_url: TEAM_LOGOS["RB"],
  },
  {
    team: "Audi",
    full_name: "Audi Revolut Formula 1 Team",
    short_code: "AUD",
    primary_color: "#E50027",
    secondary_color: "#1F1F1F",
    team_principal: "Mattia Binotto",
    power_unit: "Audi Works Powertrain 2026",
    base_location: "Hinwil, Switzerland",
    car_model: "R26",
    championships: 0,
    drivers: ["HUL", "BOR"],
    total_budget: 215000000,
    spent: 178400000,
    car_image_url: TEAM_CARS["Audi"],
    logo_url: TEAM_LOGOS["Audi"],
  },
  {
    team: "Cadillac",
    full_name: "Cadillac Formula 1 Team",
    short_code: "CAD",
    primary_color: "#FFC72C",
    secondary_color: "#1C1C1C",
    team_principal: "Marcin Budkowski",
    power_unit: "Ferrari 2026 / Cadillac Turbo",
    base_location: "Fishers, Indiana, USA",
    car_model: "CAD-01",
    championships: 0,
    drivers: ["PER", "BOT"],
    total_budget: 215000000,
    spent: 163100000,
    car_image_url: TEAM_CARS["Cadillac"],
    logo_url: TEAM_LOGOS["Cadillac"],
  },
];

const STATIC_DRIVERS = [
  { name: "Lando Norris",      code: "NOR", number: 1,  team: "McLaren",         nationality: "British",      flag: "🇬🇧", base_pace: 83.6, tire_mgmt_rating: 91, wins: 10,  podiums: 43, points: 1430,   championships: 1, photo_url: DRIVER_PHOTOS["NOR"] },
  { name: "Oscar Piastri",     code: "PIA", number: 81, team: "McLaren",         nationality: "Australian",   flag: "🇦🇺", base_pace: 83.9, tire_mgmt_rating: 87, wins: 9,   podiums: 25, points: 799,    championships: 0, photo_url: DRIVER_PHOTOS["PIA"] },
  { name: "Charles Leclerc",   code: "LEC", number: 16, team: "Ferrari",         nationality: "Monegasque",   flag: "🇲🇨", base_pace: 83.7, tire_mgmt_rating: 88, wins: 8,   podiums: 50, points: 1672,   championships: 0, photo_url: DRIVER_PHOTOS["LEC"] },
  { name: "Lewis Hamilton",    code: "HAM", number: 44, team: "Ferrari",         nationality: "British",      flag: "🇬🇧", base_pace: 83.9, tire_mgmt_rating: 93, wins: 105, podiums: 201,points: 4984.5, championships: 7, photo_url: DRIVER_PHOTOS["HAM"] },
  { name: "Max Verstappen",    code: "VER", number: 3,  team: "Red Bull Racing", nationality: "Dutch",        flag: "🇳🇱", base_pace: 83.5, tire_mgmt_rating: 95, wins: 71,  podiums: 127,points: 3435.5, championships: 4, photo_url: DRIVER_PHOTOS["VER"] },
  { name: "Isack Hadjar",      code: "HAD", number: 6,  team: "Red Bull Racing", nationality: "French",       flag: "🇫🇷", base_pace: 84.3, tire_mgmt_rating: 79, wins: 0,   podiums: 1,  points: 51,     championships: 0, photo_url: DRIVER_PHOTOS["HAD"] },
  { name: "George Russell",    code: "RUS", number: 63, team: "Mercedes",        nationality: "British",      flag: "🇬🇧", base_pace: 83.8, tire_mgmt_rating: 89, wins: 5,   podiums: 24, points: 960,    championships: 0, photo_url: DRIVER_PHOTOS["RUS"] },
  { name: "Andrea Kimi Antonelli", code: "ANT", number: 12, team: "Mercedes",   nationality: "Italian",      flag: "🇮🇹", base_pace: 84.4, tire_mgmt_rating: 78, wins: 0,   podiums: 2,  points: 150,    championships: 0, photo_url: DRIVER_PHOTOS["ANT"] },
  { name: "Fernando Alonso",   code: "ALO", number: 14, team: "Aston Martin",    nationality: "Spanish",      flag: "🇪🇸", base_pace: 84.2, tire_mgmt_rating: 95, wins: 32,  podiums: 106,points: 2385,   championships: 2, photo_url: DRIVER_PHOTOS["ALO"] },
  { name: "Lance Stroll",      code: "STR", number: 18, team: "Aston Martin",    nationality: "Canadian",     flag: "🇨🇦", base_pace: 85.0, tire_mgmt_rating: 76, wins: 0,   podiums: 3,  points: 301,    championships: 0, photo_url: DRIVER_PHOTOS["STR"] },
  { name: "Alexander Albon",   code: "ALB", number: 23, team: "Williams",        nationality: "Thai",         flag: "🇹🇭", base_pace: 84.4, tire_mgmt_rating: 82, wins: 0,   podiums: 2,  points: 313,    championships: 0, photo_url: DRIVER_PHOTOS["ALB"] },
  { name: "Carlos Sainz Jr.",  code: "SAI", number: 55, team: "Williams",        nationality: "Spanish",      flag: "🇪🇸", base_pace: 84.1, tire_mgmt_rating: 89, wins: 4,   podiums: 27, points: 1286.5, championships: 0, photo_url: DRIVER_PHOTOS["SAI"] },
  { name: "Liam Lawson",       code: "LAW", number: 30, team: "RB",              nationality: "New Zealander",flag: "🇳🇿", base_pace: 84.5, tire_mgmt_rating: 80, wins: 0,   podiums: 0,  points: 42,     championships: 0, photo_url: DRIVER_PHOTOS["LAW"] },
  { name: "Arvid Lindblad",    code: "LIN", number: 41, team: "RB",              nationality: "British",      flag: "🇬🇧", base_pace: 84.8, tire_mgmt_rating: 75, wins: 0,   podiums: 0,  points: 0,      championships: 0, photo_url: DRIVER_PHOTOS["LIN"] },
  { name: "Pierre Gasly",      code: "GAS", number: 10, team: "Alpine",          nationality: "French",       flag: "🇫🇷", base_pace: 84.5, tire_mgmt_rating: 83, wins: 1,   podiums: 5,  points: 456,    championships: 0, photo_url: DRIVER_PHOTOS["GAS"] },
  { name: "Franco Colapinto",  code: "COL", number: 43, team: "Alpine",          nationality: "Argentine",    flag: "🇦🇷", base_pace: 84.7, tire_mgmt_rating: 77, wins: 0,   podiums: 0,  points: 5,      championships: 0, photo_url: DRIVER_PHOTOS["COL"] },
  { name: "Esteban Ocon",      code: "OCO", number: 31, team: "Haas",            nationality: "French",       flag: "🇫🇷", base_pace: 84.6, tire_mgmt_rating: 81, wins: 1,   podiums: 4,  points: 460,    championships: 0, photo_url: DRIVER_PHOTOS["OCO"] },
  { name: "Oliver Bearman",    code: "BEA", number: 87, team: "Haas",            nationality: "British",      flag: "🇬🇧", base_pace: 84.7, tire_mgmt_rating: 78, wins: 0,   podiums: 0,  points: 48,     championships: 0, photo_url: DRIVER_PHOTOS["BEA"] },
  { name: "Nico Hülkenberg",   code: "HUL", number: 27, team: "Audi",            nationality: "German",       flag: "🇩🇪", base_pace: 84.6, tire_mgmt_rating: 84, wins: 0,   podiums: 0,  points: 581,    championships: 0, photo_url: DRIVER_PHOTOS["HUL"] },
  { name: "Gabriel Bortoleto", code: "BOR", number: 5,  team: "Audi",            nationality: "Brazilian",    flag: "🇧🇷", base_pace: 84.9, tire_mgmt_rating: 76, wins: 0,   podiums: 0,  points: 19,     championships: 0, photo_url: DRIVER_PHOTOS["BOR"] },
  { name: "Sergio Pérez",      code: "PER", number: 11, team: "Cadillac",        nationality: "Mexican",      flag: "🇲🇽", base_pace: 84.4, tire_mgmt_rating: 90, wins: 6,   podiums: 39, points: 1638,   championships: 0, photo_url: DRIVER_PHOTOS["PER"] },
  { name: "Valtteri Bottas",   code: "BOT", number: 77, team: "Cadillac",        nationality: "Finnish",      flag: "🇫🇮", base_pace: 84.3, tire_mgmt_rating: 88, wins: 10,  podiums: 67, points: 1797,   championships: 0, photo_url: DRIVER_PHOTOS["BOT"] },
];

const CONSTRUCTOR_RANK_ORDER = {
  "McLaren": 1,
  "Ferrari": 2,
  "Red Bull Racing": 3,
  "Mercedes": 4,
  "Aston Martin": 5,
  "Williams": 6,
  "RB": 7,
  "Racing Bulls": 7,
  "Alpine": 8,
  "Haas": 9,
  "Audi": 10,
  "Cadillac": 11,
};

const TEAM_TECH_DATA = {
  McLaren: {
    rank: 1,
    reigningChampion: true,
    chassis: "MCL40",
    powerOutput: "1,040+ HP Hybrid",
    techDirector: "Rob Marshall & Peter Prodromou",
    engineSpec: "Mercedes-AMG 2026 Works MGU-K (350kW)",
    aeroFeature: "Active Rear Wing + Dynamic Front Flaps (X/Z Mode)",
    fuelPartner: "bp / Castrol 100% Sustainable Blend",
    headquarters: "Woking, Surrey, UK",
    flag: "🇬🇧",
  },
  Ferrari: {
    rank: 2,
    chassis: "SF-26",
    powerOutput: "1,050+ HP Hybrid",
    techDirector: "Loïc Serra",
    engineSpec: "Scuderia Ferrari 067/1 Turbo-Hybrid",
    aeroFeature: "Scuderia Adaptive Vortex Tunnel Floor",
    fuelPartner: "Shell 100% Sustainable Bio-E-Fuel",
    headquarters: "Maranello, Emilia-Romagna, Italy",
    flag: "🇮🇹",
  },
  "Red Bull Racing": {
    rank: 3,
    chassis: "RB22",
    powerOutput: "1,045+ HP Hybrid",
    techDirector: "Pierre Waché",
    engineSpec: "Red Bull Ford Powertrains 2026 Gen-1",
    aeroFeature: "Oracle Active Venturi Strakes (X/Z Mode)",
    fuelPartner: "ExxonMobil Synergy Race Fuel",
    headquarters: "Milton Keynes, UK",
    flag: "🇬🇧",
  },
  Mercedes: {
    rank: 4,
    chassis: "W17",
    powerOutput: "1,040+ HP Hybrid",
    techDirector: "James Allison",
    engineSpec: "Mercedes-AMG F1 M17 E Performance",
    aeroFeature: "PETRONAS Low-Drag Active Wing System",
    fuelPartner: "PETRONAS Syntium Sustainable Fuel",
    headquarters: "Brackley, Northamptonshire, UK",
    flag: "🇬🇧",
  },
  "Aston Martin": {
    rank: 5,
    chassis: "AMR26",
    powerOutput: "1,035+ HP Hybrid",
    techDirector: "Enrico Cardile / Dan Fallows",
    engineSpec: "Honda Works RA626H Turbo-Hybrid",
    aeroFeature: "Aramco High-Efficiency Active Beam Wing",
    fuelPartner: "Aramco 100% Synthetic Fuel",
    headquarters: "Silverstone, UK",
    flag: "🇬🇧",
  },
  Alpine: {
    rank: 8,
    chassis: "A526",
    powerOutput: "1,030+ HP Hybrid",
    techDirector: "David Sanchez",
    engineSpec: "Mercedes Customer High-Efficiency PU",
    aeroFeature: "BWT Streamlined Active Aero Package",
    fuelPartner: "bp Sustainable Racing Fuel",
    headquarters: "Enstone, Oxfordshire, UK",
    flag: "🇬🇧",
  },
  Haas: {
    rank: 9,
    chassis: "VF-26",
    powerOutput: "1,030+ HP Hybrid",
    techDirector: "Andrea De Zordo",
    engineSpec: "Ferrari 067/1 Customer Turbo-Hybrid",
    aeroFeature: "MoneyGram High-Downforce Active Flaps",
    fuelPartner: "Shell 100% Sustainable Fuel",
    headquarters: "Kannapolis, North Carolina, USA",
    flag: "🇺🇸",
  },
  Williams: {
    rank: 6,
    chassis: "FW48",
    powerOutput: "1,035+ HP Hybrid",
    techDirector: "Pat Fry",
    engineSpec: "Mercedes-AMG F1 Customer Hybrid",
    aeroFeature: "Grove Active Drag Reduction Trim",
    fuelPartner: "Gulf Oil / Sustainable Blend",
    headquarters: "Grove, Oxfordshire, UK",
    flag: "🇬🇧",
  },
  RB: {
    rank: 7,
    chassis: "VCARB 03",
    powerOutput: "1,030+ HP Hybrid",
    techDirector: "Jody Egginton",
    engineSpec: "Red Bull Ford Powertrains Customer",
    aeroFeature: "Faenza High-Agility Active Wing Endplates",
    fuelPartner: "ExxonMobil Sustainable Racing Blend",
    headquarters: "Faenza, Emilia-Romagna, Italy",
    flag: "🇮🇹",
  },
  Audi: {
    rank: 10,
    chassis: "R26",
    powerOutput: "1,025+ HP Hybrid",
    techDirector: "Mattia Binotto & Stefan Strähnz",
    engineSpec: "Audi Works Formula Powertrain Neuburg",
    aeroFeature: "Ingolstadt Ultra-Low Drag Active Profiling",
    fuelPartner: "bp 100% Sustainable Fuel",
    headquarters: "Hinwil, Switzerland / Neuburg, Germany",
    flag: "🇨🇭",
  },
  Cadillac: {
    rank: 11,
    isNewEntry: true,
    chassis: "CAD-01",
    powerOutput: "1,025+ HP Hybrid",
    techDirector: "Nick Chester",
    engineSpec: "Ferrari / Cadillac Customer Turbo-Hybrid",
    aeroFeature: "Andretti All-American Dynamic Flow Control",
    fuelPartner: "Sunoco / Shell Sustainable Blend",
    headquarters: "Fishers, Indiana & Silverstone, UK",
    flag: "🇺🇸",
  },
};

function TeamsPaddock() {
  const [viewMode, setViewMode] = useState("teams"); // 'teams' | 'drivers' | 'dossier'
  const [teams, setTeams] = useState(STATIC_TEAMS);
  const [drivers, setDrivers] = useState(STATIC_DRIVERS);
  const [selectedTeamCode, setSelectedTeamCode] = useState("McLaren");
  const [activeDriverModal, setActiveDriverModal] = useState(null); // driver object or code
  const [radioModalDriver, setRadioModalDriver] = useState(null); // driver code or 'ALL'

  // Filter & Sorting state for Teams
  const [teamSearch, setTeamSearch] = useState("");
  const [teamSortMode, setTeamSortMode] = useState("rank"); // 'rank' | 'budget' | 'alpha'
  const [teamFilterPU, setTeamFilterPU] = useState("all"); // 'all' | 'mercedes' | 'ferrari' | 'redbull' | 'honda' | 'audi'

  // Filter & Sorting state for Drivers
  const [driverSearch, setDriverSearch] = useState("");
  const [driverSortMode, setDriverSortMode] = useState("points"); // 'points' | 'wins' | 'number' | 'rating' | 'name'
  const [driverFilterCategory, setDriverFilterCategory] = useState("all"); // 'all' | 'champions' | 'rookies' | 'winners'
  const [driverFilterTeam, setDriverFilterTeam] = useState("all");

  useEffect(() => {
    if (!API) return;
    // Fetch live teams and drivers when optional backend API is configured
    fetch(`${API}/budget`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.data && res.data.length > 0) {
          // Sort teams by official championship rank order by default
          const sorted = [...res.data].sort(
            (a, b) => (CONSTRUCTOR_RANK_ORDER[a.team] || 99) - (CONSTRUCTOR_RANK_ORDER[b.team] || 99)
          );
          setTeams(sorted);
        }
      })
      .catch(() => {});

    fetch(`${API}/drivers`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.data && res.data.length > 0) {
          const sorted = [...res.data].sort((a, b) => (b.points || 0) - (a.points || 0));
          setDrivers(sorted);
        }
      })
      .catch(() => {});
  }, []);

  const currentTeam = teams.find(
    (t) => t.team.toLowerCase() === selectedTeamCode.toLowerCase()
  ) || teams[0];

  // Helper to get driver image
  const getDriverPhoto = (code) => {
    return DRIVER_PHOTOS[code] || "";
  };

  // Helper to get car image
  const getTeamCar = (teamName) => {
    return TEAM_CARS[teamName] || "";
  };

  // Robust matching: match by driver codes in currentTeam.drivers, or team name / aliases
  const teamDrivers = drivers.filter((d) => {
    if (currentTeam?.drivers && Array.isArray(currentTeam.drivers) && currentTeam.drivers.includes(d.code)) {
      return true;
    }
    const tName = (currentTeam?.team || "").toLowerCase();
    const dTeam = (d.team || "").toLowerCase();
    if (dTeam === tName) return true;
    if ((tName === "rb" || tName.includes("bulls")) && (dTeam === "rb" || dTeam.includes("bulls")) && !tName.includes("racing") && !dTeam.includes("racing")) return true;
    if ((tName === "rb" || tName.includes("racing bulls")) && (dTeam === "rb" || dTeam.includes("racing bulls"))) return true;
    if ((tName === "red bull" || tName === "red bull racing") && (dTeam === "red bull" || dTeam === "red bull racing")) return true;
    return false;
  });

  // Filtered & Sorted Teams
  const processedTeams = useMemo(() => {
    let list = [...teams];
    if (teamSearch.trim()) {
      const q = teamSearch.toLowerCase().trim();
      list = list.filter((t) => {
        const tech = TEAM_TECH_DATA[t.team] || {};
        return (
          t.team.toLowerCase().includes(q) ||
          (t.full_name && t.full_name.toLowerCase().includes(q)) ||
          (t.power_unit && t.power_unit.toLowerCase().includes(q)) ||
          (t.base_location && t.base_location.toLowerCase().includes(q)) ||
          (tech.techDirector && tech.techDirector.toLowerCase().includes(q)) ||
          (t.car_model && t.car_model.toLowerCase().includes(q))
        );
      });
    }
    if (teamFilterPU !== "all") {
      list = list.filter((t) => {
        const pu = (t.power_unit || "").toLowerCase();
        const tName = t.team.toLowerCase();
        if (teamFilterPU === "mercedes") return pu.includes("mercedes") || tName === "mercedes" || tName === "mclaren" || tName === "williams" || tName === "alpine";
        if (teamFilterPU === "ferrari") return pu.includes("ferrari") || tName === "ferrari" || tName === "haas" || tName === "cadillac";
        if (teamFilterPU === "redbull") return pu.includes("red bull") || pu.includes("ford") || tName.includes("red bull") || tName === "rb";
        if (teamFilterPU === "honda") return pu.includes("honda") || tName.includes("aston");
        if (teamFilterPU === "audi") return pu.includes("audi") || tName === "audi";
        return true;
      });
    }
    if (teamSortMode === "rank") {
      list.sort((a, b) => (CONSTRUCTOR_RANK_ORDER[a.team] || 99) - (CONSTRUCTOR_RANK_ORDER[b.team] || 99));
    } else if (teamSortMode === "budget") {
      list.sort((a, b) => (b.spent || 0) - (a.spent || 0));
    } else if (teamSortMode === "alpha") {
      list.sort((a, b) => a.team.localeCompare(b.team));
    }
    return list;
  }, [teams, teamSearch, teamFilterPU, teamSortMode]);

  // Filtered & Sorted Drivers
  const processedDrivers = useMemo(() => {
    let list = [...drivers];
    if (driverSearch.trim()) {
      const q = driverSearch.toLowerCase().trim();
      list = list.filter((d) => 
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.team.toLowerCase().includes(q) ||
        String(d.number).includes(q) ||
        (d.nationality && d.nationality.toLowerCase().includes(q))
      );
    }
    if (driverFilterCategory === "champions") {
      list = list.filter((d) => (d.championships || 0) > 0 || (DRIVER_PROFILES_2026[d.code]?.championships || 0) > 0);
    } else if (driverFilterCategory === "rookies") {
      list = list.filter((d) => ["ANT", "HAD", "LIN", "BOR", "COL", "BEA"].includes(d.code));
    } else if (driverFilterCategory === "winners") {
      list = list.filter((d) => (d.wins || DRIVER_PROFILES_2026[d.code]?.wins || 0) > 0);
    }
    if (driverFilterTeam !== "all") {
      list = list.filter((d) => isDriverBelongingToTeam(d, driverFilterTeam));
    }
    if (driverSortMode === "points") {
      list.sort((a, b) => (b.points || DRIVER_PROFILES_2026[b.code]?.career_points || 0) - (a.points || DRIVER_PROFILES_2026[a.code]?.career_points || 0));
    } else if (driverSortMode === "wins") {
      list.sort((a, b) => (b.wins || DRIVER_PROFILES_2026[b.code]?.wins || 0) - (a.wins || DRIVER_PROFILES_2026[a.code]?.wins || 0));
    } else if (driverSortMode === "number") {
      list.sort((a, b) => (a.number || 0) - (b.number || 0));
    } else if (driverSortMode === "rating") {
      list.sort((a, b) => {
        const profA = DRIVER_PROFILES_2026[a.code]?.telemetry_ratings || { pace: 85, qualifying: 85, racecraft: 85, tire_mgmt: 85 };
        const profB = DRIVER_PROFILES_2026[b.code]?.telemetry_ratings || { pace: 85, qualifying: 85, racecraft: 85, tire_mgmt: 85 };
        const ovrA = (profA.pace + profA.qualifying + profA.racecraft + profA.tire_mgmt) / 4;
        const ovrB = (profB.pace + profB.qualifying + profB.racecraft + profB.tire_mgmt) / 4;
        return ovrB - ovrA;
      });
    } else if (driverSortMode === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [drivers, driverSearch, driverSortMode, driverFilterCategory, driverFilterTeam]);

  return (
    <div className="paddock-workspace" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <style>{`
        @keyframes pulseBeacon {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      {/* ════════ TIER 1: UNIFIED PADDOCK MISSION GANTRY DECK ════════ */}
      <div
        className="paddock-hero"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          background: "linear-gradient(180deg, rgba(20, 24, 38, 0.98) 0%, rgba(10, 13, 22, 0.98) 100%)",
          borderTop: "3px solid var(--neon-red)",
          borderRight: "1px solid rgba(255, 255, 255, 0.12)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
          borderLeft: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: "10px",
          padding: "8px 16px",
          boxShadow: "0 6px 24px rgba(0, 0, 0, 0.7), 0 0 16px rgba(232, 0, 45, 0.15)",
          flexWrap: "wrap",
          minHeight: "50px",
          boxSizing: "border-box",
        }}
      >
        {/* Left: Brand Badge, Title & FIA Spec Micro-Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <div
            style={{
              background: "linear-gradient(135deg, var(--neon-red), #b3001e)",
              color: "#ffffff",
              padding: "4px 10px",
              borderRadius: "5px",
              fontFamily: "'Orbitron', monospace",
              fontSize: "0.70rem",
              fontWeight: "900",
              letterSpacing: "0.08em",
              boxShadow: "0 0 12px rgba(232, 0, 45, 0.6)",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#fff", animation: "pulseBeacon 2s infinite" }} />
            FIA F1 2026
          </div>

          <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
            <span
              style={{
                fontFamily: "'Orbitron', monospace",
                fontSize: "1.02rem",
                fontWeight: "900",
                color: "#ffffff",
                letterSpacing: "0.05em",
                textShadow: "0 0 12px rgba(255, 255, 255, 0.2)",
              }}
            >
              PADDOCK & CONSTRUCTORS
            </span>
            <span
              style={{
                fontSize: "0.64rem",
                fontFamily: "'Orbitron', monospace",
                color: "var(--neon-cyan)",
                background: "rgba(0, 210, 190, 0.12)",
                padding: "2px 8px",
                borderRadius: "4px",
                border: "1px solid rgba(0, 210, 190, 0.3)",
                fontWeight: "800",
              }}
            >
              11 TEAMS · 22 DRIVERS
            </span>
          </div>

          {/* Technical formula beacon */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "0.62rem",
              fontFamily: "'Orbitron', monospace",
              color: "#d0d6e6",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              padding: "3px 10px",
              borderRadius: "5px",
            }}
          >
            <span style={{ color: "var(--neon-cyan)" }}>⚡ 350kW MGU-K</span>
            <span>·</span>
            <span style={{ color: "#38bdf8" }}>🌀 ACTIVE AERO</span>
            <span>·</span>
            <span style={{ color: "var(--neon-green)", fontWeight: "800" }}>💰 $135.0M COST CAP</span>
          </div>
        </div>

        {/* Right: 4-Tab View Switcher */}
        <div
          className="paddock-view-switcher"
          style={{
            display: "flex",
            background: "rgba(0, 0, 0, 0.5)",
            padding: "3px",
            borderRadius: "7px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            gap: "3px",
          }}
        >
          {[
            { id: "teams", icon: "🏎️", label: "3D SHOWROOM" },
            { id: "drivers", icon: "👤", label: "22 DRIVERS" },
            { id: "ratings", icon: "📊", label: "TECH RATINGS" },
            { id: "dossier", icon: "🛠️", label: "PIT DOSSIER" },
          ].map((tab) => {
            const isActive = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setViewMode(tab.id)}
                aria-pressed={isActive}
                aria-label={`Open ${tab.label} view`}
                style={{
                  background: isActive
                    ? "linear-gradient(135deg, rgba(232,0,45,0.95) 0%, rgba(180,0,30,0.98) 100%)"
                    : "transparent",
                  color: isActive ? "#ffffff" : "var(--text-secondary)",
                  border: "none",
                  padding: "5px 12px",
                  borderRadius: "5px",
                  fontFamily: "'Orbitron', monospace",
                  fontSize: "0.68rem",
                  fontWeight: "800",
                  cursor: "pointer",
                  boxShadow: isActive ? "0 0 14px rgba(232,0,45,0.5)" : "none",
                  transition: "all 0.15s ease",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ════════ TIER 2: CONTEXTUAL CONTROL & FILTER DECK ════════ */}
      <div
        className="paddock-controls"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          background: "linear-gradient(180deg, rgba(14, 18, 30, 0.95) 0%, rgba(9, 12, 20, 0.98) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "10px",
          padding: "10px 14px",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.4)",
          boxSizing: "border-box",
        }}
      >
        {/* VIEW 1: TEAMS CONTROLS */}
        {viewMode === "teams" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {/* Upper Deck: Search + Constructor Counter */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "rgba(0, 0, 0, 0.5)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  flex: "1 1 280px",
                  maxWidth: "460px",
                }}
              >
                <span style={{ fontSize: "0.85rem", opacity: 0.7 }}>🔍</span>
                <input
                  type="text"
                  value={teamSearch}
                  onChange={(e) => setTeamSearch(e.target.value)}
                  aria-label="Search Formula 1 constructors"
                  placeholder="Search 11 constructors by name, engine, base, principal..."
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    color: "#ffffff",
                    fontSize: "0.80rem",
                    fontFamily: "'Rajdhani', sans-serif",
                    fontWeight: "600",
                    outline: "none",
                  }}
                />
                {teamSearch && (
                  <button
                    onClick={() => setTeamSearch("")}
                    aria-label="Clear constructor search"
                    style={{ background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer", fontSize: "0.85rem", padding: "0 4px" }}
                  >
                    ✕
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.64rem",
                  fontFamily: "'Orbitron', monospace",
                  color: "var(--neon-green)",
                  background: "rgba(0, 204, 68, 0.12)",
                  border: "1px solid rgba(0, 204, 68, 0.3)",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontWeight: "800",
                }}
              >
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--neon-green)", boxShadow: "0 0 8px var(--neon-green)" }} />
                <span>{processedTeams.length} CONSTRUCTORS</span>
              </div>
            </div>

            {/* Lower Deck: Power Unit Supplier Chips & Sort Chips */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
                borderTop: "1px solid rgba(255, 255, 255, 0.05)",
                paddingTop: "8px",
              }}
            >
              <div style={{ display: "flex", gap: "5px", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.66rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", fontWeight: "700" }}>
                  POWER UNIT:
                </span>
                {[
                  { id: "all", label: "ALL (11)" },
                  { id: "mercedes", label: "MERCEDES (4)" },
                  { id: "ferrari", label: "FERRARI (3)" },
                  { id: "redbull", label: "RB-FORD (2)" },
                  { id: "honda", label: "HONDA (1)" },
                  { id: "audi", label: "AUDI (1)" },
                ].map((f) => {
                  const isAct = teamFilterPU === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setTeamFilterPU(f.id)}
                      aria-pressed={isAct}
                      style={{
                        background: isAct ? "rgba(232,0,45,0.25)" : "rgba(255,255,255,0.04)",
                        color: isAct ? "var(--neon-red)" : "var(--text-secondary)",
                        border: `1px solid ${isAct ? "var(--neon-red)" : "rgba(255,255,255,0.08)"}`,
                        borderRadius: "5px",
                        padding: "3px 8px",
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.64rem",
                        fontWeight: "700",
                        cursor: "pointer",
                        transition: "all 0.12s ease",
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", gap: "5px", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.66rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", fontWeight: "700" }}>
                  SORT:
                </span>
                {[
                  { id: "rank", label: "🏆 RANK" },
                  { id: "budget", label: "💰 BUDGET" },
                  { id: "alpha", label: "🔤 A-Z" },
                ].map((s) => {
                  const isSort = teamSortMode === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setTeamSortMode(s.id)}
                      aria-pressed={isSort}
                      style={{
                        background: isSort ? "rgba(0,210,190,0.18)" : "rgba(255,255,255,0.04)",
                        color: isSort ? "var(--neon-cyan)" : "var(--text-secondary)",
                        border: `1px solid ${isSort ? "var(--neon-cyan)" : "rgba(255,255,255,0.08)"}`,
                        borderRadius: "5px",
                        padding: "3px 8px",
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.64rem",
                        fontWeight: "700",
                        cursor: "pointer",
                        transition: "all 0.12s ease",
                      }}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: DRIVERS CONTROLS */}
        {viewMode === "drivers" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {/* Upper Deck: Search + Quick Category Switcher + Pilot Counter */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              {/* Search Bar with Icon and Clear */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "rgba(0, 0, 0, 0.5)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  flex: "1 1 280px",
                  maxWidth: "440px",
                  transition: "border-color 0.15s ease",
                }}
              >
                <span style={{ fontSize: "0.85rem", opacity: 0.7 }}>🔍</span>
                <input
                  type="text"
                  value={driverSearch}
                  onChange={(e) => setDriverSearch(e.target.value)}
                  aria-label="Search Formula 1 drivers"
                  placeholder="Search 22 drivers by name, team, code, #number..."
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    color: "#ffffff",
                    fontSize: "0.80rem",
                    fontFamily: "'Rajdhani', sans-serif",
                    fontWeight: "600",
                    outline: "none",
                  }}
                />
                {driverSearch && (
                  <button
                    onClick={() => setDriverSearch("")}
                    aria-label="Clear driver search"
                    style={{ background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer", fontSize: "0.85rem", padding: "0 4px" }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Segmented Category Filter Pills */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  background: "rgba(0, 0, 0, 0.4)",
                  padding: "3px 4px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  flexWrap: "wrap",
                }}
              >
                {[
                  { id: "all", label: `ALL GRID (${drivers.length})` },
                  { id: "champions", label: `👑 CHAMPIONS (${drivers.filter((d) => (d.championships || DRIVER_PROFILES_2026[d.code]?.championships || 0) > 0).length})` },
                  { id: "winners", label: `⚡ GP WINNERS (${drivers.filter((d) => (d.wins || DRIVER_PROFILES_2026[d.code]?.wins || 0) > 0).length})` },
                  { id: "rookies", label: `⭐ ROOKIES (${drivers.filter((d) => ["ANT", "HAD", "LIN", "BOR", "COL", "BEA"].includes(d.code)).length})` },
                ].map((f) => {
                  const isAct = driverFilterCategory === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setDriverFilterCategory(f.id)}
                      aria-pressed={isAct}
                      style={{
                        background: isAct ? "rgba(232, 0, 45, 0.25)" : "transparent",
                        color: isAct ? "#ffffff" : "var(--text-secondary)",
                        border: isAct ? "1px solid var(--neon-red)" : "1px solid transparent",
                        borderRadius: "6px",
                        padding: "5px 10px",
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.66rem",
                        fontWeight: "800",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        boxShadow: isAct ? "0 0 10px rgba(232, 0, 45, 0.35)" : "none",
                        letterSpacing: "0.03em",
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Drivers Status Badge */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.64rem",
                  fontFamily: "'Orbitron', monospace",
                  color: "var(--neon-cyan)",
                  background: "rgba(0, 210, 190, 0.12)",
                  border: "1px solid rgba(0, 210, 190, 0.3)",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontWeight: "800",
                  letterSpacing: "0.04em",
                }}
              >
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--neon-cyan)", boxShadow: "0 0 8px var(--neon-cyan)" }} />
                <span>{processedDrivers.length} PILOTS ACTIVE</span>
              </div>
            </div>

            {/* Lower Deck: Team Selector Dropdown & Sorting Chips */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
                borderTop: "1px solid rgba(255, 255, 255, 0.05)",
                paddingTop: "8px",
              }}
            >
              {/* Left: Team Filter */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "0.66rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", fontWeight: "700" }}>
                  TEAM:
                </span>
                <select
                  id="driver-team-filter"
                  aria-label="Filter drivers by constructor"
                  value={driverFilterTeam}
                  onChange={(e) => setDriverFilterTeam(e.target.value)}
                  style={{
                    background: "rgba(0, 0, 0, 0.6)",
                    color: "#ffffff",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    fontFamily: "'Rajdhani', sans-serif",
                    fontSize: "0.80rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    outline: "none",
                  }}
                >
                  <option value="all">All 11 Teams</option>
                  {teams.map((team) => (
                    <option key={team.team} value={team.team}>
                      {team.team}
                    </option>
                  ))}
                </select>
              </div>

              {/* Right: Sort By Pills */}
              <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.66rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", fontWeight: "700", marginRight: "2px" }}>
                  SORT BY:
                </span>
                {[
                  { id: "points", label: "📊 STANDINGS" },
                  { id: "rating", label: "🛡️ RATING" },
                  { id: "wins", label: "🏆 WINS" },
                  { id: "number", label: "🔢 CAR #" },
                  { id: "name", label: "🔤 A-Z" },
                ].map((s) => {
                  const isSort = driverSortMode === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setDriverSortMode(s.id)}
                      aria-pressed={isSort}
                      style={{
                        background: isSort ? "rgba(0, 210, 190, 0.18)" : "rgba(255, 255, 255, 0.04)",
                        color: isSort ? "var(--neon-cyan)" : "var(--text-secondary)",
                        border: `1px solid ${isSort ? "var(--neon-cyan)" : "rgba(255, 255, 255, 0.08)"}`,
                        borderRadius: "5px",
                        padding: "3px 9px",
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.64rem",
                        fontWeight: "700",
                        cursor: "pointer",
                        transition: "all 0.12s ease",
                        boxShadow: isSort ? "0 0 10px rgba(0, 210, 190, 0.25)" : "none",
                      }}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: RATINGS CONTROLS */}
        {viewMode === "ratings" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.68rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-red)", fontWeight: "800" }}>
                ⚡ 2026 TECHNICAL RATINGS
              </span>
              <span style={{ fontSize: "0.66rem", color: "var(--text-secondary)", fontFamily: "'Rajdhani', sans-serif" }}>
                Team-by-team Aero Efficiency, 350kW MGU-K PU, Pit Stop & V-Max Metrics
              </span>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-cyan)", background: "rgba(0,210,190,0.1)", border: "1px solid rgba(0,210,190,0.25)", padding: "2px 8px", borderRadius: "3px" }}>
                #1 MCLAREN · AERO BENCHMARK (97/100)
              </span>
              <span style={{ fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-yellow)", background: "rgba(255,221,0,0.1)", border: "1px solid rgba(255,221,0,0.25)", padding: "2px 8px", borderRadius: "3px" }}>
                1.96s · FASTEST PIT STOP (RBR)
              </span>
              <span style={{ fontSize: "0.60rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-green)", background: "rgba(0,204,68,0.12)", border: "1px solid rgba(0,204,68,0.3)", padding: "2px 6px", borderRadius: "3px", fontWeight: "700" }}>
                11 CONSTRUCTORS
              </span>
            </div>
          </>
        )}

        {/* VIEW 4: PIT DOSSIER CONTROLS */}
        {viewMode === "dossier" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", overflowX: "auto", paddingBottom: "2px" }}>
              <span style={{ fontSize: "0.66rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", whiteSpace: "nowrap" }}>
                SELECT TEAM:
              </span>
              {teams.map((t) => {
                const isSel = t.team.toLowerCase() === selectedTeamCode.toLowerCase();
                const col = t.primary_color || "var(--neon-red)";
                return (
                  <button
                    key={t.team}
                    onClick={() => setSelectedTeamCode(t.team)}
                    style={{
                      background: isSel ? col : "rgba(255,255,255,0.05)",
                      color: isSel ? "#ffffff" : "var(--text-secondary)",
                      border: `1px solid ${isSel ? col : "rgba(255,255,255,0.1)"}`,
                      borderRadius: "3px",
                      padding: "2px 7px",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "0.62rem",
                      fontWeight: "800",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "all 0.12s ease",
                    }}
                  >
                    {t.short_code || t.team.slice(0, 3).toUpperCase()}
                  </button>
                );
              })}
            </div>
            <span style={{ fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-cyan)", background: "rgba(0,210,190,0.12)", border: "1px solid rgba(0,210,190,0.3)", padding: "2px 8px", borderRadius: "3px", whiteSpace: "nowrap", fontWeight: "800" }}>
              ACTIVE: {selectedTeamCode.toUpperCase()}
            </span>
          </>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MODE 1: ALL 11 TEAMS & OFFICIAL CARS (2026 Paddock Showroom)
          ══════════════════════════════════════════════════════════════ */}
      {viewMode === "teams" && (
        <div className="constructors-showroom" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

          {/* 11 Constructors Showroom Cards Grid */}
          <div className="constructors-garage-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: "22px" }}>
            {processedTeams.map((t) => {
              const color = t.primary_color || "var(--neon-red)";
              const carImg = t.car_image_url || getTeamCar(t.team);
              const logoImg = getTeamLogo(t.team) || t.logo_url;
              const tech = TEAM_TECH_DATA[t.team] || {};
              const perf = TEAM_PERFORMANCE_2026[t.team] || {};
              const officialRank = tech.rank || CONSTRUCTOR_RANK_ORDER[t.team] || 99;
              // Ensure we always have the 2 official drivers for this team
              const rawDriverList = drivers.filter(
                (d) => (t.drivers && t.drivers.includes(d.code)) || d.team.toLowerCase() === t.team.toLowerCase()
              );
              const teamDriverList = rawDriverList.length >= 2 ? rawDriverList : (
                (t.drivers || []).map(code => {
                  const found = STATIC_DRIVERS.find(sd => sd.code === code);
                  if (found) return found;
                  const prof = DRIVER_PROFILES_2026[code];
                  return {
                    code,
                    name: prof?.full_name || code,
                    number: prof?.number || 0,
                    points: prof?.career_points || 0,
                    nationality: prof?.nationality || "FIA",
                    flag: prof?.country_code || "🏁",
                    photo_url: DRIVER_PHOTOS[code] || "",
                  };
                })
              );

              const totalBudget = t.total_budget || 215000000;
              const spentBudget = t.spent || 175000000;
              const spentPct = Math.min(100, Math.round((spentBudget / totalBudget) * 100));
              const remainingBudget = ((totalBudget - spentBudget) / 1000000).toFixed(1);

              const isChampion = officialRank === 1;
              const isPodiumTeam = officialRank <= 3;

              return (
                <div
                  key={t.team}
                  className="gpu-card constructor-garage-card"
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${t.team} team dossier`}
                  onClick={() => {
                    setSelectedTeamCode(t.team);
                    setViewMode("dossier");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedTeamCode(t.team);
                      setViewMode("dossier");
                    }
                  }}
                  style={{
                    background: "linear-gradient(180deg, rgba(16, 21, 33, 0.94) 0%, rgba(9, 12, 20, 0.98) 100%)",
                    borderTop: `3px solid ${color}`,
                    borderRight: "1px solid rgba(255,255,255,0.08)",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                    borderLeft: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "16px",
                    padding: "16px 18px 14px 18px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    position: "relative",
                    overflow: "hidden",
                    transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.55)",
                    backdropFilter: "blur(14px)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = color;
                    e.currentTarget.style.boxShadow = `0 16px 36px ${color}35, 0 0 20px ${color}1a`;
                    e.currentTarget.style.transform = "translateY(-5px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderTopColor = color;
                    e.currentTarget.style.borderRightColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.borderBottomColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.borderLeftColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.55)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {/* Subtle Team Color Radial Underglow */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: `radial-gradient(circle at 85% 15%, ${color}14 0%, transparent 65%)`,
                      pointerEvents: "none",
                    }}
                  />

                  {/* Giant Angled Constructor Rank Watermark */}
                  <div
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "-8px",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "5.5rem",
                      fontWeight: "900",
                      opacity: "0.035",
                      color: "#fff",
                      pointerEvents: "none",
                      lineHeight: 1,
                    }}
                  >
                    #{String(officialRank).padStart(2, "0")}
                  </div>

                  {/* ── CARD HEADER: Rank, Title, Chassis, Engine & Crest ── */}
                  <div style={{ position: "relative", zIndex: 2 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Rank & Chassis Badges */}
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "0.68rem",
                              fontWeight: "800",
                              color: isChampion ? "var(--neon-yellow)" : isPodiumTeam ? "#ffffff" : color,
                              background: isChampion ? "rgba(255,221,0,0.18)" : `${color}20`,
                              border: `1px solid ${isChampion ? "rgba(255,221,0,0.5)" : color + "55"}`,
                              padding: "2px 7px",
                              borderRadius: "4px",
                              letterSpacing: "0.04em",
                            }}
                          >
                            {isChampion ? "👑 #01 CHAMPION" : `#${String(officialRank).padStart(2, "0")} CONSTRUCTOR`}
                          </span>

                          <span
                            style={{
                              fontSize: "0.66rem",
                              fontFamily: "'Orbitron', monospace",
                              fontWeight: "700",
                              background: "rgba(255,255,255,0.06)",
                              border: "1px solid rgba(255,255,255,0.12)",
                              color: "#e2e8f0",
                              padding: "2px 6px",
                              borderRadius: "4px",
                            }}
                          >
                            {tech.chassis || t.car_model || "2026 SPEC"}
                          </span>

                          {tech.isNewEntry && (
                            <span
                              style={{
                                fontSize: "0.64rem",
                                fontFamily: "'Orbitron', monospace",
                                fontWeight: "800",
                                background: "rgba(255,199,44,0.18)",
                                border: "1px solid #FFC72C",
                                color: "#FFC72C",
                                padding: "2px 6px",
                                borderRadius: "4px",
                              }}
                            >
                              ★ NEW 11TH TEAM
                            </span>
                          )}
                        </div>

                        {/* Full Constructor Title */}
                        <h3
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "1.15rem",
                            fontWeight: "900",
                            color: "#ffffff",
                            letterSpacing: "0.02em",
                            margin: 0,
                            lineHeight: 1.2,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {t.full_name || t.team}
                        </h3>

                        {/* Location & Power Unit Architecture */}
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", fontSize: "0.70rem", marginTop: "4px", flexWrap: "wrap" }}>
                          <span style={{ color: "var(--text-dim)" }}>📍 {t.base_location || tech.headquarters || "Europe"}</span>
                          <span>·</span>
                          <span style={{ color: "#ffffff", fontWeight: "600" }}>⚡ {t.power_unit || "Works Turbo Hybrid"}</span>
                        </div>
                      </div>

                      {/* Official Constructor Crest + Rating Pill */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", flexShrink: 0 }}>
                        {logoImg ? (
                          <div
                            style={{
                              width: "48px",
                              height: "48px",
                              padding: "5px",
                              background: "rgba(0,0,0,0.45)",
                              borderRadius: "8px",
                              border: "1px solid rgba(255,255,255,0.1)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.6)",
                            }}
                          >
                            <img
                              src={logoImg}
                              alt={`${t.team} logo`}
                              referrerPolicy="no-referrer"
                              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          </div>
                        ) : (
                          <div style={{ width: "42px", height: "42px", borderRadius: "8px", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Orbitron', monospace", fontWeight: "900", fontSize: "0.9rem", color: "#fff" }}>
                            {t.short_code || t.team.slice(0, 3)}
                          </div>
                        )}

                        {perf && perf.overallScore && (
                          <span
                            style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "0.62rem",
                              fontWeight: "800",
                              color: isChampion ? "var(--neon-yellow)" : "var(--neon-cyan)",
                              background: "rgba(0,0,0,0.4)",
                              border: `1px solid ${color}44`,
                              padding: "1px 5px",
                              borderRadius: "3px",
                            }}
                          >
                            INDEX {perf.overallScore}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ── 2026 CAR HYPER-SHOWROOM STAGE (Pedestal & Underglow) ── */}
                  <div
                    className="constructor-car-stage"
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "115px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "radial-gradient(ellipse at 50% 65%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.3) 70%)",
                      borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.05)",
                      overflow: "hidden",
                    }}
                  >
                    {/* Micro Tech HUD corner tags */}
                    <div
                      style={{
                        position: "absolute",
                        top: "6px",
                        left: "8px",
                        fontSize: "0.56rem",
                        fontFamily: "'Orbitron', monospace",
                        color: "var(--neon-cyan)",
                        fontWeight: "700",
                        letterSpacing: "0.06em",
                        opacity: 0.85,
                        zIndex: 3,
                      }}
                    >
                      🌀 ACTIVE AERO [X/Z-MODE]
                    </div>
                    <div
                      style={{
                        position: "absolute",
                        top: "6px",
                        right: "8px",
                        fontSize: "0.56rem",
                        fontFamily: "'Orbitron', monospace",
                        color: "var(--neon-green)",
                        fontWeight: "700",
                        letterSpacing: "0.06em",
                        opacity: 0.85,
                        zIndex: 3,
                      }}
                    >
                      ⚡ 350kW MGU-K · 100% BIO-FUEL
                    </div>

                    {/* Perspective 3D Elliptical Glow Turntable Floor */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "6px",
                        left: "8%",
                        right: "8%",
                        height: "46px",
                        background: `radial-gradient(ellipse at center, ${color}55 0%, ${color}15 50%, transparent 75%)`,
                        borderRadius: "50%",
                        filter: "blur(4px)",
                        pointerEvents: "none",
                      }}
                    />

                    {/* Laser Horizon Floor Line */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "16px",
                        width: "82%",
                        height: "1px",
                        background: `linear-gradient(90deg, transparent, ${color}aa, transparent)`,
                        boxShadow: `0 0 8px ${color}`,
                        pointerEvents: "none",
                      }}
                    />

                    {/* 2026 Car Cutout Image */}
                    {carImg ? (
                      <img
                        src={carImg}
                        alt={`${t.team} 2026 Car`}
                        loading="lazy"
                        decoding="async"
                        style={{
                          maxWidth: "96%",
                          maxHeight: "105px",
                          objectFit: "contain",
                          filter: `drop-shadow(0 10px 16px ${color}55)`,
                          transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
                          position: "relative",
                          zIndex: 2,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "scale(1.06) translateY(-3px)";
                          e.currentTarget.style.filter = `drop-shadow(0 14px 22px ${color}88)`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "scale(1) translateY(0)";
                          e.currentTarget.style.filter = `drop-shadow(0 10px 16px ${color}55)`;
                        }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100"><path d="M30 72 L60 72 L75 55 L140 50 L190 35 L240 35 L280 48 L330 52 L370 70 L380 72 Z" fill="${encodeURIComponent(color)}" opacity="0.35"/><path d="M20 72 L380 72 M50 72 C50 60 70 60 70 72 M310 72 C310 58 335 58 335 72 M160 50 L220 38 L260 48 M20 58 L50 70 M350 48 L380 72" stroke="${encodeURIComponent(color)}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="60" cy="72" r="10" stroke="${encodeURIComponent(color)}" stroke-width="2" fill="%230d1017"/><circle cx="322" cy="72" r="11" stroke="${encodeURIComponent(color)}" stroke-width="2" fill="%230d1017"/><text x="200" y="88" fill="%2394a3b8" font-size="9" font-family="monospace" text-anchor="middle" letter-spacing="2">2026 FIA HYBRID SPEC</text></svg>`;
                        }}
                      />
                    ) : (
                      <div style={{ color: "var(--text-secondary)", fontFamily: "'Orbitron', monospace", fontSize: "0.75rem" }}>
                        🏎️ 2026 Regulation Specification Model
                      </div>
                    )}
                  </div>

                  {/* ── HERO PILOTS COCKPIT BAR (Driver Duo On Card Face) ── */}
                  <div className="constructor-driver-duo" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    {teamDriverList.map((dr) => {
                      const faceUrl = getDriverFaceUrl(dr.code, dr.photo_url);
                      const drProfile = DRIVER_PROFILES_2026[dr.code] || {};
                      const drCountry = NATIONALITY_TO_FIA[dr.nationality] || drProfile.country_code || (dr.nationality ? dr.nationality.slice(0, 3).toUpperCase() : "FIA");
                      const surname = (dr.name || drProfile.full_name || dr.code).split(" ").slice(-1)[0].toUpperCase();

                      return (
                        <div
                          key={dr.code}
                          role="button"
                          tabIndex={0}
                          aria-label={`Inspect ${dr.name} profile`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDriverModal(dr);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              e.stopPropagation();
                              setActiveDriverModal(dr);
                            }
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            background: "rgba(0,0,0,0.5)",
                            border: "1px solid rgba(255,255,255,0.08)",
                            borderRadius: "6px",
                            padding: "5px 8px",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = color;
                            e.currentTarget.style.background = `${color}22`;
                            e.currentTarget.style.transform = "translateY(-1px)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                            e.currentTarget.style.background = "rgba(0,0,0,0.5)";
                            e.currentTarget.style.transform = "translateY(0)";
                          }}
                        >
                          {/* Circular Driver Avatar */}
                          <div
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "50%",
                              overflow: "hidden",
                              background: `${color}33`,
                              border: `1.5px solid ${color}`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              boxShadow: `0 0 6px ${color}44`,
                            }}
                          >
                            {faceUrl ? (
                              <img
                                src={faceUrl}
                                alt={dr.name}
                                referrerPolicy="no-referrer"
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                onError={(e) => {
                                  const fb = dr.photo_url || getDriverPhoto(dr.code);
                                  if (e.target.src !== fb) e.target.src = fb;
                                }}
                              />
                            ) : (
                              <span style={{ fontSize: "0.8rem" }}>🏎️</span>
                            )}
                          </div>

                          {/* Driver Number & Surname */}
                          <div style={{ display: "flex", flexDirection: "column", overflow: "hidden", flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
                              <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.72rem", color: color, fontWeight: "900" }}>
                                #{dr.number}
                              </span>
                              <span style={{ fontSize: "0.78rem", fontWeight: "800", color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {surname}
                              </span>
                            </div>
                            <div style={{ fontSize: "0.62rem", color: "var(--text-secondary)", fontFamily: "'Orbitron', monospace", display: "flex", gap: "4px", alignItems: "center" }}>
                              <span style={{ color: "var(--neon-yellow)", fontWeight: "800" }}>{drCountry}</span>
                              <span>·</span>
                              <span>{dr.points || drProfile.career_points || 0} PTS</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* ── INTEGRATED TELEMETRY HUD & COST CAP CAPSULE ── */}
                  <div
                    className="constructor-metrics"
                    style={{
                      background: "rgba(0,0,0,0.4)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: "6px",
                      padding: "6px 8px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    {/* 4 Telemetry Metrics */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px", textAlign: "center", fontSize: "0.60rem", fontFamily: "'Orbitron', monospace" }}>
                      <div style={{ background: "rgba(255,255,255,0.03)", padding: "3px 2px", borderRadius: "3px" }}>
                        <div style={{ color: "var(--text-dim)", fontSize: "0.52rem" }}>AERO</div>
                        <div style={{ color: "var(--neon-cyan)", fontWeight: "800", marginTop: "1px" }}>{perf.aeroEfficiency || 90}%</div>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.03)", padding: "3px 2px", borderRadius: "3px" }}>
                        <div style={{ color: "var(--text-dim)", fontSize: "0.52rem" }}>350kW PU</div>
                        <div style={{ color: "var(--neon-green)", fontWeight: "800", marginTop: "1px" }}>{perf.powerUnitDeployment || 90}%</div>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.03)", padding: "3px 2px", borderRadius: "3px" }}>
                        <div style={{ color: "var(--text-dim)", fontSize: "0.52rem" }}>PIT STOP</div>
                        <div style={{ color: "#ffaa00", fontWeight: "800", marginTop: "1px" }}>#{perf.pitRank || 5} ({perf.avgPitTime || "2.3s"})</div>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.03)", padding: "3px 2px", borderRadius: "3px" }}>
                        <div style={{ color: "var(--text-dim)", fontSize: "0.52rem" }}>V-MAX</div>
                        <div style={{ color: "#ffffff", fontWeight: "800", marginTop: "1px" }}>{perf.topSpeedKmh || 340}k</div>
                      </div>
                    </div>

                    {/* Cost Cap Financial Telemetry Bar */}
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "0.62rem", marginBottom: "3px", fontFamily: "'Orbitron', monospace" }}>
                        <span style={{ color: "var(--text-dim)" }}>
                          COST CAP: ${(spentBudget / 1000000).toFixed(1)}M / $135M
                        </span>
                        <span style={{ color: "var(--neon-green)", fontWeight: "700" }}>
                          +${remainingBudget}M HEADROOM
                        </span>
                      </div>
                      <div style={{ width: "100%", height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "2px", overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${spentPct}%`,
                            height: "100%",
                            background: `linear-gradient(90deg, ${color}, var(--neon-cyan))`,
                            borderRadius: "2px",
                            boxShadow: `0 0 6px ${color}88`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* ── CARD ACTION FOOTER ── */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderTop: "1px solid rgba(255,255,255,0.06)",
                      paddingTop: "6px",
                    }}
                  >
                    <span style={{ fontSize: "0.64rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>
                      🏆 {t.championships || 0} WCC TITLES · {tech.powerOutput || "1,040+ HP"}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.68rem",
                        fontWeight: "800",
                        color: color,
                        display: "flex",
                        alignItems: "center",
                        gap: "3px",
                        letterSpacing: "0.05em",
                      }}
                    >
                      OPEN DOSSIER →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 2: ALL 22 DRIVERS (F1 Holographic Trading Cards Grid)
          ══════════════════════════════════════════════════════════════ */}
      {viewMode === "drivers" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {/* 22 Drivers Holographic Trading Cards Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: "22px" }}>
            {processedDrivers.map((d) => {
              const teamObj = teams.find((t) => t.team.toLowerCase() === d.team.toLowerCase() || (t.drivers && t.drivers.includes(d.code)));
              const color = teamObj?.primary_color || "var(--neon-red)";
              const photoImg = d.photo_url || getDriverPhoto(d.code);
              const logoImg = getTeamLogo(d.team) || teamObj?.logo_url;
              const nameParts = d.name.split(" ");
              let firstName = nameParts.slice(0, -1).join(" ") || d.name;
              let lastName = nameParts.slice(-1)[0] || "";
              if (d.code === "SAI" || d.name.toLowerCase().includes("sainz")) {
                firstName = "CARLOS";
                lastName = "SAINZ JR.";
              }

              const profile = DRIVER_PROFILES_2026[d.code] || {};
              const ratings = profile.telemetry_ratings || { pace: 88, qualifying: 89, racecraft: 87, tire_mgmt: 86 };
              const ovr = Math.round((ratings.pace * 0.35 + ratings.qualifying * 0.3 + ratings.racecraft * 0.25 + (ratings.tire_mgmt || 85) * 0.1));
              const wdcCount = d.championships || profile.championships || 0;
              const wins = d.wins || profile.wins || 0;
              const podiums = d.podiums || profile.podiums || 0;
              const careerPoints = d.points || profile.career_points || 0;
              const countryCode = NATIONALITY_TO_FIA[d.nationality] || (d.nationality ? d.nationality.slice(0, 3).toUpperCase() : (d.country ? d.country.slice(0, 3).toUpperCase() : "FIA"));

              return (
                <div
                  key={d.code}
                  className="gpu-card-tall"
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${d.name} full dossier`}
                  onClick={() => {
                    setActiveDriverModal(d);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveDriverModal(d);
                    }
                  }}
                  style={{
                    background: "linear-gradient(175deg, rgba(16, 21, 33, 0.94) 0%, rgba(9, 12, 20, 0.98) 100%)",
                    borderTop: `3px solid ${color}`,
                    borderRight: "1px solid rgba(255, 255, 255, 0.08)",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                    borderLeft: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "18px",
                    padding: "16px 18px 14px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: "470px",
                    position: "relative",
                    overflow: "hidden",
                    transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.6)",
                    backdropFilter: "blur(14px)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = color;
                    e.currentTarget.style.boxShadow = `0 18px 40px ${color}35, 0 0 20px ${color}20`;
                    e.currentTarget.style.transform = "translateY(-6px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderTopColor = color;
                    e.currentTarget.style.borderRightColor = "rgba(255, 255, 255, 0.08)";
                    e.currentTarget.style.borderBottomColor = "rgba(255, 255, 255, 0.08)";
                    e.currentTarget.style.borderLeftColor = "rgba(255, 255, 255, 0.08)";
                    e.currentTarget.style.boxShadow = "0 12px 32px rgba(0, 0, 0, 0.6)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {/* Subtle Ambient Radial Team Light */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: `radial-gradient(circle at 75% 20%, ${color}20 0%, transparent 65%)`,
                      pointerEvents: "none",
                    }}
                  />

                  {/* ── CARD HEADER: Unified Driver Pill + Status + OVR Shield ── */}
                  <div style={{ position: "relative", zIndex: 2 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      {/* Left: Driver Number, Code & Nationality Pill */}
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            background: "rgba(0, 0, 0, 0.6)",
                            border: `1px solid ${color}55`,
                            borderRadius: "6px",
                            overflow: "hidden",
                          }}
                        >
                          <span
                            style={{
                              background: color,
                              color: "#ffffff",
                              fontWeight: "900",
                              fontSize: "0.82rem",
                              fontFamily: "'Orbitron', monospace",
                              padding: "3px 8px",
                              letterSpacing: "0.04em",
                              boxShadow: `0 0 10px ${color}88`,
                            }}
                          >
                            #{d.number}
                          </span>
                          <span
                            style={{
                              color: "#ffffff",
                              fontWeight: "800",
                              fontSize: "0.78rem",
                              fontFamily: "'Orbitron', monospace",
                              padding: "3px 8px",
                              letterSpacing: "0.08em",
                            }}
                          >
                            {d.code}
                          </span>
                        </div>

                        {/* Country Badge */}
                        <span
                          style={{
                            fontSize: "0.68rem",
                            fontFamily: "'Orbitron', monospace",
                            fontWeight: "800",
                            color: "var(--neon-cyan)",
                            background: "rgba(0, 210, 190, 0.1)",
                            border: "1px solid rgba(0, 210, 190, 0.3)",
                            padding: "3px 7px",
                            borderRadius: "5px",
                          }}
                        >
                          {countryCode}
                        </span>
                      </div>

                      {/* Right: Team Radio, and Overall Rating */}
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setRadioModalDriver(d.code);
                          }}
                          aria-label={`Listen to ${d.name} team radio`}
                          style={{
                            background: "rgba(0, 210, 190, 0.12)",
                            border: "1px solid rgba(0, 210, 190, 0.3)",
                            borderRadius: "6px",
                            padding: "3px 7px",
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.64rem",
                            fontWeight: "800",
                            color: "var(--neon-cyan)",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            transition: "all 0.15s ease",
                          }}
                          title={`Listen to ${d.name} authentic team radio`}
                        >
                          <span>📻</span>
                          <span>RADIO</span>
                        </button>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                            background: "rgba(0, 0, 0, 0.65)",
                            border: `1.5px solid ${ovr >= 95 ? "#ffd700" : ovr >= 90 ? "var(--neon-cyan)" : color}`,
                            borderRadius: "8px",
                            padding: "3px 8px",
                            boxShadow: ovr >= 95 ? "0 0 12px rgba(255, 215, 0, 0.35)" : `0 0 10px ${color}44`,
                          }}
                        >
                          <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.05rem", fontWeight: "900", color: "#ffffff", lineHeight: 1 }}>
                            {ovr}
                          </span>
                          <span style={{ fontSize: "0.58rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)", fontWeight: "800" }}>
                            OVR
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Driver Nameplate */}
                    <div style={{ marginTop: "10px", marginBottom: "4px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "0.74rem", letterSpacing: "0.14em", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase" }}>
                          {firstName}
                        </div>
                        {wdcCount > 0 && (
                          <span
                            style={{
                              fontSize: "0.64rem",
                              fontFamily: "'Orbitron', monospace",
                              fontWeight: "900",
                              color: "#ffd700",
                              background: "rgba(255, 215, 0, 0.12)",
                              border: "1px solid rgba(255, 215, 0, 0.35)",
                              padding: "2px 6px",
                              borderRadius: "4px",
                              boxShadow: "0 0 8px rgba(255, 215, 0, 0.25)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            👑 {wdcCount}x WDC
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "1.5rem",
                          fontWeight: "900",
                          color: "#ffffff",
                          letterSpacing: "0.03em",
                          lineHeight: 1.1,
                          marginTop: "2px",
                        }}
                      >
                        {lastName}
                      </div>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.72rem", color: color, fontWeight: "700", fontFamily: "'Orbitron', monospace", marginTop: "3px" }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }} />
                        <span>{d.team}</span>
                        {teamObj?.car_model && <span style={{ color: "var(--text-dim)" }}>· {teamObj.car_model}</span>}
                      </div>
                    </div>
                  </div>

                  {/* ── HERO DRIVER BUST PORTRAIT STAGE ── */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "230px",
                      borderRadius: "12px",
                      overflow: "hidden",
                      background: `radial-gradient(circle at 50% 30%, ${color}30 0%, rgba(10, 13, 20, 0.95) 75%)`,
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      marginTop: "8px",
                      border: `1px solid ${color}33`,
                      boxShadow: "inset 0 0 25px rgba(0,0,0,0.85), 0 4px 16px rgba(0,0,0,0.5)",
                    }}
                  >
                    {/* Watermark Car Number in Stage Background */}
                    <div
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "6px",
                        fontFamily: "'Orbitron', sans-serif",
                        fontSize: "6.5rem",
                        fontWeight: "900",
                        color: `${color}18`,
                        lineHeight: 0.85,
                        userSelect: "none",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    >
                      {d.number}
                    </div>

                    {/* Team Crest Watermark */}
                    {logoImg && (
                      <img
                        src={logoImg}
                        alt=""
                        style={{
                          position: "absolute",
                          left: "12px",
                          top: "12px",
                          width: "52px",
                          height: "52px",
                          objectFit: "contain",
                          opacity: 0.12,
                          pointerEvents: "none",
                          zIndex: 1,
                        }}
                      />
                    )}

                    {/* Team Color Halo Flare */}
                    <div
                      style={{
                        position: "absolute",
                        top: "20%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "150px",
                        height: "150px",
                        background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`,
                        borderRadius: "50%",
                        filter: "blur(20px)",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />

                    {/* Driver Hero Portrait */}
                    {photoImg ? (
                      <img
                        src={photoImg}
                        alt={d.name}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: "100%",
                          height: "230px",
                          objectFit: "cover",
                          objectPosition: "top center",
                          filter: "drop-shadow(0 10px 22px rgba(0,0,0,0.95)) contrast(1.05)",
                          transition: "transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
                          position: "relative",
                          zIndex: 2,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.04) translateY(2px)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1) translateY(0)"; }}
                        onError={(e) => {
                          const alt = DRIVER_PHOTOS[d.code];
                          if (alt && e.target.src !== alt) {
                            e.target.src = alt;
                          } else {
                            e.target.style.display = 'none';
                            const fbEl = e.target.parentElement?.querySelector('.driver-fallback-avatar');
                            if (fbEl) fbEl.style.display = 'flex';
                          }
                        }}
                      />
                    ) : null}

                    {/* Fallback Avatar */}
                    <div
                      className="driver-fallback-avatar"
                      style={{
                        display: photoImg ? "none" : "flex",
                        width: "100%",
                        height: "230px",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: "8px",
                        position: "relative",
                        zIndex: 2,
                        background: `radial-gradient(circle at 50% 40%, ${color}25 0%, rgba(10,12,18,0.85) 75%)`,
                      }}
                    >
                      <div
                        style={{
                          width: "68px",
                          height: "68px",
                          borderRadius: "50%",
                          border: `2px solid ${color}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.8rem",
                          boxShadow: `0 0 16px ${color}66`,
                          background: "rgba(0,0,0,0.6)",
                        }}
                      >
                        🏎️
                      </div>
                      <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.85rem", fontWeight: "900", color: "#ffffff" }}>
                        #{d.number} {d.code}
                      </span>
                    </div>

                    {/* Smooth Bottom Vignette Fade into Card Dark Carbon */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "50px",
                        background: "linear-gradient(to top, rgba(12, 15, 24, 0.98), transparent)",
                        zIndex: 3,
                        pointerEvents: "none",
                      }}
                    />
                  </div>

                  {/* ── PERFORMANCE METRICS STRIP: Clean 4-Tile High Legibility Matrix ── */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: "6px",
                      background: "rgba(0, 0, 0, 0.45)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      borderRadius: "10px",
                      padding: "8px 6px",
                      marginTop: "8px",
                    }}
                  >
                    {[
                      { label: "PACE", val: ratings.pace, accent: color },
                      { label: "QUALI", val: ratings.qualifying, accent: "var(--neon-cyan)" },
                      { label: "RACE", val: ratings.racecraft, accent: "var(--neon-yellow)" },
                      { label: "TIRE", val: ratings.tire_mgmt || 85, accent: "var(--neon-green)" },
                    ].map((m) => (
                      <div key={m.label} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "0.58rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)", letterSpacing: "0.06em", marginBottom: "2px" }}>
                          {m.label}
                        </div>
                        <div style={{ fontSize: "0.95rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color: "#ffffff", lineHeight: 1 }}>
                          {m.val}
                        </div>
                        <div style={{ width: "75%", height: "3px", background: "rgba(255,255,255,0.08)", borderRadius: "2px", margin: "4px auto 0", overflow: "hidden" }}>
                          <div style={{ width: `${m.val}%`, height: "100%", background: m.accent, borderRadius: "2px" }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* ── CAREER STATS STRIP & DOSSIER BUTTON ── */}
                  <div
                    style={{
                      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                      paddingTop: "10px",
                      marginTop: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", gap: "12px", alignItems: "baseline" }}>
                      <div>
                        <span style={{ fontSize: "0.56rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", display: "block" }}>WINS</span>
                        <span style={{ fontSize: "0.90rem", fontWeight: "900", fontFamily: "'Orbitron', monospace", color: "#ffffff" }}>{wins}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: "0.56rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", display: "block" }}>PODS</span>
                        <span style={{ fontSize: "0.90rem", fontWeight: "900", fontFamily: "'Orbitron', monospace", color: "#ffffff" }}>{podiums}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: "0.56rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", display: "block" }}>PTS</span>
                        <span style={{ fontSize: "0.90rem", fontWeight: "900", fontFamily: "'Orbitron', monospace", color: color }}>{careerPoints.toLocaleString()}</span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "0.68rem",
                        fontFamily: "'Orbitron', monospace",
                        fontWeight: "800",
                        color: color,
                        background: `${color}18`,
                        border: `1px solid ${color}55`,
                        padding: "4px 10px",
                        borderRadius: "6px",
                        letterSpacing: "0.04em",
                        transition: "all 0.15s ease",
                      }}
                    >
                      DOSSIER →
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 3: PIT DOSSIER & BUDGET (Interactive Cockpit View)
          ══════════════════════════════════════════════════════════════ */}
      {viewMode === "dossier" && (() => {
        const currentTech = TEAM_TECH_DATA[currentTeam.team] || TEAM_TECH_DATA[currentTeam.short_code] || {};
        const currentRank = CONSTRUCTOR_RANK_ORDER[currentTeam.team] || 99;
        const currentCar = currentTeam.car_image_url || getTeamCar(currentTeam.team);
        const currentColor = currentTeam.primary_color || "var(--neon-red)";
        const currentLogo = getTeamLogo(currentTeam.team) || currentTeam.logo_url;
        const spent = currentTeam.spent || 175000000;
        const budgetCeiling = currentTeam.total_budget || 215000000;
        const headroom = Math.max(0, budgetCeiling - spent);
        const spentPct = Math.min(100, (spent / budgetCeiling) * 100);

        return (
          <div className="paddock-split-grid" style={{ display: "grid", gridTemplateColumns: "390px 1fr", gap: "24px", alignItems: "start" }}>
            {/* ── 11 Teams Column (High-Tech Constructor Selector) ── */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              maxHeight: "calc(100vh - 170px)",
              overflowY: "auto",
              paddingRight: "8px",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(255,255,255,0.18) transparent",
            }}>
              <div
                style={{
                  position: "sticky",
                  top: 0,
                  background: "rgba(11, 11, 15, 0.95)",
                  backdropFilter: "blur(12px)",
                  zIndex: 3,
                  paddingBottom: "10px",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.78rem", fontWeight: "800", color: "#ffffff", letterSpacing: "0.12em" }}>
                    CONSTRUCTORS GRID
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                    Official 11 Technical Dossiers · 2026
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "0.7rem",
                    fontWeight: "800",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "6px",
                    padding: "3px 8px",
                    color: "var(--neon-cyan)",
                  }}
                >
                  11 TEAMS
                </span>
              </div>

              {teams.map((t) => {
                const isSelected = t.team.toLowerCase() === currentTeam.team.toLowerCase();
                const color = t.primary_color || "var(--neon-red)";
                const logoImg = getTeamLogo(t.team) || t.logo_url;
                const rank = CONSTRUCTOR_RANK_ORDER[t.team] || 99;
                const tech = TEAM_TECH_DATA[t.team] || {};
                const isChampion = rank === 1;

                return (
                  <div
                    key={t.team}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${t.team} dossier`}
                    onClick={() => setSelectedTeamCode(t.team)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedTeamCode(t.team);
                      }
                    }}
                    style={{
                      flex: "0 0 auto",
                      flexShrink: 0,
                      minHeight: "78px",
                      background: isSelected
                        ? `linear-gradient(135deg, ${color}28 0%, rgba(18,20,32,0.98) 100%)`
                        : "rgba(18, 20, 30, 0.8)",
                      borderWidth: "1px",
                      borderStyle: "solid",
                      borderColor: isSelected ? color : "rgba(255,255,255,0.08)",
                      borderLeft: `4px solid ${color}`,
                      borderRadius: "10px",
                      padding: "10px 14px",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "6px",
                      transition: "all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)",
                      boxShadow: isSelected ? `0 6px 20px ${color}33, inset 0 1px 0 rgba(255,255,255,0.1)` : "none",
                      position: "relative",
                      boxSizing: "border-box",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor = `${color}66`;
                        e.currentTarget.style.transform = "translateX(4px)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                        e.currentTarget.style.transform = "translateX(0)";
                      }
                    }}
                  >
                    {/* Top Row: Rank badge, Crest, Team Name & Chassis */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {/* Rank Badge */}
                        <span
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.68rem",
                            fontWeight: "900",
                            color: isChampion ? "var(--neon-yellow)" : isSelected ? "#fff" : color,
                            background: isChampion ? "rgba(255,221,0,0.18)" : `${color}20`,
                            border: `1px solid ${isChampion ? "rgba(255,221,0,0.4)" : color + "44"}`,
                            borderRadius: "4px",
                            padding: "2px 6px",
                            flexShrink: 0,
                          }}
                        >
                          #{String(rank).padStart(2, "0")}
                        </span>

                        {/* Team Crest */}
                        {logoImg ? (
                          <div
                            style={{
                              width: "30px",
                              height: "30px",
                              padding: "3px",
                              background: "rgba(0,0,0,0.4)",
                              borderRadius: "6px",
                              border: "1px solid rgba(255,255,255,0.1)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <img
                              src={logoImg}
                              alt={t.team}
                              referrerPolicy="no-referrer"
                              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          </div>
                        ) : null}

                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "nowrap" }}>
                          <span style={{ fontFamily: "'Orbitron', monospace", fontWeight: "900", fontSize: "0.95rem", color: isSelected ? "#ffffff" : "var(--text-primary)", letterSpacing: "0.02em" }}>
                            {t.team}
                          </span>
                          {(tech.chassis || t.car_model) && (
                            <span style={{ fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", padding: "1px 5px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "3px", color: "var(--text-secondary)", flexShrink: 0 }}>
                              {tech.chassis || t.car_model}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Selected Indicator Arrow */}
                      {isSelected && (
                        <span style={{ color: color, fontFamily: "'Orbitron', monospace", fontSize: "0.85rem", fontWeight: "900", flexShrink: 0 }}>
                          ▶
                        </span>
                      )}
                    </div>

                    {/* Bottom Row: Base Location/PU & Driver Pills */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "5px", marginTop: "1px" }}>
                      <span style={{ fontSize: "0.68rem", color: "var(--text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "210px" }}>
                        {tech.flag || "📍"} {t.base_location || tech.headquarters || "Europe"} · <span style={{ color: "var(--text-dim)" }}>{t.power_unit ? t.power_unit.split(" ")[0] : "Hybrid"}</span>
                      </span>

                      <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                        {t.drivers && t.drivers.map((code) => {
                          const drv = drivers.find((d) => d.code === code);
                          return (
                            <span
                              key={code}
                              style={{
                                fontFamily: "'Orbitron', monospace",
                                fontSize: "0.65rem",
                                fontWeight: "700",
                                padding: "2px 6px",
                                background: isSelected ? `${color}33` : "rgba(0,0,0,0.5)",
                                borderRadius: "4px",
                                border: `1px solid ${isSelected ? color + "66" : "rgba(255,255,255,0.08)"}`,
                                color: "#fff",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                              }}
                            >
                              {drv ? `#${drv.number} ` : ""}{code}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Right Panel: Selected Team Engineering Cockpit & Dossier ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Team Header Banner with Big Car Image & Ground Glow */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${currentColor}28 0%, rgba(18,20,32,0.92) 50%, var(--bg-card) 100%)`,
                  borderTop: `4px solid ${currentColor}`,
                  borderRight: `1px solid ${currentColor}66`,
                  borderBottom: `1px solid ${currentColor}66`,
                  borderLeft: `1px solid ${currentColor}66`,
                  borderRadius: "16px",
                  padding: "24px 28px",
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: `0 16px 40px rgba(0,0,0,0.6), 0 0 30px ${currentColor}15`,
                }}
              >
                {/* Giant Angled Constructor Rank Watermark */}
                <div
                  style={{
                    position: "absolute",
                    right: "-10px",
                    top: "-25px",
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "8.5rem",
                    fontWeight: "900",
                    opacity: "0.04",
                    color: "#fff",
                    pointerEvents: "none",
                    lineHeight: 1,
                  }}
                >
                  #{String(currentRank).padStart(2, "0")}
                </div>

                <div className="paddock-hero-grid" style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "24px", alignItems: "center", position: "relative", zIndex: 1 }}>
                  <div>
                    {/* Top Ribbons & Badges */}
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
                      {currentLogo && (
                        <div
                          style={{
                            width: "44px",
                            height: "44px",
                            padding: "6px",
                            background: "rgba(0,0,0,0.5)",
                            borderRadius: "10px",
                            border: `1.5px solid ${currentColor}66`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: `0 4px 14px ${currentColor}33`,
                          }}
                        >
                          <img
                            src={currentLogo}
                            alt={currentTeam.team}
                            referrerPolicy="no-referrer"
                            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        </div>
                      )}

                      <span
                        style={{
                          display: "inline-block",
                          padding: "4px 12px",
                          background: currentColor,
                          color: "#fff",
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "0.78rem",
                          fontWeight: "900",
                          borderRadius: "4px",
                          letterSpacing: "0.06em",
                          boxShadow: `0 2px 10px ${currentColor}66`,
                        }}
                      >
                        {currentTeam.short_code || currentTeam.team.slice(0, 3).toUpperCase()}
                      </span>

                      <span
                        style={{
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "0.76rem",
                          color: currentRank === 1 ? "var(--neon-yellow)" : "#ffffff",
                          fontWeight: "800",
                          background: currentRank === 1 ? "rgba(255,221,0,0.18)" : "rgba(255,255,255,0.06)",
                          border: `1px solid ${currentRank === 1 ? "rgba(255,221,0,0.5)" : "rgba(255,255,255,0.12)"}`,
                          padding: "4px 10px",
                          borderRadius: "4px",
                        }}
                      >
                        {currentRank === 1 ? "👑 #01 REIGNING CHAMPION" : `#${String(currentRank).padStart(2, "0")} WCC CONSTRUCTOR`}
                      </span>

                      {currentTeam.championships > 0 && (
                        <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.76rem", color: "var(--neon-yellow)", fontWeight: "700" }}>
                          🏆 {currentTeam.championships} World Titles
                        </span>
                      )}
                    </div>

                    {/* Team Title */}
                    <h1
                      style={{
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "2.1rem",
                        color: "#ffffff",
                        fontWeight: "900",
                        letterSpacing: "0.03em",
                        margin: 0,
                        lineHeight: 1.15,
                      }}
                    >
                      {currentTeam.full_name || currentTeam.team}
                    </h1>

                    {/* Location & Key Personnel */}
                    <div style={{ display: "flex", gap: "12px", color: "var(--text-secondary)", fontSize: "0.82rem", marginTop: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <span>{currentTech.flag || "📍"} {currentTeam.base_location || currentTech.headquarters || "Europe HQ"}</span>
                      <span>·</span>
                      <span>👔 Principal: <strong style={{ color: "#fff" }}>{currentTeam.team_principal || "Team Principal"}</strong></span>
                      <span>·</span>
                      <span>⚙️ Tech Dir: <strong style={{ color: currentColor }}>{currentTech.techDirector ? currentTech.techDirector.split("&")[0] : "Technical Team"}</strong></span>
                    </div>
                  </div>

                  {/* 2026 Car Cutout with 3D Reflection Floor */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "160px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {/* Perspective floor underglow */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "8px",
                        width: "80%",
                        height: "40px",
                        background: `radial-gradient(ellipse at center, ${currentColor}44 0%, transparent 75%)`,
                        borderRadius: "50%",
                        filter: "blur(6px)",
                        pointerEvents: "none",
                      }}
                    />

                    {currentCar ? (
                      <img
                        src={currentCar}
                        alt={`${currentTeam.team} 2026 Car`}
                        style={{
                          maxWidth: "100%",
                          maxHeight: "150px",
                          objectFit: "contain",
                          filter: `drop-shadow(0 12px 24px ${currentColor}44)`,
                          transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
                          position: "relative",
                          zIndex: 2,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "scale(1.08) translateY(-4px)";
                          e.currentTarget.style.filter = `drop-shadow(0 16px 32px ${currentColor}66)`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "scale(1) translateY(0)";
                          e.currentTarget.style.filter = `drop-shadow(0 12px 24px ${currentColor}44)`;
                        }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <div style={{ color: "var(--text-secondary)", fontFamily: "'Orbitron', monospace", fontSize: "0.85rem" }}>
                        🏎️ 2026 Chassis Specification
                      </div>
                    )}
                  </div>
                </div>

                {/* 2026 Technical Regulations Spec Bar (Zero Car Overlap) */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    marginTop: "16px",
                    padding: "8px 14px",
                    background: "rgba(0, 0, 0, 0.55)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700", color: "#ffffff", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    ⚡ 350kW MGU-K HYBRID (470+ HP EV)
                  </span>
                  <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700", color: "var(--neon-cyan)", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    🌀 ACTIVE AERO (X/Z DUAL MODES)
                  </span>
                  <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700", color: "var(--neon-green)", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    🌱 100% ADVANCED BIO-E-FUEL
                  </span>
                  <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700", color: "var(--neon-yellow)", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    ⚖️ 768KG MIN WEIGHT SPEC
                  </span>
                </div>
              </div>

              {/* ── 6-Matrix Technical Telemetry Grid ── */}
              <div className="paddock-specs-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
                {[
                  {
                    title: "POWER UNIT & ARCHITECTURE",
                    value: currentTech.engineSpec || currentTeam.power_unit || "Works Turbo-Hybrid",
                    subtitle: "1.6L V6 Turbo + 350kW MGU-K",
                    icon: "🔧",
                    color: currentColor,
                  },
                  {
                    title: "COMBINED OUTPUT & TITLES",
                    value: `${currentTech.powerOutput || "1,040+ HP"}`,
                    subtitle: `🏆 ${currentTeam.championships || 0} World Constructors' Titles`,
                    icon: "⚡",
                    color: "var(--neon-cyan)",
                  },
                  {
                    title: "2026 CHASSIS & ACTIVE AERO",
                    value: currentTech.chassis || currentTeam.car_model || "2026 Spec",
                    subtitle: currentTech.aeroFeature ? currentTech.aeroFeature.slice(0, 38) + "..." : "Adaptive Wing Concept",
                    icon: "🌀",
                    color: "#ffffff",
                  },
                  {
                    title: "TECHNICAL LEADERSHIP",
                    value: currentTech.techDirector || "Engineering Division",
                    subtitle: `👔 Principal: ${currentTeam.team_principal || "Team Principal"}`,
                    icon: "📐",
                    color: currentColor,
                  },
                  {
                    title: "SUSTAINABLE BIO-FUEL PARTNER",
                    value: currentTech.fuelPartner || "FIA Approved Bio-Fuel",
                    subtitle: "Zero Net Carbon Emission Standard",
                    icon: "🌱",
                    color: "var(--neon-green)",
                  },
                  {
                    title: "GLOBAL HEADQUARTERS & BASE",
                    value: currentTeam.base_location || currentTech.headquarters || "Europe Campus",
                    subtitle: `${currentTech.flag || "📍"} Official FIA Registered Factory`,
                    icon: "📍",
                    color: "var(--neon-yellow)",
                  },
                ].map((spec) => (
                  <div
                    key={spec.title}
                    style={{
                      background: "rgba(18, 20, 32, 0.75)",
                      borderTop: "1px solid rgba(255,255,255,0.08)",
                      borderRight: "1px solid rgba(255,255,255,0.08)",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                      borderLeft: `3px solid ${spec.color}`,
                      borderRadius: "10px",
                      padding: "14px 16px",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = `${spec.color}66`;
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                      e.currentTarget.style.borderLeft = `3px solid ${spec.color}`;
                      e.currentTarget.style.transform = "translateY(0)";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.68rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", letterSpacing: "0.08em" }}>
                      <span>{spec.icon}</span>
                      <span>{spec.title}</span>
                    </div>
                    <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.95rem", fontWeight: "800", color: "#ffffff", marginTop: "6px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {spec.value}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "3px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {spec.subtitle}
                    </div>
                  </div>
                ))}
              </div>

              {/* ── Cost Cap Financial Telemetry Bar ── */}
              <div
                style={{
                  background: "rgba(18, 20, 32, 0.75)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px",
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "1rem" }}>💰</span>
                    <div>
                      <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.82rem", fontWeight: "800", color: "#ffffff", letterSpacing: "0.06em" }}>
                        FIA COST CAP FINANCIAL TELEMETRY
                      </span>
                      <span style={{ fontSize: "0.68rem", color: "var(--text-secondary)", marginLeft: "8px" }}>
                        Official 2026 Budget Ceiling: $135.0M
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.85rem", fontWeight: "800", color: "#ffffff" }}>
                      ${(spent / 1000000).toFixed(1)}M SPENT
                    </span>
                    <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.75rem", fontWeight: "700", color: "var(--neon-green)", background: "rgba(0,204,68,0.12)", border: "1px solid rgba(0,204,68,0.3)", padding: "2px 8px", borderRadius: "4px" }}>
                      +${(headroom / 1000000).toFixed(1)}M HEADROOM
                    </span>
                    <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.68rem", color: "var(--neon-cyan)", background: "rgba(0,210,190,0.12)", border: "1px solid rgba(0,210,190,0.3)", padding: "2px 8px", borderRadius: "4px" }}>
                      ✅ FIA COMPLIANT
                    </span>
                  </div>
                </div>

                <div style={{ width: "100%", height: "8px", background: "rgba(255,255,255,0.06)", borderRadius: "4px", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${spentPct}%`,
                      height: "100%",
                      background: `linear-gradient(90deg, ${currentColor}, var(--neon-cyan))`,
                      borderRadius: "4px",
                      boxShadow: `0 0 12px ${currentColor}88`,
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
              </div>

              {/* ── 2026 Official Driver Lineup: Cockpit Duo Cards ── */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                  <div>
                    <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.85rem", color: "#ffffff", letterSpacing: "0.1em", fontWeight: "800", textTransform: "uppercase" }}>
                      2026 Official Driver Cockpit & Dossiers
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                      Select pilot to launch interactive Formula1.com engineering dossier
                    </div>
                  </div>

                  <span style={{ fontSize: "0.72rem", color: currentColor, fontFamily: "'Orbitron', monospace", fontWeight: "700" }}>
                    CLICK PILOT TO INSPECT →
                  </span>
                </div>

                {teamDrivers.length === 0 ? (
                  <div style={{ padding: "36px", textAlign: "center", background: "var(--bg-card)", border: "1px dashed var(--border)", borderRadius: "12px", color: "var(--text-secondary)" }}>
                    <span style={{ fontSize: "1.5rem" }}>🏎️</span>
                    <div style={{ fontFamily: "'Orbitron', monospace", marginTop: "8px", fontSize: "0.85rem" }}>
                      Loading 2026 driver dossier for {currentTeam.team}...
                    </div>
                  </div>
                ) : (
                  <div className="paddock-driver-duo-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    {teamDrivers.map((driver) => {
                      const driverPhoto = driver.photo_url || getDriverPhoto(driver.code);
                      const profile = DRIVER_PROFILES_2026[driver.code] || {};
                      const ratings = profile.telemetry_ratings || {
                        pace: Math.round(100 - (driver.base_pace - 83) * 10),
                        qualifying: 90,
                        racecraft: 88,
                        tire_mgmt: driver.tire_mgmt_rating || 85,
                      };
                      const ovr = Math.round(ratings.pace * 0.35 + ratings.qualifying * 0.3 + ratings.racecraft * 0.25 + (ratings.tire_mgmt || 85) * 0.1);
                      const nameParts = driver.name.split(" ");
                      const firstName = nameParts.slice(0, -1).join(" ") || driver.name;
                      const lastName = nameParts.slice(-1)[0] || "";

                      return (
                        <div
                          key={driver.code}
                          id={`driver-card-${driver.code}`}
                          className="driver-cockpit-card"
                          onClick={() => setActiveDriverModal(driver)}
                          style={{
                            background: "linear-gradient(180deg, rgba(24,24,32,0.85) 0%, rgba(14,16,24,0.95) 100%)",
                            borderTop: `4px solid ${currentColor}`,
                            borderRight: "1px solid rgba(255,255,255,0.08)",
                            borderBottom: "1px solid rgba(255,255,255,0.08)",
                            borderLeft: "1px solid rgba(255,255,255,0.08)",
                            borderRadius: "14px",
                            padding: "20px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "14px",
                            position: "relative",
                            overflow: "hidden",
                            cursor: "pointer",
                            transition: "all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = currentColor;
                            e.currentTarget.style.transform = "translateY(-4px)";
                            e.currentTarget.style.boxShadow = `0 16px 36px ${currentColor}33`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderTopColor = currentColor;
                            e.currentTarget.style.borderRightColor = "rgba(255,255,255,0.08)";
                            e.currentTarget.style.borderBottomColor = "rgba(255,255,255,0.08)";
                            e.currentTarget.style.borderLeftColor = "rgba(255,255,255,0.08)";
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
                          }}
                        >
                          {/* Giant Car Number Watermark */}
                          <div
                            style={{
                              position: "absolute",
                              right: "6px",
                              top: "-15px",
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "7.5rem",
                              fontWeight: "900",
                              opacity: "0.05",
                              color: "#fff",
                              pointerEvents: "none",
                              lineHeight: 1,
                            }}
                          >
                            {driver.number}
                          </div>

                          {/* Top: Badges, Name, OVR & Cutout */}
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 125px", gap: "14px", alignItems: "center", position: "relative", zIndex: 1 }}>
                            <div>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                                <span
                                  style={{
                                    padding: "2px 8px",
                                    borderRadius: "4px",
                                    background: currentColor,
                                    fontFamily: "'Orbitron', monospace",
                                    fontWeight: "900",
                                    fontSize: "0.85rem",
                                    color: "#fff",
                                    boxShadow: `0 2px 8px ${currentColor}66`,
                                  }}
                                >
                                  #{driver.number}
                                </span>

                                <span style={{ fontSize: "0.72rem", color: "var(--text-secondary)", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                  <span>{driver.flag}</span> {driver.nationality}
                                </span>

                                {driver.championships > 0 && (
                                  <span style={{ fontSize: "0.68rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color: "var(--neon-yellow)", background: "rgba(255,221,0,0.15)", border: "1px solid rgba(255,221,0,0.4)", padding: "1px 5px", borderRadius: "3px" }}>
                                    👑 {driver.championships}x WDC
                                  </span>
                                )}
                              </div>

                              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                                {firstName}
                              </div>
                              <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.45rem", fontWeight: "900", color: "#ffffff", lineHeight: 1.15, marginTop: "1px" }}>
                                {lastName}
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                                <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.78rem", color: currentColor, fontWeight: "800" }}>
                                  {driver.code}
                                </span>
                                <span style={{ color: "var(--text-dim)" }}>·</span>
                                <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.78rem", color: "var(--neon-cyan)", fontWeight: "700" }}>
                                  {driver.points || 0} PTS
                                </span>
                                <span style={{ color: "var(--text-dim)" }}>·</span>
                                <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.74rem", color: "#fff", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", padding: "1px 6px", borderRadius: "3px" }}>
                                  {ovr} OVR
                                </span>
                              </div>
                            </div>

                            {/* Driver Hero Bust Portrait with Halo Glow */}
                            <div
                              style={{
                                width: "115px",
                                height: "125px",
                                borderRadius: "8px",
                                overflow: "hidden",
                                position: "relative",
                                background: `radial-gradient(circle at 50% 25%, ${currentColor}40 0%, rgba(10,12,20,0.9) 75%)`,
                                border: `1px solid ${currentColor}33`,
                                boxShadow: `inset 0 0 15px rgba(0,0,0,0.8), 0 4px 12px rgba(0,0,0,0.5)`,
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "center",
                              }}
                            >
                              {driverPhoto ? (
                                <img
                                  src={driverPhoto}
                                  alt={driver.name}
                                  style={{
                                    width: "100%",
                                    height: "125px",
                                    objectFit: "cover",
                                    objectPosition: "top center",
                                    filter: `drop-shadow(0 6px 12px rgba(0,0,0,0.9)) contrast(1.05)`,
                                    transition: "transform 0.25s ease",
                                  }}
                                  onError={(e) => { e.target.style.display = 'none'; }}
                                />
                              ) : (
                                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", color: currentColor }}>
                                  🏎️
                                </div>
                              )}
                              <div
                                style={{
                                  position: "absolute",
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  height: "25px",
                                  background: "linear-gradient(to top, rgba(14,16,24,0.95), transparent)",
                                  pointerEvents: "none",
                                }}
                              />
                            </div>
                          </div>

                          {/* 4-Tier Telemetry Ratings Mini Gauges */}
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "8px 12px",
                              background: "rgba(0,0,0,0.35)",
                              border: "1px solid rgba(255,255,255,0.06)",
                              padding: "10px 12px",
                              borderRadius: "8px",
                            }}
                          >
                            {[
                              { label: "PACE", val: ratings.pace, color: "var(--neon-blue)" },
                              { label: "QUALIFYING", val: ratings.qualifying, color: currentColor },
                              { label: "RACECRAFT", val: ratings.racecraft, color: "var(--neon-yellow)" },
                              { label: "TIRE MGMT", val: ratings.tire_mgmt || 85, color: "var(--neon-green)" },
                            ].map((m) => (
                              <div key={m.label}>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)", marginBottom: "3px" }}>
                                  <span>{m.label}</span>
                                  <span style={{ color: "#fff", fontWeight: "800" }}>{m.val}</span>
                                </div>
                                <div style={{ height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "2px", overflow: "hidden" }}>
                                  <div
                                    style={{
                                      width: `${m.val}%`,
                                      height: "100%",
                                      background: `linear-gradient(90deg, ${m.color}88, ${m.color})`,
                                      borderRadius: "2px",
                                    }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Career Stats Grid & Action Trigger */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "10px" }}>
                            <div style={{ display: "flex", gap: "10px", fontSize: "0.72rem", color: "var(--text-secondary)", fontFamily: "'Orbitron', monospace" }}>
                              <span>🏆 <strong style={{ color: "#fff" }}>{driver.wins || 0}</strong> WINS</span>
                              <span>·</span>
                              <span>🍾 <strong style={{ color: "#fff" }}>{driver.podiums || 0}</strong> PODS</span>
                              <span>·</span>
                              <span>📊 <strong style={{ color: "var(--neon-cyan)" }}>{driver.points || 0}</strong> PTS</span>
                            </div>

                            <span
                              style={{
                                fontFamily: "'Orbitron', monospace",
                                fontSize: "0.7rem",
                                fontWeight: "800",
                                color: currentColor,
                                background: `${currentColor}18`,
                                border: `1px solid ${currentColor}55`,
                                padding: "4px 10px",
                                borderRadius: "4px",
                                letterSpacing: "0.04em",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                              }}
                            >
                              OPEN DOSSIER →
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══════════════════════════════════════════════════════════════
          MODE 4: 2026 CONSTRUCTOR RATINGS & TECHNICAL MATRIX
          ══════════════════════════════════════════════════════════════ */}
      {viewMode === "ratings" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Header Banner */}
          <div
            style={{
              background: "linear-gradient(135deg, rgba(232,0,45,0.15) 0%, rgba(0,210,190,0.12) 50%, rgba(255,170,0,0.12) 100%)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              padding: "20px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ background: "var(--neon-red)", color: "#fff", padding: "2px 8px", borderRadius: "4px", fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "900" }}>
                  2026 RATINGS
                </span>
                <span style={{ color: "var(--neon-cyan)", fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700" }}>
                  TECHNICAL PERFORMANCE EVALUATION
                </span>
              </div>
              <h3 style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.4rem", color: "#ffffff", margin: "6px 0 2px 0", letterSpacing: "0.05em" }}>
                HOW EVERY F1 2026 CONSTRUCTOR PERFORMS ON TRACK
              </h3>
              <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-secondary)", maxWidth: "800px" }}>
                Official team-by-team aerodynamic efficiency index, 350kW MGU-K power unit deployment, pit stop speed rankings, and engineering assessments for all 11 Constructors.
              </p>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(0,210,190,0.3)", borderRadius: "8px", padding: "8px 14px", textAlign: "center" }}>
                <div style={{ fontSize: "1.2rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color: "var(--neon-cyan)" }}>
                  #1 MCLAREN
                </div>
                <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>
                  AERO BENCHMARK
                </div>
              </div>
              <div style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(232,0,45,0.3)", borderRadius: "8px", padding: "8px 14px", textAlign: "center" }}>
                <div style={{ fontSize: "1.2rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color: "var(--neon-red)" }}>
                  1.96s
                </div>
                <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>
                  FASTEST PIT STOP (RBR)
                </div>
              </div>
            </div>
          </div>

          {/* 11 Constructors Performance Table & Deep Dives */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {Object.values(TEAM_PERFORMANCE_2026)
              .sort((a, b) => a.motorsportRank - b.motorsportRank)
              .map((perf) => {
                const teamObj = teams.find((t) => t.team.toLowerCase() === perf.team.toLowerCase()) || {};
                const color = teamObj.primary_color || "var(--neon-cyan)";
                const logoImg = getTeamLogo(perf.team) || teamObj.logo_url;
                const carImg = getTeamCar(perf.team) || teamObj.car_image_url;

                return (
                  <div
                    key={perf.team}
                    className="paddock-ratings-card"
                    style={{
                      background: "linear-gradient(135deg, rgba(16,19,32,0.96) 0%, rgba(10,12,20,0.98) 100%)",
                      borderTop: "1px solid rgba(255,255,255,0.08)",
                      borderRight: "1px solid rgba(255,255,255,0.08)",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                      borderLeft: `5px solid ${color}`,
                      borderRadius: "12px",
                      padding: "20px 24px",
                      display: "grid",
                      gridTemplateColumns: "280px 1fr 240px",
                      gap: "24px",
                      alignItems: "center",
                      boxShadow: "0 6px 24px rgba(0,0,0,0.5)",
                    }}
                  >
                    {/* Column 1: Rank, Logo, Name & Car */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "1rem",
                            fontWeight: "900",
                            color: perf.motorsportRank === 1 ? "var(--neon-yellow)" : color,
                            background: `${color}18`,
                            border: `1px solid ${color}44`,
                            padding: "3px 8px",
                            borderRadius: "6px",
                          }}
                        >
                          RANK #{perf.motorsportRank}
                        </span>
                        {logoImg && (
                          <img
                            src={logoImg}
                            alt=""
                            style={{ width: "32px", height: "32px", objectFit: "contain" }}
                          />
                        )}
                      </div>

                      <div>
                        <h4 style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.2rem", fontWeight: "900", color: "#ffffff", margin: 0 }}>
                          {perf.team}
                        </h4>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                          {teamObj.full_name || `${perf.team} Formula 1 Team`}
                        </div>
                      </div>

                      {carImg && (
                        <div style={{ height: "70px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <img
                            src={carImg}
                            alt=""
                            style={{ maxHeight: "65px", maxWidth: "100%", objectFit: "contain", filter: `drop-shadow(0 6px 12px ${color}44)` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Column 2: Verdict & Technical Strengths / Challenges */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ fontSize: "0.86rem", color: "#e4e8f5", lineHeight: 1.45, fontStyle: "italic" }}>
                        "{perf.verdict}"
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", background: "rgba(0,0,0,0.3)", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)" }}>
                        <div>
                          <div style={{ fontSize: "0.64rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-green)", fontWeight: "800", marginBottom: "4px" }}>
                            ✓ KEY TECHNICAL STRENGTHS
                          </div>
                          {perf.technicalStrengths.map((str, idx) => (
                            <div key={idx} style={{ fontSize: "0.74rem", color: "#cbd5e1", lineHeight: 1.35, marginBottom: "3px" }}>
                              • {str}
                            </div>
                          ))}
                        </div>

                        <div>
                          <div style={{ fontSize: "0.64rem", fontFamily: "'Orbitron', monospace", color: "#ff8700", fontWeight: "800", marginBottom: "4px" }}>
                            ⚠ CURRENT CHALLENGES
                          </div>
                          {perf.technicalChallenges.map((ch, idx) => (
                            <div key={idx} style={{ fontSize: "0.74rem", color: "#94a3b8", lineHeight: 1.35, marginBottom: "3px" }}>
                              • {ch}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Column 3: 4 Dimension Metric Gauges */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", background: "rgba(0,0,0,0.4)", padding: "12px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "0.66rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)" }}>OVERALL RATING</span>
                        <span style={{ fontSize: "1rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color: color }}>
                          {perf.overallScore} <span style={{ fontSize: "0.6rem", color: "var(--text-dim)" }}>/ 100</span>
                        </span>
                      </div>

                      {/* Aero Efficiency Bar */}
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", marginBottom: "2px" }}>
                          <span style={{ color: "var(--neon-cyan)" }}>AERO EFFICIENCY</span>
                          <span style={{ color: "#fff" }}>{perf.aeroEfficiency}%</span>
                        </div>
                        <div style={{ width: "100%", height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "2px" }}>
                          <div style={{ width: `${perf.aeroEfficiency}%`, height: "100%", background: "var(--neon-cyan)", borderRadius: "2px" }} />
                        </div>
                      </div>

                      {/* 350kW PU Deployment Bar */}
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", marginBottom: "2px" }}>
                          <span style={{ color: "var(--neon-green)" }}>350kW MGU-K PU</span>
                          <span style={{ color: "#fff" }}>{perf.powerUnitDeployment}%</span>
                        </div>
                        <div style={{ width: "100%", height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "2px" }}>
                          <div style={{ width: `${perf.powerUnitDeployment}%`, height: "100%", background: "var(--neon-green)", borderRadius: "2px" }} />
                        </div>
                      </div>

                      {/* Pit Crew & Top Speed */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginTop: "4px", paddingTop: "6px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                        <div>
                          <div style={{ fontSize: "0.56rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>PIT STOP RANK</div>
                          <div style={{ fontSize: "0.78rem", color: "#ffaa00", fontFamily: "'Orbitron', monospace", fontWeight: "800" }}>
                            #{perf.pitRank} ({perf.avgPitTime})
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: "0.56rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>SPEED TRAP</div>
                          <div style={{ fontSize: "0.78rem", color: "#ffffff", fontFamily: "'Orbitron', monospace", fontWeight: "800" }}>
                            {perf.topSpeedKmh} KM/H
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ── Official 2026 Driver Dossier Modal ── */}
      <TeamsPaddockDriverModal
        activeDriverModal={activeDriverModal}
        teams={teams}
        drivers={drivers}
        onSelectDriver={setActiveDriverModal}
        onClose={() => setActiveDriverModal(null)}
      />

      {/* ── BoxBox & FormulaDream Team Radio Interceptor Modal ── */}
      <TeamRadioModal
        isOpen={Boolean(radioModalDriver)}
        onClose={() => setRadioModalDriver(null)}
        initialDriver={radioModalDriver || "ALL"}
      />
    </div>
  );
}

export default memo(TeamsPaddock);
