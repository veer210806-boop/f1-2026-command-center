// ============================================================
// CalendarView.jsx — Official F1 2026 Season Calendar & Race Cards
// Modeled directly after formula1.com/en/racing/2026
// Featuring verified official race card background photography
// ============================================================
import { useState, useMemo, memo } from "react";
import { OFFICIAL_CIRCUIT_PATHS } from "../data/officialCircuitSvgs";
import { SEASON_2026_ROUNDS } from "../data/calendar2026";
import { getRaceCardImage, isSprintWeekend } from "../data/f1CalendarMedia2026";
import TeamRadioModal from "./TeamRadioModal";
import CalendarRaceModal, { CalendarPirelliBadge } from "./CalendarRaceModal";

export { CalendarPirelliBadge };

const NIGHT_CIRCUITS = ["bahrain", "saudi_arabia", "singapore", "las_vegas", "qatar", "abu_dhabi"];
const STREET_CIRCUITS = ["australia", "saudi_arabia", "miami", "monaco", "canada", "madrid", "azerbaijan", "singapore", "las_vegas"];
const HIGH_SPEED_CIRCUITS = ["monza", "belgium", "silverstone", "japan", "austria"];

const COUNTRY_IOC_MAP = {
  AUSTRALIA: "AUS",
  CHINA: "CHN",
  JAPAN: "JPN",
  BAHRAIN: "BHR",
  "SAUDI ARABIA": "KSA",
  "UNITED STATES": "USA",
  USA: "USA",
  CANADA: "CAN",
  MONACO: "MCO",
  SPAIN: "ESP",
  AUSTRIA: "AUT",
  "GREAT BRITAIN": "GBR",
  "UNITED KINGDOM": "GBR",
  UK: "GBR",
  BELGIUM: "BEL",
  HUNGARY: "HUN",
  NETHERLANDS: "NLD",
  ITALY: "ITA",
  AZERBAIJAN: "AZE",
  SINGAPORE: "SGP",
  MEXICO: "MEX",
  BRAZIL: "BRA",
  QATAR: "QAT",
  "UNITED ARAB EMIRATES": "UAE",
  ABU_DHABI: "UAE",
  "ABU DHABI": "UAE",
};

function getCountryIocCode(country = "") {
  const upper = String(country || "").trim().toUpperCase();
  if (COUNTRY_IOC_MAP[upper]) return COUNTRY_IOC_MAP[upper];
  return upper.slice(0, 3) || "FIA";
}

