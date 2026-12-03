// ============================================================
// routes/strategyRoutes.js — Pit strategy & undercut advisor
// ============================================================
const express          = require("express");
const router           = express.Router();
const StrategyAdvisor  = require("../oop/StrategyAdvisor");
const TireModel        = require("../oop/TireModel");

// POST: Evaluate undercut/overcut for a driver
// Body: { gapToCarAhead, driverTireAge, rivalTireAge, driverCompound, rivalCompound, pitCondition }
router.post("/undercut", (req, res) => {
  try {
    const {
      gapToCarAhead,
      driverTireAge,
      rivalTireAge,
      driverCompound,
      rivalCompound,
      pitCondition,
      circuitPitLossGreen,
      circuitPitLossSC,
      circuitPitLossVSC,
    } = req.body;

    const gapNum = parseFloat(gapToCarAhead);
    const drvAge = parseInt(driverTireAge, 10);
    const rivAge = parseInt(rivalTireAge, 10);
    if (!Number.isFinite(gapNum) || !Number.isFinite(drvAge) || !Number.isFinite(rivAge)) {
      return res.status(400).json({ success: false, error: "gapToCarAhead, driverTireAge, and rivalTireAge must be valid numbers." });
    }

    const advisor = new StrategyAdvisor(
      circuitPitLossGreen || 22.0,
      circuitPitLossSC    || 12.0,
      circuitPitLossVSC   ?? null
    );

    const result = advisor.evaluateUndercut({
      gapToCarAhead:   gapNum,
      driverTireAge:   drvAge,
      rivalTireAge:    rivAge,
      driverCompound:  driverCompound || "MEDIUM",
      rivalCompound:   rivalCompound  || "MEDIUM",
      pitCondition:    pitCondition   || "GREEN",
    });

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST: Compare two race strategies
// Body: { basePace, strategy1: [{compound, laps}], strategy2: [{compound, laps}], totalLaps }
router.post("/compare", (req, res) => {
  try {
    const { basePace, strategy1, strategy2, totalLaps } = req.body;
    const baseNum = parseFloat(basePace);
    const lapsNum = totalLaps !== undefined ? parseInt(totalLaps, 10) : NaN;
    if (!Number.isFinite(baseNum) || baseNum <= 0) {
      return res.status(400).json({ success: false, error: "basePace must be a valid positive number." });
    }
    const advisor = new StrategyAdvisor();
    const result  = advisor.compareStrategies(
      baseNum,
      strategy1,
      strategy2,
      Number.isFinite(lapsNum) ? lapsNum : undefined
    );
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET: Simulate stint for a compound and base pace
// Query: ?compound=SOFT&basePace=84.5&laps=20
router.get("/stint", (req, res) => {
  try {
    const { compound = "MEDIUM", basePace = 84.5, laps = 30 } = req.query;
    const baseNum = parseFloat(basePace);
    const lapsNum = parseInt(laps, 10);
    if (!Number.isFinite(baseNum) || baseNum <= 0 || !Number.isFinite(lapsNum) || lapsNum < 1) {
      return res.status(400).json({ success: false, error: "basePace and laps must be valid positive numbers." });
    }
    const tire   = new TireModel(compound.toUpperCase());
    const stint  = tire.simulateStint(baseNum, lapsNum);
    res.json({ success: true, compound: tire.compound, tire_info: tire.getInfo(), data: stint });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET: All tire compound info
router.get("/tires", (req, res) => {
  const compounds = ["SOFT", "MEDIUM", "HARD", "INTERMEDIATE", "WET"];
  const tireInfo  = compounds.map((c) => new TireModel(c).getInfo());
  res.json({ success: true, data: tireInfo });
});

module.exports = router;
