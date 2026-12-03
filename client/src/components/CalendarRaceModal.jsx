// ============================================================
// CalendarRaceModal.jsx — Interactive 2026 Grand Prix Dossier Modal
// ============================================================
import { useState, useEffect, useCallback } from "react";
import { OFFICIAL_CIRCUIT_PATHS } from "../data/officialCircuitSvgs";
import { SEASON_2026_ROUNDS } from "../data/calendar2026";
import { getRaceCardImage, getWeekendSchedule } from "../data/f1CalendarMedia2026";
import { getDriverFaceUrl } from "../data/f1MediaAssets2026";
import { useModalDialog } from "../utils/useModalDialog";
export function CalendarPirelliBadge({ label = "HARD", compoundCode = "C2", color = "#ffffff", letter = "H", size = 16 }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        background: "rgba(0,0,0,0.5)",
        border: `1px solid ${color}66`,
        borderRadius: "5px",
        padding: "3px 8px",
        boxShadow: `0 2px 6px ${color}22`,
      }}
      title={`Pirelli ${label} (${compoundCode})`}
    >
      <svg width={size} height={size} viewBox="0 0 28 28" style={{ display: "block", flexShrink: 0 }}>
        <circle cx="14" cy="14" r="13" fill="#101118" stroke="#252735" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="10.2" fill="#141624" stroke={color} strokeWidth="2.5" />
        <circle cx="14" cy="14" r="7.8" fill="#0c0d14" />
        <text
          x="14"
          y="14"
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontFamily="'Orbitron', monospace"
          fontWeight="900"
          fontSize="11.5"
          style={{ textShadow: `0 0 4px ${color}88` }}
        >
          {letter}
        </text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: "1" }}>
        <span style={{ fontSize: "0.58rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color }}>
          {compoundCode}
        </span>
        <span style={{ fontSize: "0.48rem", color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {label}
        </span>
      </div>
    </div>
  );
}

const HISTORIC_WINNERS_MAP = {
  australia: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
  ],
  china: [
    { year: 2025, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2019, driver: "Lewis Hamilton", code: "HAM", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2018, driver: "Daniel Ricciardo", code: "RIC", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  japan: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  bahrain: [
    { year: 2025, driver: "George Russell", code: "RUS", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
  ],
  saudi_arabia: [
    { year: 2025, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Sergio Pérez", code: "PER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  miami: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  imola: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2021, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  monaco: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Sergio Pérez", code: "PER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  barcelona: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  spain: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  canada: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  austria: [
    { year: 2025, driver: "George Russell", code: "RUS", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2024, driver: "George Russell", code: "RUS", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
  ],
  silverstone: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Lewis Hamilton", code: "HAM", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
  ],
  great_britain: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Lewis Hamilton", code: "HAM", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
  ],
  belgium: [
    { year: 2025, driver: "Lewis Hamilton", code: "HAM", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2024, driver: "Lewis Hamilton", code: "HAM", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  spa: [
    { year: 2025, driver: "Lewis Hamilton", code: "HAM", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2024, driver: "Lewis Hamilton", code: "HAM", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  hungary: [
    { year: 2025, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  netherlands: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  monza: [
    { year: 2025, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2024, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  italy: [
    { year: 2025, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2024, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  azerbaijan: [
    { year: 2025, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Sergio Pérez", code: "PER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  baku: [
    { year: 2025, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Oscar Piastri", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Sergio Pérez", code: "PER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  singapore: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2022, driver: "Sergio Pérez", code: "PER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  austin: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  united_states: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", teamColor: "#1E41FF", team: "Red Bull" },
  ],
  madrid: [
    { year: 2026, driver: "Inaugural Madring Debut", code: "SAI", team: "Madring 2026 Host", teamColor: "#FFC400" },
    { year: 2025, driver: "Oscar Piastri (Spain)", code: "PIA", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Max Verstappen (Spain)", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen (Spain)", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  mexico: [
    { year: 2025, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2024, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  brazil: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "George Russell", code: "RUS", team: "Mercedes", teamColor: "#00D2BE" },
  ],
  las_vegas: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "George Russell", code: "RUS", team: "Mercedes", teamColor: "#00D2BE" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
  qatar: [
    { year: 2025, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2024, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2021, driver: "Lewis Hamilton", code: "HAM", team: "Mercedes", teamColor: "#00D2BE" },
  ],
  abu_dhabi: [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
  ],
};

function getCircuitHistoricWinners(circuitId) {
  const key = String(circuitId || "").toLowerCase().replace(/[-\s]/g, "_");
  if (HISTORIC_WINNERS_MAP[key]) return HISTORIC_WINNERS_MAP[key];
  return [
    { year: 2025, driver: "Lando Norris", code: "NOR", team: "McLaren", teamColor: "#FF8000" },
    { year: 2024, driver: "Carlos Sainz", code: "SAI", team: "Ferrari", teamColor: "#E8002D" },
    { year: 2023, driver: "Max Verstappen", code: "VER", team: "Red Bull", teamColor: "#1E41FF" },
    { year: 2022, driver: "Charles Leclerc", code: "LEC", team: "Ferrari", teamColor: "#E8002D" },
  ];
}
export default function CalendarRaceModal({
  activeModalRace,
  selectedCircuit,
  onSelectModalRace,
  onClose,
  onSelectCircuit,
  onLaunchPitWall,
  onOpenRadio,
}) {
  const [modalTab, setModalTab] = useState("schedule");
  const raceDossierDialogRef = useModalDialog(Boolean(activeModalRace), onClose);

  const navigateModal = useCallback(
    (direction) => {
      if (!onSelectModalRace) return;
      onSelectModalRace((curr) => {
        if (!curr) return null;
        const currentIdx = SEASON_2026_ROUNDS.findIndex((r) => r.round === curr.round);
        if (currentIdx === -1) return curr;
        let nextIdx = (currentIdx + direction) % SEASON_2026_ROUNDS.length;
        if (nextIdx < 0) nextIdx = SEASON_2026_ROUNDS.length - 1;
        return SEASON_2026_ROUNDS[nextIdx];
      });
    },
    [onSelectModalRace]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeModalRace) return;
      if (e.key === "ArrowLeft") navigateModal(-1);
      else if (e.key === "ArrowRight") navigateModal(1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModalRace, navigateModal]);

  const isGloballyActive = (race) =>
    Boolean(selectedCircuit && race && (selectedCircuit.circuit_id === race.circuit_id || selectedCircuit.round === race.round));

  return (
      <dialog
        ref={raceDossierDialogRef}
        className="gp-native-dialog"
        closedby="any"
        aria-labelledby="calendar-race-modal-title"
        style={{
          maxWidth: "1220px",
          width: "95vw",
          maxHeight: "min(90vh, 840px)",
          overflowY: "auto",
          background: "linear-gradient(155deg, #111420 0%, #090b12 100%)",
          borderTop: "2px solid var(--neon-red)",
          borderRight: "1px solid rgba(255,255,255,0.12)",
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          borderLeft: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "14px",
          boxShadow: "0 25px 80px rgba(0,0,0,0.95), 0 0 35px rgba(232,0,45,0.2)",
          padding: 0,
        }}
      >
        {activeModalRace && (() => {
          const modalSchedule = getWeekendSchedule(activeModalRace);
          const modalWinners = getCircuitHistoricWinners(activeModalRace.circuit_id);
          const isActiveCircuit = isGloballyActive(activeModalRace);

          return (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                padding: "18px 22px 16px 22px",
                boxSizing: "border-box",
              }}
            >
              {/* ── FULL-WIDTH MODAL HERO HEADER ── */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid rgba(255,255,255,0.1)",
                  paddingBottom: "10px",
                  marginBottom: "12px",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                {/* Left: Nationality Badge & Grand Prix Title */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      background: "rgba(232,0,45,0.2)",
                      border: "1px solid var(--neon-red)",
                      color: "var(--neon-red)",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "0.88rem",
                      fontWeight: "900",
                      padding: "4px 9px",
                      borderRadius: "5px",
                      boxShadow: "0 0 10px rgba(232,0,45,0.4)",
                    }}
                  >
                    {activeModalRace.country === "UNITED STATES" ? "USA" : (activeModalRace.country?.slice(0, 3).toUpperCase() || "GP")}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span
                        id="calendar-race-modal-title"
                        style={{
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "1.25rem",
                          fontWeight: "900",
                          color: "#ffffff",
                          letterSpacing: "0.04em",
                          textTransform: "uppercase",
                        }}
                      >
                        {activeModalRace.grand_prix_name}
                      </span>
                      <span
                        style={{
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "0.64rem",
                          color: "var(--neon-red)",
                          background: "rgba(232,0,45,0.15)",
                          border: "1px solid rgba(232,0,45,0.4)",
                          padding: "1px 6px",
                          borderRadius: "3px",
                          fontWeight: "800",
                        }}
                      >
                        ROUND {String(activeModalRace.round).padStart(2, "0")} / 24
                      </span>
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "1px" }}>
                      {activeModalRace.dates}, 2026 · {activeModalRace.circuit_name}, {activeModalRace.city}
                    </div>
                  </div>
                </div>

                {/* Center: Circuit Key Specs Ribbon */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "0.64rem",
                    fontFamily: "'Orbitron', monospace",
                    color: "var(--text-secondary)",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    padding: "4px 10px",
                    borderRadius: "5px",
                  }}
                >
                  <span><strong style={{ color: "#ffffff" }}>{activeModalRace.laps}</strong> LAPS</span>
                  <span>·</span>
                  <span><strong style={{ color: "#ffffff" }}>{activeModalRace.length_km}</strong> KM</span>
                  <span>·</span>
                  <span><strong style={{ color: "#ffffff" }}>{activeModalRace.corners}</strong> TURNS</span>
                  <span>·</span>
                  <span style={{ color: "var(--neon-green)" }}><strong style={{ color: "var(--neon-green)" }}>{activeModalRace.drs_zones}</strong> DRS ZONES</span>
                </div>

                {/* Right: Round Nav & Close Button */}
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <button
                    onClick={() => navigateModal(-1)}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      color: "#ffffff",
                      padding: "4px 9px",
                      borderRadius: "4px",
                      fontSize: "0.68rem",
                      fontFamily: "'Orbitron', monospace",
                      fontWeight: "700",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                  >
                    ◀ PREV
                  </button>
                  <button
                    onClick={() => navigateModal(1)}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      color: "#ffffff",
                      padding: "4px 9px",
                      borderRadius: "4px",
                      fontSize: "0.68rem",
                      fontFamily: "'Orbitron', monospace",
                      fontWeight: "700",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                  >
                    NEXT ▶
                  </button>
                  <button
                    onClick={() => onClose()}
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      color: "#ffffff",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.15s ease",
                      marginLeft: "4px",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "var(--neon-red)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* 2-Column Split Grid */}
              <div
                className="race-modal-split-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.22fr 1fr",
                  gap: "16px",
                  alignItems: "stretch",
                }}
              >
                {/* ════════════ LEFT COLUMN: TIMETABLE & TRACK GUIDE ════════════ */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {/* Tab Switcher: Weekend Timetable vs Track Guide */}
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      onClick={() => setModalTab("schedule")}
                      style={{
                        flex: 1,
                        padding: "7px 12px",
                        borderRadius: "5px",
                        fontSize: "0.70rem",
                        fontFamily: "'Orbitron', monospace",
                        fontWeight: "800",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        background: modalTab === "schedule"
                          ? "linear-gradient(135deg, rgba(232,0,45,0.9), rgba(180,0,30,0.95))"
                          : "rgba(255,255,255,0.04)",
                        border: modalTab === "schedule"
                          ? "1px solid var(--neon-red)"
                          : "1px solid rgba(255,255,255,0.09)",
                        color: modalTab === "schedule" ? "#ffffff" : "var(--text-secondary)",
                        boxShadow: modalTab === "schedule" ? "0 0 12px rgba(232,0,45,0.35)" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      <span>📅</span>
                      <span>WEEKEND TIMETABLE</span>
                    </button>

                    <button
                      onClick={() => setModalTab("telemetry")}
                      style={{
                        flex: 1,
                        padding: "7px 12px",
                        borderRadius: "5px",
                        fontSize: "0.70rem",
                        fontFamily: "'Orbitron', monospace",
                        fontWeight: "800",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        background: modalTab === "telemetry"
                          ? "linear-gradient(135deg, rgba(0,210,190,0.85), rgba(0,160,140,0.9))"
                          : "rgba(255,255,255,0.04)",
                        border: modalTab === "telemetry"
                          ? "1px solid var(--neon-cyan)"
                          : "1px solid rgba(255,255,255,0.09)",
                        color: modalTab === "telemetry" ? "#ffffff" : "var(--text-secondary)",
                        boxShadow: modalTab === "telemetry" ? "0 0 12px rgba(0,210,190,0.35)" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      <span>📁</span>
                      <span>TRACK GUIDE & 2026 SPECS</span>
                    </button>
                  </div>

                  {/* Tab 1: Weekend Schedule 5 Sessions */}
                  {modalTab === "schedule" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {/* Subheader */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "1px 0" }}>
                        <span
                          style={{
                            fontSize: "0.66rem",
                            fontFamily: "'Orbitron', monospace",
                            fontWeight: "800",
                            color: "var(--text-secondary)",
                            letterSpacing: "0.06em",
                          }}
                        >
                          OFFICIAL 2026 FIA TIMETABLE
                        </span>
                        <span
                          style={{
                            fontSize: "0.60rem",
                            fontFamily: "'Orbitron', monospace",
                            fontWeight: "700",
                            color: "var(--neon-green)",
                            background: "rgba(0, 204, 68, 0.14)",
                            border: "1px solid rgba(0, 204, 68, 0.35)",
                            padding: "2px 6px",
                            borderRadius: "3px",
                          }}
                        >
                          ● CONFIRMED
                        </span>
                      </div>

                      {/* 5 Sessions List */}
                      {modalSchedule.map((s, idx) => {
                        const sessionName = s.name || s.session || "";
                        const lowerName = sessionName.toLowerCase();
                        const isSprint = lowerName.includes("sprint") || s.type === "sprint" || s.type === "sprint_quali";
                        const isSprintQuali = isSprint && (lowerName.includes("quali") || s.type === "sprint_quali");
                        const isSprintRace = isSprint && !isSprintQuali;
                        const isRace = !isSprint && (lowerName.includes("race") || lowerName.includes("grand prix") || s.type === "race");
                        const isQuali = !isSprint && (lowerName.includes("quali") || s.type === "qualifying");
                        const isFP1 = sessionName === "Practice 1" || s.id === "fp1";
                        const isFP2 = sessionName === "Practice 2" || s.id === "fp2";
                        const isFP3 = sessionName === "Practice 3" || s.id === "fp3";

                        let badgeColor = "#00f0ff";
                        let badgeBg = "rgba(0, 240, 255, 0.14)";
                        let badgeBorder = "rgba(0, 240, 255, 0.4)";
                        let badgeText = "FP1";

                        if (isSprintQuali) {
                          badgeColor = "#facc15";
                          badgeBg = "rgba(250, 204, 21, 0.16)";
                          badgeBorder = "rgba(250, 204, 21, 0.5)";
                          badgeText = "⚡ SQ";
                        } else if (isSprintRace) {
                          badgeColor = "#ff9800";
                          badgeBg = "rgba(255, 152, 0, 0.18)";
                          badgeBorder = "rgba(255, 152, 0, 0.55)";
                          badgeText = "⚡ SPRINT";
                        } else if (isRace) {
                          badgeColor = "#ff3d00";
                          badgeBg = "rgba(255, 61, 0, 0.18)";
                          badgeBorder = "rgba(255, 61, 0, 0.6)";
                          badgeText = "🏆 RACE";
                        } else if (isQuali) {
                          badgeColor = "#c084fc";
                          badgeBg = "rgba(192, 132, 252, 0.18)";
                          badgeBorder = "rgba(192, 132, 252, 0.55)";
                          badgeText = "🏁 QUALI";
                        } else if (isFP3) {
                          badgeColor = "#2979ff";
                          badgeBg = "rgba(41, 121, 255, 0.16)";
                          badgeBorder = "rgba(41, 121, 255, 0.5)";
                          badgeText = "FP3";
                        } else if (isFP2) {
                          badgeColor = "#00e676";
                          badgeBg = "rgba(0, 230, 118, 0.16)";
                          badgeBorder = "rgba(0, 230, 118, 0.5)";
                          badgeText = "FP2";
                        }

                        return (
                          <div
                            key={idx}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "7px 11px",
                              borderRadius: "6px",
                              background: isRace
                                ? "linear-gradient(90deg, rgba(232,0,45,0.14) 0%, rgba(20,10,14,0.4) 100%)"
                                : "rgba(255,255,255,0.025)",
                              border: `1px solid ${isRace ? "rgba(232,0,45,0.45)" : isQuali ? "rgba(192,132,252,0.3)" : "rgba(255,255,255,0.06)"}`,
                              boxShadow: isRace ? "0 0 12px rgba(232,0,45,0.15)" : "none",
                            }}
                          >
                            {/* Left Badge & Day */}
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: "120px" }}>
                              <span
                                style={{
                                  fontFamily: "'Orbitron', monospace",
                                  fontSize: "0.66rem",
                                  fontWeight: "900",
                                  color: badgeColor,
                                  background: badgeBg,
                                  border: `1px solid ${badgeBorder}`,
                                  padding: "2px 7px",
                                  borderRadius: "4px",
                                  minWidth: "46px",
                                  textAlign: "center",
                                  letterSpacing: "0.04em",
                                }}
                              >
                                {badgeText}
                              </span>
                              <span
                                style={{
                                  fontFamily: "'Orbitron', monospace",
                                  fontSize: "0.66rem",
                                  color: "var(--text-secondary)",
                                  fontWeight: "700",
                                }}
                              >
                                {s.day.toUpperCase()}
                              </span>
                            </div>

                            {/* Center: Title & Subtitle */}
                            <div style={{ flex: 1, padding: "0 10px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <span
                                  style={{
                                    fontFamily: "'Orbitron', monospace",
                                    fontSize: "0.78rem",
                                    fontWeight: "800",
                                    color: isRace ? "#ffffff" : "#f1f3f9",
                                  }}
                                >
                                  {sessionName}
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.56rem",
                                    fontFamily: "'Orbitron', monospace",
                                    fontWeight: "800",
                                    color: badgeColor,
                                    background: badgeBg,
                                    padding: "1px 5px",
                                    borderRadius: "3px",
                                    border: `1px solid ${badgeBorder}`,
                                  }}
                                >
                                  {isSprintQuali
                                    ? "SQ1 / SQ2 / SQ3 · SPRINT GRID"
                                    : isSprintRace
                                    ? "~100 KM SPRINT · 8-1 PTS"
                                    : isRace
                                    ? `${activeModalRace.laps} LAPS · 25 PTS`
                                    : isQuali
                                    ? "KNOCKOUT SHOOTOUT"
                                    : "60 MINS · TIMED"}
                                </span>
                              </div>
                              <div
                                style={{
                                  fontSize: "0.62rem",
                                  color: "var(--text-dim)",
                                  marginTop: "2px",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {isSprintQuali
                                  ? "SQ1 / SQ2 / SQ3 Knockout Qualifying for Saturday Sprint Starting Order"
                                  : isSprintRace
                                  ? "100km Flat-Out Sprint Dash · Top 8 Score Championship Points (8-7-6-5-4-3-2-1)"
                                  : isRace
                                  ? `Official 2026 World Championship Grand Prix · ${activeModalRace.laps} Laps · 25 Points to Winner`
                                  : isQuali
                                  ? "Q1 / Q2 / Q3 Knockout Shootout · Pole Position Battle & Official Grid Decider"
                                  : isFP1
                                  ? "Aero Baseline & Initial 2026 Hybrid Power Unit Calibration"
                                  : isFP2
                                  ? "Race Simulation Stints & Thermal Tire Degradation Analysis"
                                  : "Final Qualifying Trim Preparation & Low-Fuel Simulation Runs"}
                              </div>
                            </div>

                            {/* Right: Local Track Time */}
                            <div
                              style={{
                                fontFamily: "'Orbitron', monospace",
                                fontSize: "0.74rem",
                                fontWeight: "800",
                                color: isRace ? "#ffffff" : "#d8dce8",
                                background: isRace ? "rgba(232,0,45,0.25)" : "rgba(0,0,0,0.45)",
                                border: `1px solid ${isRace ? "var(--neon-red)" : "rgba(255,255,255,0.1)"}`,
                                padding: "3px 9px",
                                borderRadius: "4px",
                                letterSpacing: "0.04em",
                                minWidth: "98px",
                                textAlign: "center",
                              }}
                            >
                              {s.time}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Tab 2: Track Guide & 2026 Specs */
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {/* Split SVG Vector + Matrix */}
                      <div className="race-modal-subgrid" style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: "8px", alignItems: "stretch" }}>
                        <div
                          style={{
                            height: "160px",
                            background: "rgba(0,0,0,0.4)",
                            borderRadius: "7px",
                            border: "1px solid rgba(255,255,255,0.08)",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                            padding: "6px",
                          }}
                        >
                          <div style={{ position: "absolute", top: "5px", left: "8px", fontSize: "0.60rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-cyan)" }}>
                            🌀 2026 ACTIVE AERO & DRS ZONES
                          </div>
                          <svg
                            viewBox="0 0 500 500"
                            style={{
                              width: "88%",
                              height: "88%",
                              maxHeight: "140px",
                              filter: "drop-shadow(0 0 8px rgba(0, 210, 190, 0.45))",
                            }}
                          >
                            <defs>
                              <linearGradient id="pitTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#00d2be" />
                                <stop offset="50%" stopColor="#ffffff" />
                                <stop offset="100%" stopColor="#e8002d" />
                              </linearGradient>
                            </defs>
                            <path
                              d={OFFICIAL_CIRCUIT_PATHS[activeModalRace.circuit_id] || OFFICIAL_CIRCUIT_PATHS.australia}
                              fill="none"
                              stroke="rgba(255, 255, 255, 0.12)"
                              strokeWidth="24"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d={OFFICIAL_CIRCUIT_PATHS[activeModalRace.circuit_id] || OFFICIAL_CIRCUIT_PATHS.australia}
                              fill="none"
                              stroke="url(#pitTrackGrad)"
                              strokeWidth="13"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <circle r="12" fill="var(--neon-red)" style={{ filter: "drop-shadow(0 0 8px #ff1801)" }}>
                              <animateMotion
                                dur="8s"
                                repeatCount="indefinite"
                                path={OFFICIAL_CIRCUIT_PATHS[activeModalRace.circuit_id] || OFFICIAL_CIRCUIT_PATHS.australia}
                              />
                            </circle>
                          </svg>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "5px" }}>
                          {[
                            { label: "Laps & Distance", value: `${activeModalRace.laps} Laps`, sub: `${(activeModalRace.laps * activeModalRace.length_km).toFixed(1)} km` },
                            { label: "Circuit Length", value: `${activeModalRace.length_km} km`, sub: "FIA Grade 1" },
                            { label: "Corners", value: `${activeModalRace.corners}`, sub: "Apex Turns" },
                            { label: "Aero Zones", value: `${activeModalRace.drs_zones} DRS / Aero`, sub: "X/Z Mode" },
                            { label: "First GP", value: `${activeModalRace.first_gp}`, sub: "History" },
                            { label: "Lap Record", value: activeModalRace.lap_record?.time || "1:19.813", sub: activeModalRace.lap_record?.driver || "C. Leclerc" },
                          ].map((item, idx) => (
                            <div
                              key={idx}
                              style={{
                                background: "rgba(255,255,255,0.03)",
                                padding: "5px 7px",
                                borderRadius: "5px",
                                border: "1px solid rgba(255,255,255,0.06)",
                              }}
                            >
                              <div style={{ fontSize: "0.56rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>
                                {item.label}
                              </div>
                              <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.78rem", fontWeight: "800", color: "#fff", marginTop: "1px" }}>
                                {item.value}
                              </div>
                              <div style={{ fontSize: "0.54rem", color: "var(--text-dim)" }}>
                                {item.sub}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 2026 Technical Blueprint */}
                      <div
                        style={{
                          background: "rgba(0, 210, 190, 0.05)",
                          borderTop: "1px solid rgba(0, 210, 190, 0.2)",
                          borderRight: "1px solid rgba(0, 210, 190, 0.2)",
                          borderBottom: "1px solid rgba(0, 210, 190, 0.2)",
                          borderLeft: "3px solid var(--neon-cyan)",
                          borderRadius: "5px",
                          padding: "7px 10px",
                        }}
                      >
                        <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.66rem", color: "var(--neon-cyan)", fontWeight: "800" }}>
                          2026 TECHNICAL BLUEPRINT: ACTIVE AERO & 350KW HYBRID
                        </div>
                        <div style={{ fontSize: "0.66rem", color: "var(--text-secondary)", marginTop: "2px", lineHeight: "1.3" }}>
                          X-Mode low drag enabled across {activeModalRace.drs_zones} straight sectors. 350kW MGU-K recovery generates ~4.2 MJ per lap for Manual Override Mode (MOM) deployment.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Left Footer Shortcuts */}
                  <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", marginTop: "auto", paddingTop: "2px" }}>
                    Keyboard shortcuts: ← / → cycle rounds · ESC to close
                  </div>
                </div>

                {/* ════════════ RIGHT COLUMN: VISUALS, CHAMPIONS & STRATEGY ════════════ */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {/* Card 1: Track Action Photography Banner */}
                  <div
                    style={{
                      height: "170px",
                      borderRadius: "7px",
                      background: `url('${getRaceCardImage(activeModalRace.circuit_id)}') center center / cover no-repeat`,
                      border: "1px solid rgba(255,255,255,0.12)",
                      boxShadow: "0 6px 20px rgba(0,0,0,0.5)",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.7) 100%)",
                        pointerEvents: "none",
                      }}
                    />

                    {/* Circuit Name Badge on Photo */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "8px",
                        left: "10px",
                        background: "rgba(0,0,0,0.65)",
                        backdropFilter: "blur(6px)",
                        border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: "4px",
                        padding: "3px 8px",
                        fontSize: "0.64rem",
                        fontFamily: "'Orbitron', monospace",
                        color: "#ffffff",
                        fontWeight: "700",
                      }}
                    >
                      📍 {activeModalRace.circuit_name} · {activeModalRace.city}
                    </div>

                    {/* Weather pill on photo */}
                    {activeModalRace.weather && (
                      <div
                        style={{
                          position: "absolute",
                          bottom: "8px",
                          right: "10px",
                          background: "rgba(0,0,0,0.65)",
                          backdropFilter: "blur(6px)",
                          border: "1px solid rgba(255,255,255,0.15)",
                          borderRadius: "4px",
                          padding: "3px 8px",
                          fontSize: "0.62rem",
                          fontFamily: "'Orbitron', monospace",
                          color: "#ffffff",
                          fontWeight: "700",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <span>{activeModalRace.weather.icon || "☀️"}</span>
                        <span>{activeModalRace.weather.air_temp}°C AIR</span>
                        <span style={{ color: "var(--neon-green)" }}>· {activeModalRace.weather.rain_chance}% RAIN</span>
                      </div>
                    )}
                  </div>

                  {/* Card 2: Historic Podium Champions (2022-2025) */}
                  <div
                    style={{
                      background: "rgba(255,255,255,0.025)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "7px",
                      padding: "8px 10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontFamily: "'Orbitron', monospace", fontSize: "0.68rem", fontWeight: "800", color: "var(--neon-yellow)" }}>
                        <span>🏆</span>
                        <span>HISTORIC PODIUM CHAMPIONS (2022-2025)</span>
                      </div>
                      <span style={{ fontSize: "0.58rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>
                        RECENT WINNERS
                      </span>
                    </div>

                    {/* 4 Winners Grid */}
                    <div className="race-modal-winners-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
                      {modalWinners.map((w, wIdx) => {
                        const faceUrl = getDriverFaceUrl(w.code);
                        const yearColor = w.year === 2025 ? "#ffd700" : w.year === 2024 ? "#e2e8f0" : w.year === 2023 ? "#fbbf24" : "#94a3b8";
                        return (
                          <div
                            key={wIdx}
                            style={{
                              background: "rgba(0,0,0,0.45)",
                              border: "1px solid rgba(255,255,255,0.07)",
                              borderRadius: "5px",
                              padding: "6px 4px",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              textAlign: "center",
                              gap: "3px",
                            }}
                          >
                            <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.60rem", color: yearColor, fontWeight: "800" }}>
                              {w.year}
                            </span>

                            {/* Driver Avatar with Team Glow */}
                            <div
                              style={{
                                width: "34px",
                                height: "34px",
                                borderRadius: "50%",
                                border: `1.5px solid ${w.teamColor || "var(--neon-cyan)"}`,
                                boxShadow: `0 0 6px ${w.teamColor || "var(--neon-cyan)"}44`,
                                overflow: "hidden",
                                background: "rgba(255,255,255,0.06)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {faceUrl ? (
                                <img
                                  src={faceUrl}
                                  alt={w.driver}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                              ) : (
                                <span style={{ fontSize: "0.64rem", fontWeight: "800", color: "#fff" }}>
                                  {w.code}
                                </span>
                              )}
                            </div>

                            {/* Driver Name */}
                            <div
                              style={{
                                fontSize: "0.68rem",
                                fontWeight: "800",
                                color: "#ffffff",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                maxWidth: "100%",
                                fontFamily: "'Orbitron', monospace",
                              }}
                            >
                              {w.driver.split(" ").slice(-1)[0]}
                            </div>

                            {/* Team */}
                            <div
                              style={{
                                fontSize: "0.56rem",
                                color: "var(--text-dim)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                maxWidth: "100%",
                              }}
                            >
                              {w.team}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card 3: Forecast & Strategy */}
                  <div
                    style={{
                      background: "rgba(255,255,255,0.025)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "7px",
                      padding: "8px 10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.68rem", fontWeight: "800", color: "var(--neon-cyan)", display: "flex", alignItems: "center", gap: "5px" }}>
                      <span>☁️</span>
                      <span>WEATHER BAROMETRICS & STRATEGY FORECAST</span>
                    </div>

                    <div className="race-modal-subgrid" style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: "8px", alignItems: "stretch" }}>
                      <div
                        style={{
                          background: "rgba(0,0,0,0.35)",
                          border: "1px solid rgba(255,255,255,0.06)",
                          borderRadius: "5px",
                          padding: "6px 8px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div style={{ fontSize: "0.56rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)" }}>
                          ATMOSPHERICS
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "5px", marginTop: "1px" }}>
                          <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.1rem", fontWeight: "900", color: "#ffffff" }}>
                            {activeModalRace.weather?.air_temp || 23}° / {activeModalRace.weather?.track_temp || 34}°
                          </span>
                          <span style={{ fontSize: "1rem" }}>{activeModalRace.weather?.icon || "☀️"}</span>
                        </div>
                        <div style={{ fontSize: "0.58rem", color: "var(--text-secondary)", marginTop: "2px", lineHeight: "1.25" }}>
                          {activeModalRace.weather?.condition || "Optimal track grip conditions."}
                        </div>
                      </div>

                      <div
                        style={{
                          background: "rgba(0,0,0,0.35)",
                          border: "1px solid rgba(255,255,255,0.06)",
                          borderRadius: "5px",
                          padding: "6px 8px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: "0.56rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)" }}>
                            TIRE STRATEGY PROJECTION
                          </span>
                          <span style={{ fontSize: "0.52rem", color: "var(--neon-green)", fontFamily: "'Orbitron', monospace", fontWeight: "800" }}>
                            OPTIMAL 1-STOP
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: "6px", margin: "3px 0" }}>
                          <CalendarPirelliBadge label="HARD" compoundCode={activeModalRace.compounds?.[0] || "C2"} color="#ffffff" letter="H" size={13} />
                          <CalendarPirelliBadge label="MED" compoundCode={activeModalRace.compounds?.[1] || "C3"} color="#ffd700" letter="M" size={13} />
                          <CalendarPirelliBadge label="SOFT" compoundCode={activeModalRace.compounds?.[2] || "C4"} color="#ff1801" letter="S" size={13} />
                        </div>
                        <div style={{ fontSize: "0.58rem", color: "var(--text-secondary)", lineHeight: "1.25" }}>
                          Allocated: {activeModalRace.compounds?.join(" · ") || "C2 · C3 · C4"}. Recommended pit window: {(() => {
                            const w = String(activeModalRace?.tire_wear || activeModalRace?.circuit_metrics?.tire_wear || "MEDIUM").toUpperCase();
                            const m = w === "LOW" ? 0.45 : w === "HIGH" ? 0.30 : 0.38;
                            const x = w === "LOW" ? 0.55 : w === "HIGH" ? 0.42 : 0.48;
                            return `Lap ${Math.round((activeModalRace.laps || 58) * m)}–${Math.round((activeModalRace.laps || 58) * x)}`;
                          })()} under green flag conditions.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "auto", paddingTop: "2px" }}>
                    <button
                      onClick={() => {
                        if (onSelectCircuit) onSelectCircuit(activeModalRace);
                        onClose();
                      }}
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.18)",
                        color: "#ffffff",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.68rem",
                        fontWeight: "700",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                    >
                      SET ACTIVE CIRCUIT
                    </button>

                    {onOpenRadio && (
                      <button
                        type="button"
                        onClick={() => onOpenRadio?.()}
                        style={{
                          background: "rgba(0, 210, 190, 0.15)",
                          border: "1px solid rgba(0, 210, 190, 0.45)",
                          color: "var(--neon-cyan)",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "0.70rem",
                          fontWeight: "800",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <span>📻 GP RADIO</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        if (onLaunchPitWall) {
                          onLaunchPitWall(activeModalRace);
                        } else if (onSelectCircuit) {
                          onSelectCircuit(activeModalRace);
                        }
                        onClose();
                      }}
                      style={{
                        background: isActiveCircuit
                          ? "rgba(0, 204, 68, 0.25)"
                          : "linear-gradient(90deg, #e8002d 0%, #ff1801 100%)",
                        border: isActiveCircuit ? "1px solid var(--neon-green)" : "none",
                        color: isActiveCircuit ? "var(--neon-green)" : "#ffffff",
                        padding: "6px 14px",
                        borderRadius: "4px",
                        fontFamily: "'Orbitron', monospace",
                        fontSize: "0.70rem",
                        fontWeight: "800",
                        cursor: "pointer",
                        boxShadow: isActiveCircuit ? "0 0 14px rgba(0,204,68,0.4)" : "0 0 14px rgba(232,0,45,0.45)",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.02)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                    >
                      {isActiveCircuit ? "ACTIVE ON WALL" : "LAUNCH PIT WALL 🏎️"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </dialog>
  );
}