function CalendarView({ selectedCircuit, onSelectCircuit, onLaunchPitWall }) {
  const initialRound = selectedCircuit?.round || 1;
  const [inspectedRoundNum, setInspectedRoundNum] = useState(initialRound);
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "dossier" | "matrix"
  const [filterMode, setFilterMode] = useState("all"); // "all" | "sprint" | "night" | "street" | "highspeed" | "first_half" | "second_half"
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState("round"); // "round" | "length" | "laps"
  const [activeModalRace, setActiveModalRace] = useState(null);
  const [isRadioModalOpen, setIsRadioModalOpen] = useState(false);

  // Currently inspected race in split dossier view
  const inspectedRace = useMemo(() => {
    return SEASON_2026_ROUNDS.find((r) => r.round === inspectedRoundNum) || SEASON_2026_ROUNDS[0];
  }, [inspectedRoundNum]);

  // Filtered & sorted rounds for Cards view
  const filteredRounds = useMemo(() => {
    let list = [...SEASON_2026_ROUNDS];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((r) => 
        r.country.toLowerCase().includes(q) ||
        r.grand_prix_name.toLowerCase().includes(q) ||
        r.circuit_name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        String(r.round).includes(q)
      );
    }
    if (filterMode === "sprint") {
      list = list.filter((r) => isSprintWeekend(r.round));
    } else if (filterMode === "night") {
      list = list.filter((r) => NIGHT_CIRCUITS.includes(r.circuit_id));
    } else if (filterMode === "street") {
      list = list.filter((r) => STREET_CIRCUITS.includes(r.circuit_id));
    } else if (filterMode === "highspeed") {
      list = list.filter((r) => HIGH_SPEED_CIRCUITS.includes(r.circuit_id));
    } else if (filterMode === "first_half") {
      list = list.filter((r) => r.round <= 12);
    } else if (filterMode === "second_half") {
      list = list.filter((r) => r.round >= 13);
    }
    if (sortMode === "round") {
      list.sort((a, b) => a.round - b.round);
    } else if (sortMode === "length") {
      list.sort((a, b) => (b.length_km || 0) - (a.length_km || 0));
    } else if (sortMode === "laps") {
      list.sort((a, b) => (b.laps || 0) - (a.laps || 0));
    }
    return list;
  }, [filterMode, searchQuery, sortMode]);

  const isGloballyActive = (race) => {
    if (!selectedCircuit || !race) return false;
    return selectedCircuit.circuit_id === race.circuit_id || selectedCircuit.round === race.round;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", minHeight: "840px" }}>
      <style>{`
        @keyframes pulseBeacon {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.15); opacity: 1; box-shadow: 0 0 10px rgba(232, 0, 45, 0.9); }
        }
      `}</style>

      {/* ════════ TIER 1: UNIFIED CALENDAR MISSION GANTRY DECK (44px) ════════ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          background: "linear-gradient(180deg, rgba(16, 20, 32, 0.98) 0%, rgba(9, 12, 19, 0.98) 100%)",
          borderTop: "2px solid var(--neon-red)",
          borderRight: "1px solid rgba(255, 255, 255, 0.12)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
          borderLeft: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: "8px",
          padding: "6px 14px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.65)",
          flexWrap: "wrap",
          minHeight: "44px",
          boxSizing: "border-box",
        }}
      >
        {/* Left: Return, Title & Next GP Beacon */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            aria-label="Return to Pit Wall"
            onClick={() => {
              if (onLaunchPitWall) onLaunchPitWall(inspectedRace);
            }}
            title="Return to Pit Wall"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Orbitron', monospace",
              fontSize: "0.8rem",
              color: "var(--text-secondary)",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--neon-red)"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
          >
            ←
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.86rem", fontWeight: "900", color: "#ffffff", letterSpacing: "0.08em" }}>
              <span style={{ color: "var(--neon-red)" }}>F1</span> SCHEDULE 2026
            </span>
            <span style={{ fontSize: "0.60rem", fontFamily: "'Orbitron', monospace", color: "var(--text-secondary)", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", padding: "1px 6px", borderRadius: "3px", fontWeight: "700" }}>
              24 FIA ROUNDS
            </span>
          </div>

          {/* Active Grand Prix Live Beacon Capsule */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(232, 0, 45, 0.12)",
              border: "1px solid rgba(232, 0, 45, 0.35)",
              padding: "2.5px 8px",
              borderRadius: "4px",
              fontSize: "0.66rem",
              fontFamily: "'Orbitron', monospace",
              fontWeight: "800",
            }}
          >
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--neon-red)", animation: "pulseBeacon 1.5s infinite" }} />
            <span style={{ color: "var(--neon-red)" }}>ACTIVE:</span>
            <span style={{ color: "#ffffff" }}>
              R{String(selectedCircuit?.round || 1).padStart(2, "0")} {String(selectedCircuit?.country || "AUSTRALIA").toUpperCase()} ({selectedCircuit?.month || "MAR"} {selectedCircuit?.day_range || "06-08"})
            </span>
          </div>
        </div>

        {/* Center: Season Telemetry Micro-Pill */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.62rem", fontFamily: "'Orbitron', monospace", color: "var(--text-dim)" }}>
          <span>⚡ 6 SPRINTS</span>
          <span>·</span>
          <span>🛣️ {STREET_CIRCUITS.length} STREETS</span>
          <span>·</span>
          <span>📏 24 CIRCUITS</span>
        </div>

        {/* Right: View Switcher & Active Circuit Pill */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              display: "flex",
              background: "rgba(0, 0, 0, 0.4)",
              padding: "2px",
              borderRadius: "5px",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <button
              onClick={() => setViewMode("cards")}
              style={{
                background: viewMode === "cards" ? "linear-gradient(135deg, rgba(232,0,45,0.9) 0%, rgba(180,0,30,0.95) 100%)" : "transparent",
                color: viewMode === "cards" ? "#ffffff" : "var(--text-secondary)",
                border: "none",
                padding: "3px 10px",
                borderRadius: "3px",
                fontFamily: "'Orbitron', monospace",
                fontSize: "0.66rem",
                fontWeight: "800",
                cursor: "pointer",
                boxShadow: viewMode === "cards" ? "0 0 10px rgba(232,0,45,0.35)" : "none",
                transition: "all 0.15s ease",
              }}
            >
              🏁 RACE CARDS
            </button>
            <button
              onClick={() => setViewMode("dossier")}
              style={{
                background: viewMode === "dossier" ? "linear-gradient(135deg, rgba(232,0,45,0.9) 0%, rgba(180,0,30,0.95) 100%)" : "transparent",
                color: viewMode === "dossier" ? "#ffffff" : "var(--text-secondary)",
                border: "none",
                padding: "3px 10px",
                borderRadius: "3px",
                fontFamily: "'Orbitron', monospace",
                fontSize: "0.66rem",
                fontWeight: "800",
                cursor: "pointer",
                boxShadow: viewMode === "dossier" ? "0 0 10px rgba(232,0,45,0.35)" : "none",
                transition: "all 0.15s ease",
              }}
            >
              📊 SPLIT DOSSIER
            </button>
          </div>

          {selectedCircuit && (
            <div
              style={{
                background: "rgba(0,204,68,0.12)",
                border: "1px solid rgba(0,204,68,0.35)",
                padding: "3px 8px",
                borderRadius: "4px",
                color: "var(--neon-green)",
                fontFamily: "'Orbitron', monospace",
                fontSize: "0.64rem",
                fontWeight: "800",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--neon-green)" }} />
              <span>ACTIVE: R{selectedCircuit.round || 1} {selectedCircuit.city?.toUpperCase() || "MELBOURNE"}</span>
            </div>
          )}
        </div>
      </div>

      {/* ════════ TIER 2: UNIFIED COMMAND & HIGH-SPEED FILTER STRIP (42px) ════════ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          padding: "5px 12px",
          background: "rgba(14, 17, 27, 0.95)",
          borderRadius: "7px",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
          flexWrap: "wrap",
        }}
      >
        {/* Real-time Search Input */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", width: "230px", position: "relative" }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Search GP, Circuit, City..."
            style={{
              width: "100%",
              background: "rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "4px",
              padding: "5px 10px",
              color: "#fff",
              fontSize: "0.74rem",
              fontFamily: "'Rajdhani', sans-serif",
              outline: "none",
              transition: "border-color 0.2s ease",
            }}
            onFocus={(e) => { e.target.style.borderColor = "var(--neon-red)"; }}
            onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              style={{ position: "absolute", right: "6px", background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer", fontSize: "0.76rem" }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Quick Filter Category Pills */}
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "0.60rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace", marginRight: "2px" }}>
            FILTER:
          </span>
          {[
            { id: "all", label: "ALL (24)" },
            { id: "sprint", label: "⚡ SPRINT (6)" },
            { id: "night", label: "🌃 NIGHT (6)" },
            { id: "street", label: `🛣️ STREET (${STREET_CIRCUITS.length})` },
            { id: "highspeed", label: "🏎️ FAST (5)" },
            { id: "first_half", label: "R01-12" },
            { id: "second_half", label: "R13-24" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterMode(f.id)}
              style={{
                background: filterMode === f.id ? "rgba(232,0,45,0.22)" : "rgba(255,255,255,0.03)",
                color: filterMode === f.id ? "var(--neon-red)" : "var(--text-secondary)",
                border: `1px solid ${filterMode === f.id ? "var(--neon-red)" : "rgba(255,255,255,0.07)"}`,
                borderRadius: "3px",
                padding: "3px 8px",
                fontFamily: "'Orbitron', monospace",
                fontSize: "0.62rem",
                fontWeight: "700",
                cursor: "pointer",
                transition: "all 0.12s ease",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort Controls & Counter */}
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <span style={{ fontSize: "0.60rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>
            SORT:
          </span>
          {[
            { id: "round", label: "🗓️ ROUND" },
            { id: "length", label: "📏 LENGTH" },
            { id: "laps", label: "🔄 LAPS" },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSortMode(s.id)}
              style={{
                background: sortMode === s.id ? "rgba(0,210,190,0.18)" : "rgba(255,255,255,0.03)",
                color: sortMode === s.id ? "var(--neon-cyan)" : "var(--text-secondary)",
                border: `1px solid ${sortMode === s.id ? "var(--neon-cyan)" : "rgba(255,255,255,0.07)"}`,
                borderRadius: "3px",
                padding: "3px 7px",
                fontFamily: "'Orbitron', monospace",
                fontSize: "0.62rem",
                fontWeight: "700",
                cursor: "pointer",
                transition: "all 0.12s ease",
              }}
            >
              {s.label}
            </button>
          ))}

          <span style={{ fontSize: "0.60rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-green)", background: "rgba(0,204,68,0.12)", border: "1px solid rgba(0,204,68,0.3)", padding: "2px 6px", borderRadius: "3px", marginLeft: "4px", fontWeight: "700" }}>
            {filteredRounds.length} RACES
          </span>
        </div>
      </div>

      {/* ── Race Cards Grid (F1.com Photography + Cyberpunk HUD) ── */}
      {viewMode === "cards" && (
        <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 310px), 1fr))",
              gap: "16px",
            }}
          >
            {filteredRounds.map((race) => {
              const bgImage = getRaceCardImage(race.circuit_id);
              const isSprint = isSprintWeekend(race.round);
              const isActive = isGloballyActive(race);
              const isNight = NIGHT_CIRCUITS.includes(race.circuit_id);
              const isStreet = STREET_CIRCUITS.includes(race.circuit_id);

              return (
                <div
                  key={race.round}
                  className="gpu-circuit-card"
                  role="button"
                  tabIndex={0}
                  aria-label={`Open Round ${race.round} ${race.grand_prix_name} weekend dossier`}
                  onClick={() => setActiveModalRace(race)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveModalRace(race);
                    }
                  }}
                  style={{
                    minHeight: "355px",
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                    cursor: "pointer",
                    borderTop: `3px solid ${isActive ? "var(--neon-green)" : isSprint ? "#ffdd00" : "rgba(255,255,255,0.18)"}`,
                    borderRight: "1px solid rgba(255,255,255,0.08)",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                    borderLeft: "1px solid rgba(255,255,255,0.08)",
                    background: "#0c0f1a",
                    boxShadow: isActive
                      ? "0 10px 28px rgba(0,204,68,0.3)"
                      : "0 8px 24px rgba(0,0,0,0.65)",
                    transition: "transform 0.2s ease, border-color 0.2s ease",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-6px)";
                    e.currentTarget.style.boxShadow = "0 18px 44px rgba(0,0,0,0.9)";
                    e.currentTarget.style.borderTopColor = "var(--neon-red)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = isActive
                      ? "0 14px 34px rgba(0,204,68,0.3)"
                      : "0 10px 30px rgba(0,0,0,0.65)";
                    e.currentTarget.style.borderTopColor = isActive
                      ? "var(--neon-green)"
                      : isSprint
                      ? "#ffdd00"
                      : "rgba(255,255,255,0.18)";
                  }}
                >
                  {/* High-Performance Lazy-Loaded Background Photography */}
                  {bgImage && (
                    <img
                      src={bgImage}
                      alt={`${race.grand_prix_name || race.circuit_id} circuit view`}
                      loading="lazy"
                      decoding="async"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center center",
                        pointerEvents: "none",
                        zIndex: 0,
                      }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}

                  {/* Vibrant Edge-Only Contrast Vignette (Clear, bright photographic display) */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(180deg, rgba(8,10,18,0.5) 0%, rgba(8,10,18,0.08) 18%, transparent 28%, transparent 64%, rgba(6,7,12,0.8) 88%, rgba(6,7,12,0.96) 100%)",
                      pointerEvents: "none",
                      zIndex: 1,
                    }}
                  />

                  {/* Subtle Top-Right Atmospheric Glow */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage:
                        "radial-gradient(circle at 85% 15%, rgba(232,0,45,0.08) 0%, transparent 40%)",
                      pointerEvents: "none",
                    }}
                  />

                  {/* ── CARD TOP BAR: Round, Sprint, Weather & Flag ── */}
                  <div
                    style={{
                      position: "relative",
                      zIndex: 2,
                      padding: "12px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* Left: Round Pill & Category Badges */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.75rem",
                            fontWeight: "800",
                            color: "var(--neon-red)",
                            letterSpacing: "0.08em",
                            background: "rgba(10, 12, 20, 0.85)",
                            border: "1px solid rgba(232,0,45,0.6)",
                            padding: "3px 9px",
                            borderRadius: "4px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.6)",
                          }}
                        >
                          ROUND {String(race.round).padStart(2, "0")}
                        </span>

                        {isSprint && (
                          <span
                            style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "0.68rem",
                              fontWeight: "800",
                              color: "var(--neon-yellow)",
                              background: "rgba(255,221,0,0.18)",
                              border: "1px solid var(--neon-yellow)",
                              padding: "2px 8px",
                              borderRadius: "4px",
                              boxShadow: "0 0 8px rgba(255,221,0,0.3)",
                            }}
                          >
                            ⚡ SPRINT
                          </span>
                        )}

                        {isNight && (
                          <span
                            style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "0.68rem",
                              fontWeight: "700",
                              color: "#bf7fff",
                              background: "rgba(191,127,255,0.16)",
                              border: "1px solid rgba(191,127,255,0.4)",
                              padding: "2px 8px",
                              borderRadius: "4px",
                            }}
                          >
                            🌃 NIGHT
                          </span>
                        )}

                        {isStreet && (
                          <span
                            style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "0.68rem",
                              fontWeight: "700",
                              color: "var(--neon-cyan)",
                              background: "rgba(0,210,190,0.16)",
                              border: "1px solid rgba(0,210,190,0.4)",
                              padding: "2px 8px",
                              borderRadius: "4px",
                            }}
                          >
                            🛣️ STREET
                          </span>
                        )}

                        {isActive && (
                          <span
                            style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: "0.68rem",
                              fontWeight: "800",
                              color: "var(--neon-green)",
                              background: "rgba(0,204,68,0.22)",
                              border: "1px solid var(--neon-green)",
                              padding: "2px 8px",
                              borderRadius: "4px",
                              boxShadow: "0 0 8px rgba(0,204,68,0.4)",
                            }}
                          >
                            ● ACTIVE GP
                          </span>
                        )}
                      </div>

                      {/* Date Range & Month Pill */}
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "baseline",
                          gap: "6px",
                          marginTop: "4px",
                          background: "rgba(8, 10, 18, 0.85)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          padding: "4px 10px",
                          borderRadius: "6px",
                          width: "fit-content",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.7)",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "1.1rem",
                            fontWeight: "900",
                            color: "#ffffff",
                          }}
                        >
                          {race.day_range}
                        </span>
                        <span
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.82rem",
                            fontWeight: "800",
                            color: "var(--neon-red)",
                            letterSpacing: "0.08em",
                          }}
                        >
                          {race.month}
                        </span>
                        <span
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.72rem",
                            fontWeight: "700",
                            color: "var(--text-dim)",
                          }}
                        >
                          2026
                        </span>
                      </div>
                    </div>

                    {/* Right: Weather & Country Host Flag Badge */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          background: "rgba(0,0,0,0.6)",
                          border: "1px solid rgba(255,255,255,0.15)",
                          borderRadius: "6px",
                          padding: "4px 10px",
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "0.95rem",
                          fontWeight: "800",
                          color: "#ffffff",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.6)",
                        }}
                      >
                        <span>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.72rem",
                              fontWeight: "900",
                              color: "var(--neon-cyan)",
                              background: "rgba(0, 210, 190, 0.15)",
                              border: "1px solid rgba(0, 210, 190, 0.35)",
                              padding: "2px 7px",
                              borderRadius: "4px",
                              letterSpacing: "0.06em",
                            }}
                          >
                            {getCountryIocCode(race.country)}
                          </span>
                        </span>
                      </div>

                      {race.weather && (
                        <div
                          style={{
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.68rem",
                            fontWeight: "700",
                            color: "rgba(255,255,255,0.9)",
                            background: "rgba(0,0,0,0.5)",
                            border: "1px solid rgba(255,255,255,0.12)",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <span>{race.weather.icon}</span>
                          <span>{race.weather.air_temp}°C</span>
                          <span style={{ color: "var(--text-dim)" }}>· {race.weather.rain_chance}% Rain</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ── CARD CENTER: Open Photographic Stage (Clean, unobstructed view) ── */}
                  <div style={{ flex: 1, minHeight: "50px" }} />

                  {/* ── CARD BOTTOM: Title, City & Technical Telemetry Specs ── */}
                  <div
                    style={{
                      position: "relative",
                      zIndex: 2,
                      padding: "10px 14px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      background: "linear-gradient(180deg, transparent 0%, rgba(6,8,14,0.65) 18%, rgba(6,8,14,0.96) 100%)",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: "'Orbitron', monospace",
                          fontSize: "1.32rem",
                          fontWeight: "900",
                          color: "#ffffff",
                          letterSpacing: "0.04em",
                          lineHeight: 1.1,
                          textTransform: "uppercase",
                          textShadow: "0 2px 10px rgba(0,0,0,0.9)",
                        }}
                      >
                        {race.country}
                      </div>
                      <div
                        style={{
                          fontSize: "0.84rem",
                          color: "#ffffff",
                          marginTop: "2px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          fontWeight: "600",
                          textShadow: "0 2px 8px rgba(0,0,0,0.9)",
                        }}
                      >
                        {race.grand_prix_name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.72rem",
                          color: "rgba(255,255,255,0.8)",
                          fontFamily: "'Orbitron', monospace",
                          letterSpacing: "0.04em",
                          marginTop: "2px",
                          textShadow: "0 2px 8px rgba(0,0,0,0.9)",
                        }}
                      >
                        {race.circuit_name} · {race.city}
                      </div>
                    </div>

                    {/* 4-Column HUD Telemetry Badges */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4, 1fr)",
                        gap: "6px",
                        padding: "8px 0",
                        borderTop: "1px solid rgba(255,255,255,0.08)",
                        borderBottom: "1px solid rgba(255,255,255,0.08)",
                        textAlign: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", textTransform: "uppercase" }}>
                          Laps
                        </div>
                        <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.88rem", fontWeight: "800", color: "#fff" }}>
                          {race.laps}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", textTransform: "uppercase" }}>
                          Length
                        </div>
                        <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.88rem", fontWeight: "800", color: "#fff" }}>
                          {race.length_km}k
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", textTransform: "uppercase" }}>
                          Corners
                        </div>
                        <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.88rem", fontWeight: "800", color: "#fff" }}>
                          {race.corners}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", textTransform: "uppercase" }}>
                          DRS
                        </div>
                        <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.88rem", fontWeight: "800", color: "var(--neon-green)" }}>
                          {race.drs_zones}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModalRace(race);
                        }}
                        className="btn btn-sm btn-dark"
                        style={{
                          flex: 1,
                          fontSize: "0.72rem",
                          padding: "8px 10px",
                          fontFamily: "'Orbitron', monospace",
                          fontWeight: "700",
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.15)",
                          color: "#fff",
                          borderRadius: "6px",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "rgba(255,255,255,0.12)";
                          e.currentTarget.style.borderColor = "#fff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
                        }}
                      >
                        DOSSIER →
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onLaunchPitWall) {
                            onLaunchPitWall(race);
                          } else if (onSelectCircuit) {
                            onSelectCircuit(race);
                          }
                        }}
                        className="btn btn-sm btn-red"
                        style={{
                          flex: 1.3,
                          fontSize: "0.72rem",
                          padding: "8px 10px",
                          fontFamily: "'Orbitron', monospace",
                          fontWeight: "800",
                          background: isActive ? "rgba(0,204,68,0.2)" : "var(--neon-red)",
                          border: `1px solid ${isActive ? "var(--neon-green)" : "var(--neon-red)"}`,
                          color: isActive ? "var(--neon-green)" : "#fff",
                          borderRadius: "6px",
                          boxShadow: isActive ? "0 0 10px rgba(0,204,68,0.4)" : "0 0 10px rgba(232,0,45,0.4)",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "scale(1.02)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "scale(1)";
                        }}
                      >
                        {isActive ? "ACTIVE ON WALL" : "PIT WALL 🏎️"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 2: SPLIT DOSSIER & TRACK WIREFRAME VIEW
          ══════════════════════════════════════════════════════════════ */}
      {viewMode === "dossier" && (
        <div className="calendar-dossier-grid" style={{ display: "grid", gridTemplateColumns: "480px 1fr", gap: "24px", alignItems: "start" }}>
          {/* Left: Schedule List */}
          <div
            style={{
              background: "rgba(16, 16, 24, 0.75)",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              borderRight: "1px solid rgba(255,255,255,0.08)",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              borderLeft: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "10px",
              padding: "16px",
              backdropFilter: "blur(12px)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: "8px",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                fontSize: "0.75rem",
                fontFamily: "'Orbitron', monospace",
                color: "var(--text-secondary)",
              }}
            >
              <span>2026 CALENDAR SCHEDULE</span>
              <span style={{ color: "var(--neon-red)" }}>{inspectedRace.dates}</span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                maxHeight: "680px",
                overflowY: "auto",
                paddingRight: "6px",
              }}
            >
              {SEASON_2026_ROUNDS.map((race) => {
                const isSelected = race.round === inspectedRoundNum;
                const isRaceActive = isGloballyActive(race);
                const isSummerBreak = race.round === 14;

                return (
                  <div key={race.round} style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    {isSummerBreak && (
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "6px 0", opacity: 0.85 }}>
                        <div style={{ flex: 1, height: "1px", background: "linear-gradient(90deg, transparent, #ffaa00, transparent)" }} />
                        <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", color: "#ffaa00" }}>
                          ☀️ F1 SUMMER BREAK (JUL 26 - AUG 21)
                        </span>
                        <div style={{ flex: 1, height: "1px", background: "linear-gradient(90deg, transparent, #ffaa00, transparent)" }} />
                      </div>
                    )}

                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect Round ${race.round} ${race.grand_prix_name}`}
                      onClick={() => setInspectedRoundNum(race.round)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setInspectedRoundNum(race.round);
                        }
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        background: isSelected
                          ? "rgba(232, 0, 45, 0.2)"
                          : "rgba(255, 255, 255, 0.025)",
                        borderTop: isSelected ? "1px solid var(--neon-red)" : "1px solid rgba(255, 255, 255, 0.05)",
                        borderRight: isSelected ? "1px solid var(--neon-red)" : "1px solid rgba(255, 255, 255, 0.05)",
                        borderBottom: isSelected ? "1px solid var(--neon-red)" : "1px solid rgba(255, 255, 255, 0.05)",
                        borderLeft: isSelected ? "1px solid var(--neon-red)" : "1px solid rgba(255, 255, 255, 0.05)",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.72rem",
                          minWidth: "36px",
                          textAlign: "center",
                          fontFamily: "'Orbitron', monospace",
                          fontWeight: "900",
                          color: isSelected ? "var(--neon-yellow)" : "var(--neon-cyan)",
                          background: isSelected ? "rgba(255, 215, 0, 0.15)" : "rgba(0, 210, 190, 0.12)",
                          border: isSelected ? "1px solid rgba(255, 215, 0, 0.4)" : "1px solid rgba(0, 210, 190, 0.3)",
                          padding: "3px 5px",
                          borderRadius: "4px",
                          letterSpacing: "0.06em",
                          flexShrink: 0,
                        }}
                      >
                        {getCountryIocCode(race.country)}
                      </span>
                      <div style={{ display: "flex", flexDirection: "column", minWidth: "60px" }}>
                        <span style={{ fontSize: "0.65rem", fontFamily: "'Orbitron', monospace", color: "var(--text-secondary)" }}>
                          {race.month}
                        </span>
                        <span style={{ fontSize: "0.95rem", fontFamily: "'Orbitron', monospace", fontWeight: "900", color: "#ff2a2a" }}>
                          {race.day_range}
                        </span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", fontFamily: "'Orbitron', monospace" }}>
                          ROUND {race.round} · {race.city}
                        </div>
                        <div style={{ fontSize: "0.92rem", fontFamily: "'Orbitron', monospace", fontWeight: "800", color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {race.country}
                        </div>
                      </div>
                      {isRaceActive && (
                        <span style={{ fontSize: "0.65rem", fontFamily: "'Orbitron', monospace", color: "var(--neon-green)", background: "rgba(0,204,68,0.2)", padding: "2px 6px", borderRadius: "3px" }}>
                          ACTIVE
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Track Dossier */}
          <div
            style={{
              background: "linear-gradient(145deg, rgba(20, 22, 34, 0.9) 0%, rgba(12, 13, 20, 0.95) 100%)",
              borderTop: "1px solid rgba(255, 255, 255, 0.12)",
              borderRight: "1px solid rgba(255, 255, 255, 0.12)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.12)",
              borderRadius: "12px",
              padding: "26px",
              backdropFilter: "blur(16px)",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Header / Circuit Type */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "rgba(255, 255, 255, 0.08)",
                  padding: "6px 14px",
                  borderRadius: "6px",
                  fontFamily: "'Rajdhani', sans-serif",
                  fontSize: "0.95rem",
                  fontWeight: "700",
                  color: "#e8e8f0",
                }}
              >
                <span>{inspectedRace.type_icon}</span>
                <span>{inspectedRace.circuit_type}</span>
              </div>
              <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                ROUND {String(inspectedRace.round).padStart(2, "0")} / 24
              </span>
            </div>

            {/* Glowing Track Map Outline SVG with Beacon */}
            <div
              style={{
                height: "210px",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                background: "radial-gradient(ellipse at center, rgba(255,255,255,0.03) 0%, transparent 70%)",
              }}
            >
              <svg
                viewBox="0 0 500 500"
                style={{
                  width: "100%",
                  height: "100%",
                  maxHeight: "210px",
                  filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.7)) drop-shadow(0 0 20px rgba(0, 136, 255, 0.4))",
                }}
              >
                <path
                  d={OFFICIAL_CIRCUIT_PATHS[inspectedRace.circuit_id] || OFFICIAL_CIRCUIT_PATHS.australia}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.12)"
                  strokeWidth="24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={OFFICIAL_CIRCUIT_PATHS[inspectedRace.circuit_id] || OFFICIAL_CIRCUIT_PATHS.australia}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle r="9" fill="var(--neon-red)" style={{ filter: "drop-shadow(0 0 8px #ff1801)" }}>
                  <animateMotion
                    dur="8s"
                    repeatCount="indefinite"
                    path={OFFICIAL_CIRCUIT_PATHS[inspectedRace.circuit_id] || OFFICIAL_CIRCUIT_PATHS.australia}
                  />
                </circle>
              </svg>
            </div>

            {/* Title & Circuit */}
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.95rem",
                    fontWeight: "900",
                    fontFamily: "'Orbitron', monospace",
                    color: "var(--neon-yellow)",
                    background: "rgba(255, 215, 0, 0.15)",
                    border: "1px solid rgba(255, 215, 0, 0.4)",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    letterSpacing: "0.08em",
                    boxShadow: "0 0 12px rgba(255, 215, 0, 0.2)",
                  }}
                >
                  {getCountryIocCode(inspectedRace.country)}
                </span>
                <h1
                  style={{
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "2rem",
                    fontWeight: "900",
                    color: "#ffffff",
                    letterSpacing: "0.05em",
                    margin: 0,
                    textTransform: "uppercase",
                  }}
                >
                  {inspectedRace.grand_prix_name}
                </h1>
              </div>
              <div
                style={{
                  fontFamily: "'Rajdhani', sans-serif",
                  fontSize: "1.05rem",
                  fontWeight: "600",
                  color: "var(--text-secondary)",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                }}
              >
                {inspectedRace.circuit_name} · {inspectedRace.city}
              </div>
            </div>

            {/* Metrics Bar */}
            <div
              className="calendar-schedule-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: "8px",
                borderTop: "1px solid rgba(255, 255, 255, 0.1)",
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                padding: "14px 0",
                textAlign: "center",
              }}
            >
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>First GP</div>
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.1rem", fontWeight: "700", color: "#fff", marginTop: "4px" }}>
                  {inspectedRace.first_gp}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>Laps</div>
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.1rem", fontWeight: "700", color: "#fff", marginTop: "4px" }}>
                  {inspectedRace.laps}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>Length</div>
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.1rem", fontWeight: "700", color: "#fff", marginTop: "4px" }}>
                  {inspectedRace.length_km} <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>km</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>Distance</div>
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.1rem", fontWeight: "700", color: "#fff", marginTop: "4px" }}>
                  {(inspectedRace.laps * inspectedRace.length_km).toFixed(1)} <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>km</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>Lap Record</div>
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.95rem", fontWeight: "700", color: "var(--neon-yellow)", marginTop: "4px" }}>
                  {inspectedRace.lap_record?.time}
                </div>
                <div style={{ fontSize: "0.68rem", color: "var(--text-dim)", marginTop: "2px" }}>
                  {inspectedRace.lap_record?.driver}
                </div>
              </div>
            </div>

            {/* 2026 Race Weekend Weather Bar */}
            {inspectedRace.weather && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "8px",
                  padding: "10px 16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "1.7rem" }}>{inspectedRace.weather.icon || "☀️"}</span>
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: "700", color: "#fff", fontFamily: "'Orbitron', monospace" }}>
                      2026 FORECAST: <span style={{ color: "var(--neon-green)" }}>{inspectedRace.weather.condition}</span>
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                      Track: {inspectedRace.weather.track_temp}°C · Air: {inspectedRace.weather.air_temp}°C · Rain: {inspectedRace.weather.rain_chance}% · Wind: {inspectedRace.weather.wind}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2026 Pirelli Compound Allocation */}
            {inspectedRace.compounds && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "8px",
                  padding: "10px 16px",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.78rem", fontWeight: "700", color: "#fff", fontFamily: "'Orbitron', monospace" }}>
                    PIRELLI COMPOUND NOMINATIONS
                  </div>
                  <div style={{ fontSize: "0.70rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                    Dry tire compound allocations for {inspectedRace.city}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <CalendarPirelliBadge label="HARD" compoundCode={inspectedRace.compounds[0] || "C2"} color="#ffffff" letter="H" size={16} />
                  <CalendarPirelliBadge label="MED" compoundCode={inspectedRace.compounds[1] || "C3"} color="#ffd700" letter="M" size={16} />
                  <CalendarPirelliBadge label="SOFT" compoundCode={inspectedRace.compounds[2] || "C4"} color="#ff1801" letter="S" size={16} />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => {
                  if (onSelectCircuit) onSelectCircuit(inspectedRace);
                }}
                className="btn"
                style={{
                  flex: 1,
                  background: isGloballyActive(inspectedRace) ? "rgba(255,255,255,0.1)" : "var(--neon-red)",
                  borderTop: isGloballyActive(inspectedRace) ? "1px solid var(--neon-red)" : "none",
                  borderRight: isGloballyActive(inspectedRace) ? "1px solid var(--neon-red)" : "none",
                  borderBottom: isGloballyActive(inspectedRace) ? "1px solid var(--neon-red)" : "none",
                  borderLeft: isGloballyActive(inspectedRace) ? "1px solid var(--neon-red)" : "none",
                  color: "#fff",
                  padding: "12px 18px",
                }}
              >
                {isGloballyActive(inspectedRace) ? "⭐ CURRENTLY ACTIVE RACE" : "🏁 SET AS ACTIVE GRAND PRIX"}
              </button>

              <button
                onClick={() => {
                  if (onLaunchPitWall) {
                    onLaunchPitWall(inspectedRace);
                  } else if (onSelectCircuit) {
                    onSelectCircuit(inspectedRace);
                  }
                }}
                className="btn btn-dark"
                style={{
                  background: "rgba(0, 136, 255, 0.2)",
                  borderTop: "1px solid var(--neon-blue)",
                  borderRight: "1px solid var(--neon-blue)",
                  borderBottom: "1px solid var(--neon-blue)",
                  borderLeft: "1px solid var(--neon-blue)",
                  color: "var(--neon-blue)",
                  padding: "12px 18px",
                }}
              >
                🏎️ LAUNCH PIT WALL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Interactive 2-Column Race Dossier Modal ── */}
      <CalendarRaceModal
        activeModalRace={activeModalRace}
        selectedCircuit={selectedCircuit}
        onSelectModalRace={setActiveModalRace}
        onClose={() => setActiveModalRace(null)}
        onSelectCircuit={onSelectCircuit}
        onLaunchPitWall={onLaunchPitWall}
        onOpenRadio={() => setIsRadioModalOpen(true)}
      />

      {/* ── BoxBox Team Radio Modal ── */}
      <TeamRadioModal
        isOpen={isRadioModalOpen}
        onClose={() => setIsRadioModalOpen(false)}
        initialDriver="ALL"
      />
    </div>
  );
}

export default memo(CalendarView);
