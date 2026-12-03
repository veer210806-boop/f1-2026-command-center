// ============================================================
// TeamsPaddockDriverModal.jsx — Official 2026 F1 Driver Dossier Modal
// ============================================================
import { useState, useEffect, useCallback } from "react";
import { DRIVER_PHOTOS, NATIONALITY_TO_FIA, getTeamLogo } from "../data/f1MediaAssets2026";
import { getDriverProfile, GRID_DRIVER_CODES } from "../data/driverProfiles2026";
import { useModalDialog } from "../utils/useModalDialog";

function formatLapTime(seconds) {
  if (!seconds || seconds <= 0) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(3);
  return `${mins}:${secs.padStart(6, "0")}`;
}

export default function TeamsPaddockDriverModal({
  activeDriverModal,
  teams = [],
  drivers = [],
  onSelectDriver,
  onClose,
}) {
  const [modalTab, setModalTab] = useState("stats");
  const [imgErrorCode, setImgErrorCode] = useState(null);
  const driverDialogRef = useModalDialog(Boolean(activeDriverModal), onClose);

  const getDriverPhoto = (code) => DRIVER_PHOTOS[code] || "";

  const navigateDriver = useCallback(
    (delta) => {
      if (!activeDriverModal || !onSelectDriver) return;
      const currentCode = typeof activeDriverModal === "string" ? activeDriverModal : activeDriverModal.code;
      const currentIndex = GRID_DRIVER_CODES.indexOf(currentCode);
      if (currentIndex === -1) return;
      const nextIdx = (currentIndex + delta + GRID_DRIVER_CODES.length) % GRID_DRIVER_CODES.length;
      const nextCode = GRID_DRIVER_CODES[nextIdx];
      const nextDriver = drivers.find((d) => d.code === nextCode) || getDriverProfile(nextCode);
      onSelectDriver(nextDriver);
    },
    [activeDriverModal, drivers, onSelectDriver]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeDriverModal) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateDriver(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateDriver(1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeDriverModal, navigateDriver]);

  return (
      <dialog
        ref={driverDialogRef}
        className="gp-native-dialog"
        closedby="any"
        aria-labelledby="driver-dossier-modal-title"
        style={{
          maxWidth: "1120px",
          width: "96vw",
          maxHeight: "92vh",
          background: "linear-gradient(180deg, rgba(14,16,26,0.98) 0%, rgba(8,10,18,0.99) 100%)",
          border: "1px solid rgba(255,255,255,0.16)",
          borderRadius: "20px",
          padding: 0,
          overflowY: "auto",
          boxShadow: "0 30px 80px rgba(0,0,0,0.9)",
        }}
      >
      {activeDriverModal && (() => {
        const code = typeof activeDriverModal === "string" ? activeDriverModal : activeDriverModal.code;
        const profile = getDriverProfile(code) || {};
        const driverObj = drivers.find((d) => d.code === code) || profile;
        const teamObj = teams.find((t) => t.team.toLowerCase() === (driverObj.team || profile.team || "").toLowerCase() || (t.drivers && t.drivers.includes(driverObj.code)));
        const color = teamObj?.primary_color || "var(--neon-red)";
        const teamLogo = getTeamLogo(driverObj.team || profile.team);
        const photo = driverObj.photo_url || getDriverPhoto(code) || profile.photo_url;
        
        // Navigation indices
        const currentIndex = GRID_DRIVER_CODES.indexOf(code);
        const prevCode = GRID_DRIVER_CODES[(currentIndex - 1 + GRID_DRIVER_CODES.length) % GRID_DRIVER_CODES.length];
        const nextCode = GRID_DRIVER_CODES[(currentIndex + 1) % GRID_DRIVER_CODES.length];
        const prevDriver = drivers.find((d) => d.code === prevCode) || getDriverProfile(prevCode) || {};
        const nextDriver = drivers.find((d) => d.code === nextCode) || getDriverProfile(nextCode) || {};

        const nameParts = (driverObj.name || profile.name || code).split(" ");
        const firstName = profile.firstName || nameParts.slice(0, -1).join(" ") || driverObj.name;
        const lastName = profile.lastName || nameParts.slice(-1)[0] || "";

        const championships = profile.championships !== undefined ? profile.championships : (driverObj.championships || 0);
        const wins = profile.wins !== undefined ? profile.wins : (driverObj.wins || 0);
        const podiums = profile.podiums !== undefined ? profile.podiums : (driverObj.podiums || 0);
        const careerPoints = profile.career_points || driverObj.points || 0;
        const gpsEntered = profile.grands_prix_entered || 50;
        const highestFinish = profile.highest_race_finish || (wins > 0 ? `1 (x${wins})` : "Podium");
        const highestGrid = profile.highest_grid_position || (profile.pole_positions > 0 ? `1 (x${profile.pole_positions})` : "Top 5");

        const paceRating = profile.telemetry_ratings?.pace || Math.round(100 - (driverObj.base_pace - 83) * 10);
        const racecraftRating = profile.telemetry_ratings?.racecraft || 90;
        const tireRating = profile.telemetry_ratings?.tire_mgmt || driverObj.tire_mgmt_rating || 85;
        const qualiRating = profile.telemetry_ratings?.qualifying || 91;

        return (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Animated gradient top border */}
              <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "3px",
                background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                backgroundSize: "200% 100%",
                animation: "shimmer 3s linear infinite",
              }} />
              {/* Modal Top Header Bar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  padding: "16px 24px",
                  borderBottom: `1px solid ${color}22`,
                  background: `linear-gradient(135deg, rgba(10,12,20,0.97) 0%, ${color}08 100%)`,
                  backdropFilter: "blur(10px)",
                  position: "relative",
                }}
              >
                {/* Left: Constructor Emblem & Team */}
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {teamLogo && (
                    <div
                      style={{
                        width: "42px",
                        height: "42px",
                        background: `radial-gradient(circle, ${color}18, rgba(255,255,255,0.04))`,
                        border: `2px solid ${color}55`,
                        borderRadius: "10px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "5px",
                        boxShadow: `0 0 16px ${color}25`,
                      }}
                    >
                      <img
                        src={teamLogo}
                        alt={driverObj.team}
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                      />
                    </div>
                  )}
                  <div>
                    <h1 id="driver-dossier-modal-title" style={{ margin: 0, fontFamily: "'Orbitron', monospace", fontSize: "0.95rem", fontWeight: "900", color: color, letterSpacing: "0.06em" }}>
                      {teamObj?.full_name || driverObj.team}
                    </h1>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                      FORMULA 1® 2026 OFFICIAL DRIVER DOSSIER
                    </div>
                  </div>
                </div>

                {/* Center: Grid Carousel Navigation */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <button
                    onClick={() => navigateDriver(-1)}
                    title={`Previous Driver (${prevDriver.name || prevCode})`}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      color: "#ffffff",
                      borderRadius: "6px",
                      padding: "6px 12px",
                      cursor: "pointer",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "0.75rem",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                  >
                    <span>←</span>
                    <span style={{ color: "var(--text-secondary)" }}>{prevCode}</span>
                  </button>

                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.75rem", color: "var(--text-secondary)", padding: "0 6px" }}>
                    #{currentIndex + 1} / 22
                  </div>

                  <button
                    onClick={() => navigateDriver(1)}
                    title={`Next Driver (${nextDriver.name || nextCode})`}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      color: "#ffffff",
                      borderRadius: "6px",
                      padding: "6px 12px",
                      cursor: "pointer",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "0.75rem",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>{nextCode}</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Right: Close (✕) Button */}
                <button
                  type="button"
                  aria-label="Close driver dossier"
                  onClick={() => onClose()}
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    color: "#ffffff",
                    fontSize: "1.1rem",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(232,0,45,0.3)";
                    e.currentTarget.style.borderColor = "var(--neon-red)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
                  }}
                  title="Close (Esc)"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body: Two-Column Responsive Layout */}
              <div
                className="paddock-driver-modal-grid"
                style={{
                  gap: "28px",
                  padding: "28px",
                  overflowY: "auto",
                  maxHeight: "calc(92vh - 120px)",
                }}
              >
                {/* ── Left Column: Driver Portrait & Identity ── */}
                <div
                  style={{
                    background: `linear-gradient(180deg, ${color}0A 0%, rgba(255,255,255,0.02) 40%, rgba(0,0,0,0.15) 100%)`,
                    border: `1px solid ${color}22`,
                    borderRadius: "16px",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Giant Watermark Car Number */}
                  <div
                    style={{
                      position: "absolute",
                      right: "-10px",
                      top: "-25px",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "8.5rem",
                      fontWeight: "900",
                      opacity: "0.05",
                      color: "#fff",
                      pointerEvents: "none",
                    }}
                  >
                    {driverObj.number}
                  </div>

                  {/* ── HERO DRIVER BUST PORTRAIT STAGE ── */}
                  <div
                    style={{
                      width: "100%",
                      height: "285px",
                      borderRadius: "12px",
                      overflow: "hidden",
                      position: "relative",
                      background: `radial-gradient(circle at 50% 28%, ${color}35 0%, rgba(8,10,18,0.95) 75%)`,
                      border: `1px solid ${color}35`,
                      boxShadow: `inset 0 0 30px rgba(0,0,0,0.9), 0 8px 24px rgba(0,0,0,0.6)`,
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      zIndex: 1,
                    }}
                  >
                    {/* Watermark Car Number in Stage Background */}
                    <div
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "4px",
                        fontFamily: "'Orbitron', sans-serif",
                        fontSize: "7rem",
                        fontWeight: "900",
                        color: `${color}18`,
                        lineHeight: 0.85,
                        userSelect: "none",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    >
                      {driverObj.number}
                    </div>

                    {/* Ambient Glow Halo */}
                    <div
                      style={{
                        position: "absolute",
                        top: "15%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "180px",
                        height: "180px",
                        background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`,
                        borderRadius: "50%",
                        filter: "blur(22px)",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />

                    {/* Driver Hero Portrait - Focused Bust/Torso Crop */}
                    {photo ? (
                      <img
                        src={photo}
                        alt={driverObj.name}
                        style={{
                          width: "100%",
                          height: "285px",
                          objectFit: "cover",
                          objectPosition: "top center",
                          filter: `drop-shadow(0 14px 25px rgba(0,0,0,0.95)) contrast(1.05)`,
                          transition: "transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
                          position: "relative",
                          zIndex: 2,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05) translateY(2px)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1) translateY(0)"; }}
                        onError={() => setImgErrorCode(code)}
                      />
                    ) : null}
                    {(!photo || imgErrorCode === code) && (
                      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: "2.6rem", fontWeight: 900, fontFamily: "'Orbitron', monospace", color }}>
                        <span>#{driverObj.number}</span>
                        <span style={{ fontSize: "1rem", color: "#fff" }}>{driverObj.code}</span>
                      </div>
                    )}

                    {/* Bottom Vignette Fade into Card Dark Carbon */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "55px",
                        background: "linear-gradient(to top, rgba(14,16,26,0.98), transparent)",
                        zIndex: 3,
                        pointerEvents: "none",
                      }}
                    />
                  </div>

                  {/* Driver Name & Badges */}
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      {firstName}
                    </div>
                    <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.7rem", fontWeight: "900", color: "#ffffff", letterSpacing: "0.04em", textTransform: "uppercase", marginTop: "2px" }}>
                      {lastName}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.85rem", fontWeight: "900", background: color, color: "#fff", padding: "3px 10px", borderRadius: "4px" }}>
                        CAR #{driverObj.number}
                      </span>
                      <span style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.8rem", color: "var(--text-secondary)", background: "rgba(255,255,255,0.06)", padding: "3px 8px", borderRadius: "4px", border: "1px solid rgba(255,255,255,0.08)" }}>
                        {driverObj.code}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", color: "#fff", background: "rgba(255,255,255,0.06)", padding: "3px 8px", borderRadius: "4px" }}>
                        <span style={{ color: "var(--neon-yellow)", fontWeight: "900", fontFamily: "'Orbitron', monospace", background: "rgba(255,215,0,0.12)", border: "1px solid rgba(255,215,0,0.3)", padding: "1px 5px", borderRadius: "3px" }}>
                          {NATIONALITY_TO_FIA[driverObj.nationality] || NATIONALITY_TO_FIA[profile.nationality] || NATIONALITY_TO_FIA[profile.country] || profile.country_code || "FIA"}
                        </span>
                        <span>{profile.country || profile.nationality || driverObj.nationality}</span>
                      </span>
                    </div>
                  </div>

                  {/* Personal Quote */}
                  {profile.quote && (
                    <div
                      style={{
                        background: `${color}12`,
                        borderLeft: `3px solid ${color}`,
                        padding: "10px 14px",
                        borderRadius: "0 8px 8px 0",
                        fontSize: "0.82rem",
                        fontStyle: "italic",
                        color: "rgba(255,255,255,0.9)",
                        lineHeight: "1.4",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      “{profile.quote}”
                    </div>
                  )}

                  {/* Vitals Panel */}
                  <div
                    style={{
                      background: "rgba(0,0,0,0.3)",
                      borderRadius: "8px",
                      padding: "12px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      fontSize: "0.78rem",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "var(--text-secondary)" }}>🎂 Date of Birth:</span>
                      <strong style={{ color: "#fff", fontFamily: "'Orbitron', monospace" }}>{profile.dob || "N/A"}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "var(--text-secondary)" }}>📍 Place of Birth:</span>
                      <strong style={{ color: "#fff" }}>{profile.birthplace || "Europe"}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "var(--text-secondary)" }}>🏎️ Team Engine:</span>
                      <strong style={{ color: color }}>{teamObj?.power_unit || "2026 Spec"}</strong>
                    </div>
                    {championships > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "6px", marginTop: "2px" }}>
                        <span style={{ color: "var(--neon-yellow)" }}>🏆 World Titles:</span>
                        <strong style={{ color: "var(--neon-yellow)", fontFamily: "'Orbitron', monospace" }}>{championships}x World Champion</strong>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Right Column: Interactive Dossier Tabs ── */}
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Tab Selector Bar */}
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                      paddingBottom: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    {[
                      { id: "stats", label: "📊 Career Statistics" },
                      { id: "bio", label: "📖 Biography" },
                      { id: "ratings", label: "⚡ Telemetry & Skills" },
                      { id: "milestones", label: "🏁 Key Milestones" },
                    ].map((tab) => {
                      const isActive = modalTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setModalTab(tab.id)}
                          style={{
                            background: isActive ? `${color}25` : "rgba(255,255,255,0.04)",
                            border: `1px solid ${isActive ? color : "rgba(255,255,255,0.08)"}`,
                            color: isActive ? "#ffffff" : "var(--text-secondary)",
                            padding: "8px 16px",
                            borderRadius: "6px",
                            fontFamily: "'Orbitron', monospace",
                            fontSize: "0.78rem",
                            fontWeight: "700",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB 1: CAREER STATS */}
                  {modalTab === "stats" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                      {/* Metric Boxes Grid */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px" }}>
                        {[
                          { label: "World Titles", value: championships, valueColor: championships > 0 ? "var(--neon-yellow)" : "#fff", icon: "🏆", glow: championships > 0 ? "rgba(255,221,0,0.2)" : "transparent" },
                          { label: "Grand Prix Wins", value: wins, valueColor: wins > 0 ? color : "#fff", icon: "🥇", glow: wins > 0 ? `${color}25` : "transparent" },
                          { label: "Podiums", value: podiums, valueColor: "#ffffff", icon: "🍾", glow: "transparent" },
                          { label: "Career Points", value: careerPoints.toLocaleString(), valueColor: "var(--neon-blue)", icon: "📊", glow: "rgba(0,136,255,0.15)" },
                          { label: "GPs Entered", value: gpsEntered, valueColor: "#ffffff", icon: "🏁", glow: "transparent" },
                          { label: "Highest Finish", value: highestFinish, valueColor: color, icon: "🎯", glow: "transparent", smaller: true },
                          { label: "Highest Grid Pos", value: highestGrid, valueColor: "var(--neon-yellow)", icon: "⚡", glow: "transparent", smaller: true },
                          { label: "Fastest Laps", value: profile.fastest_laps || 0, valueColor: "var(--neon-purple)", icon: "💜", glow: "rgba(155,89,182,0.15)" },
                        ].map((stat, i) => (
                          <div key={stat.label} style={{
                            background: "linear-gradient(135deg, rgba(26,30,48,0.7) 0%, rgba(12,15,24,0.92) 100%)",
                            borderTop: `3px solid ${stat.glow !== "transparent" ? stat.valueColor : "rgba(255,255,255,0.2)"}`,
                            borderRight: "1px solid rgba(255,255,255,0.1)",
                            borderBottom: "1px solid rgba(255,255,255,0.1)",
                            borderLeft: "1px solid rgba(255,255,255,0.1)",
                            borderRadius: "12px",
                            padding: "16px 14px",
                            textAlign: "center",
                            position: "relative",
                            overflow: "hidden",
                            transition: "all 0.25s ease",
                            cursor: "default",
                            boxShadow: "0 6px 20px rgba(0,0,0,0.45)",
                            animation: `numberCountUp 0.4s ease-out ${i * 0.06}s both`,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = `${color}88`;
                            e.currentTarget.style.borderTopColor = color;
                            e.currentTarget.style.transform = "translateY(-3px)";
                            e.currentTarget.style.boxShadow = `0 10px 25px ${color}30`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                            e.currentTarget.style.borderTopColor = stat.glow !== "transparent" ? stat.valueColor : "rgba(255,255,255,0.2)";
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.45)";
                          }}
                          >
                            {/* Ambient stat glow */}
                            {stat.glow !== "transparent" && (
                              <div style={{
                                position: "absolute",
                                bottom: "-10px",
                                left: "50%",
                                transform: "translateX(-50%)",
                                width: "90%",
                                height: "70%",
                                background: `radial-gradient(ellipse, ${stat.glow}, transparent)`,
                                pointerEvents: "none",
                                filter: "blur(14px)",
                              }} />
                            )}
                            <div style={{ fontSize: "1.1rem", marginBottom: "6px" }}>{stat.icon}</div>
                            <div style={{ fontSize: "0.66rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'Orbitron', monospace", fontWeight: "700" }}>
                              {stat.label}
                            </div>
                            <div style={{
                              fontFamily: "'Orbitron', monospace",
                              fontSize: stat.smaller ? "1.25rem" : "1.75rem",
                              fontWeight: "900",
                              color: stat.valueColor,
                              marginTop: "6px",
                              position: "relative",
                              zIndex: 1,
                              textShadow: `0 0 16px ${stat.glow !== "transparent" ? stat.glow : "rgba(255,255,255,0.1)"}`,
                            }}>
                              {stat.value}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* 2026 Championship Status Banner */}
                      <div
                        style={{
                          background: "rgba(0,0,0,0.4)",
                          border: `1px solid ${color}33`,
                          borderRadius: "10px",
                          padding: "16px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "12px",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>
                            Career Championship Tally
                          </div>
                          <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1.1rem", fontWeight: "800", color: "#fff", marginTop: "2px" }}>
                            {(() => {
                              const rankIdx = [...drivers].sort((a, b) => (b.points || 0) - (a.points || 0)).findIndex((d) => d.code === driverObj.code);
                              const rankLabel = rankIdx >= 0 ? `Grid Career Rank #${rankIdx + 1}` : driverObj.code;
                              return `${rankLabel} · ${driverObj.points || 0} Career Points`;
                            })()}
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                          <span style={{ fontSize: "0.75rem", fontFamily: "'Orbitron', monospace", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", padding: "6px 12px", borderRadius: "6px", color: "#fff" }}>
                            Car: {teamObj?.car_model || "2026 Spec"}
                          </span>
                          <span style={{ fontSize: "0.75rem", fontFamily: "'Orbitron', monospace", background: `${color}22`, border: `1px solid ${color}55`, padding: "6px 12px", borderRadius: "6px", color: color }}>
                            Team: {driverObj.team}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: BIOGRAPHY */}
                  {modalTab === "bio" && (
                    <div
                      style={{
                        background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.15) 100%)",
                        border: `1px solid ${color}22`,
                        borderRadius: "14px",
                        padding: "24px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "18px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px" }}>
                        <div>
                          <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.95rem", fontWeight: "800", color: color, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                            Official Formula 1® Career Retrospective
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                            Documented biography & racing heritage
                          </div>
                        </div>

                        <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700", color: "var(--neon-cyan)", background: "rgba(0,210,190,0.1)", border: "1px solid rgba(0,210,190,0.3)", padding: "3px 10px", borderRadius: "4px" }}>
                          FIA ARCHIVE CERTIFIED
                        </span>
                      </div>

                      {/* Editorial Paragraphs */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxHeight: "420px", overflowY: "auto", paddingRight: "6px" }}>
                        {profile.biography && profile.biography.length > 0 ? (
                          profile.biography.map((p, i) => (
                            <div
                              key={i}
                              style={{
                                background: "rgba(255,255,255,0.02)",
                                borderTop: "1px solid rgba(255,255,255,0.06)",
                                borderRight: "1px solid rgba(255,255,255,0.06)",
                                borderBottom: "1px solid rgba(255,255,255,0.06)",
                                borderLeft: `3px solid ${i === 0 ? color : "rgba(255,255,255,0.15)"}`,
                                borderRadius: "8px",
                                padding: "14px 18px",
                                lineHeight: "1.7",
                                color: "rgba(255,255,255,0.9)",
                                fontSize: "0.9rem",
                                letterSpacing: "0.02em",
                              }}
                            >
                              <p style={{ margin: 0 }}>{p}</p>
                            </div>
                          ))
                        ) : (
                          <div style={{ padding: "20px", textAlign: "center", color: "var(--text-secondary)", fontStyle: "italic" }}>
                            Official FIA biographical records for {driverObj.name} are being synchronized with formula1.com archives.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: TELEMETRY & SKILLS */}
                  {modalTab === "ratings" && (() => {
                    const overallRating = Math.round((paceRating * 0.35 + qualiRating * 0.3 + racecraftRating * 0.25 + tireRating * 0.1));
                    const ratingTier = overallRating >= 95 ? "LEGENDARY" : overallRating >= 92 ? "ELITE" : overallRating >= 88 ? "WORLD CLASS" : overallRating >= 84 ? "ESTABLISHED" : "DEVELOPING";
                    const tierColor = overallRating >= 95 ? "var(--neon-yellow)" : overallRating >= 92 ? "var(--neon-cyan)" : overallRating >= 88 ? color : overallRating >= 84 ? "var(--neon-green)" : "var(--text-secondary)";
                    
                    const gauges = [
                      { label: "Race Pace", icon: "🏎️", value: paceRating, barColor: "var(--neon-blue)", detail: `${formatLapTime(driverObj.base_pace)} / lap` },
                      { label: "Qualifying Speed", icon: "⏱️", value: qualiRating, barColor: color, detail: "Single-Lap Flying Pace" },
                      { label: "Racecraft & Overtaking", icon: "⚔️", value: racecraftRating, barColor: "var(--neon-yellow)", detail: "Wheel-to-Wheel Combat" },
                      { label: "Tire Management", icon: "🛞", value: tireRating, barColor: "var(--neon-green)", detail: "Degradation Control" },
                    ];
                    
                    return (
                      <div
                        style={{
                          background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.15) 100%)",
                          border: `1px solid ${color}22`,
                          borderRadius: "14px",
                          padding: "24px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "22px",
                        }}
                      >
                        {/* Header with OVR Rating Badge */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.95rem", fontWeight: "800", color: color, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                              Performance Telemetry
                            </div>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                              2026 Season Driver Rating Assessment
                            </div>
                          </div>
                          
                          {/* OVR Rating Hero Badge */}
                          <div style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            background: `radial-gradient(circle, ${tierColor}18, rgba(0,0,0,0.5))`,
                            border: `2px solid ${tierColor}55`,
                            borderRadius: "14px",
                            padding: "10px 20px",
                            boxShadow: `0 0 24px ${tierColor}20`,
                            minWidth: "100px",
                          }}>
                            <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "2rem", fontWeight: "900", color: tierColor, lineHeight: 1 }}>
                              {overallRating}
                            </div>
                            <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.6rem", fontWeight: "700", color: tierColor, letterSpacing: "0.1em", marginTop: "2px" }}>
                              {ratingTier}
                            </div>
                          </div>
                        </div>

                        {/* Gauge Bars */}
                        {gauges.map((g, idx) => (
                          <div key={g.label} style={{ animation: `numberCountUp 0.5s ease-out ${idx * 0.1}s both` }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "0.82rem", marginBottom: "8px" }}>
                              <span style={{ color: "#fff", fontWeight: "700", display: "flex", alignItems: "center", gap: "6px" }}>
                                <span>{g.icon}</span> {g.label}
                                <span style={{ fontSize: "0.68rem", color: "var(--text-dim)", fontWeight: "500" }}>({g.detail})</span>
                              </span>
                              <span style={{ fontFamily: "'Orbitron', monospace", color: g.barColor, fontWeight: "900", fontSize: "1rem" }}>
                                {g.value}
                              </span>
                            </div>
                            <div style={{ height: "10px", background: "rgba(255,255,255,0.06)", borderRadius: "5px", overflow: "hidden", position: "relative" }}>
                              <div style={{
                                width: `${g.value}%`,
                                height: "100%",
                                background: `linear-gradient(90deg, ${g.barColor}88, ${g.barColor})`,
                                borderRadius: "5px",
                                boxShadow: `0 0 12px ${g.barColor}55`,
                                animation: "revealBar 0.8s ease-out both",
                                animationDelay: `${idx * 0.15}s`,
                                position: "relative",
                              }}>
                                {/* Shimmer on bar */}
                                <div style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  height: "50%",
                                  background: "linear-gradient(180deg, rgba(255,255,255,0.25), transparent)",
                                  borderRadius: "5px 5px 0 0",
                                }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {/* TAB 4: MILESTONES */}
                  {modalTab === "milestones" && (
                    <div
                      style={{
                        background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.15) 100%)",
                        border: `1px solid ${color}22`,
                        borderRadius: "14px",
                        padding: "24px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "18px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px" }}>
                        <div>
                          <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.95rem", fontWeight: "800", color: color, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                            Career Defining Milestones
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                            Key career victories, poles, and championship defining events
                          </div>
                        </div>

                        <span style={{ fontSize: "0.72rem", fontFamily: "'Orbitron', monospace", fontWeight: "700", color: "var(--neon-yellow)", background: "rgba(255,221,0,0.1)", border: "1px solid rgba(255,221,0,0.3)", padding: "3px 10px", borderRadius: "4px" }}>
                          🏆 FIA ARCHIVES
                        </span>
                      </div>

                      {/* Illuminated Timeline Track */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxHeight: "420px", overflowY: "auto", paddingRight: "6px", position: "relative" }}>
                        {profile.milestones && profile.milestones.length > 0 ? (
                          profile.milestones.map((m, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: "flex",
                                gap: "16px",
                                alignItems: "flex-start",
                                background: "rgba(255,255,255,0.02)",
                                borderTop: "1px solid rgba(255,255,255,0.06)",
                                borderRight: "1px solid rgba(255,255,255,0.06)",
                                borderBottom: "1px solid rgba(255,255,255,0.06)",
                                borderLeft: `3px solid ${color}`,
                                borderRadius: "10px",
                                padding: "14px 16px",
                                position: "relative",
                                transition: "all 0.2s ease",
                                animation: `numberCountUp 0.4s ease-out ${idx * 0.08}s both`,
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = `${color}66`;
                                e.currentTarget.style.transform = "translateX(4px)";
                                e.currentTarget.style.boxShadow = `0 4px 16px ${color}20`;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                                e.currentTarget.style.borderLeft = `3px solid ${color}`;
                                e.currentTarget.style.transform = "translateX(0)";
                                e.currentTarget.style.boxShadow = "none";
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'Orbitron', monospace",
                                  fontSize: "0.82rem",
                                  fontWeight: "900",
                                  background: `linear-gradient(135deg, ${color}33, ${color}15)`,
                                  border: `1.5px solid ${color}88`,
                                  color: "#ffffff",
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  flexShrink: 0,
                                  boxShadow: `0 0 10px ${color}44`,
                                }}
                              >
                                {m.year}
                              </span>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "0.92rem", fontWeight: "800", color: "#ffffff", letterSpacing: "0.03em" }}>
                                  {m.title}
                                </div>
                                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "4px", lineHeight: "1.5" }}>
                                  {m.desc}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div style={{ padding: "24px", textAlign: "center", color: "var(--text-secondary)", fontStyle: "italic" }}>
                            Milestone records synchronized with official FIA Formula 1 archives.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer Bar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 20px",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(8, 10, 16, 0.95)",
                }}
              >
                <div style={{ display: "flex", gap: "16px", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                  <span>Press <kbd style={{ background: "rgba(255,255,255,0.1)", padding: "1px 6px", borderRadius: "3px", color: "#fff" }}>ESC</kbd> to close</span>
                  <span>Use <kbd style={{ background: "rgba(255,255,255,0.1)", padding: "1px 6px", borderRadius: "3px", color: "#fff" }}>←</kbd> <kbd style={{ background: "rgba(255,255,255,0.1)", padding: "1px 6px", borderRadius: "3px", color: "#fff" }}>→</kbd> to navigate drivers</span>
                </div>

                <a
                  href="https://www.formula1.com/en/drivers"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "0.72rem",
                    color: color,
                    textDecoration: "none",
                    fontWeight: "700",
                  }}
                >
                  <span>FORMULA1.COM OFFICIAL RECORD</span>
                  <span>↗</span>
                </a>
              </div>
            </div>
        );
      })()}
      </dialog>
  );
}
