// ============================================================
// routes/budgetRoutes.js — $215M 2026 cost cap & upgrade manager
// ============================================================
const express     = require("express");
const router      = express.Router();
const TeamBudget  = require("../models/TeamBudget");
const CarUpgrade  = require("../oop/CarUpgrade");
const { budgetKnapsack } = require("../dsa/sorting");
const path = require("path");
const fs   = require("fs");

const SEED_DIR = path.join(__dirname, "../seed");

function escapeRegex(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findTeamByParam(teamParam = "") {
  const cleaned = String(teamParam || "").trim();
  if (!cleaned) return Promise.resolve(null);
  const lower = cleaned.toLowerCase();
  if (lower === "racing bulls" || lower === "rb" || lower === "vcarb") {
    return TeamBudget.findOne({ team: { $in: ["RB", "Racing Bulls"] } });
  }
  return TeamBudget.findOne({ team: { $regex: `^${escapeRegex(cleaned)}$`, $options: "i" } }).then((exact) => {
    if (exact) return exact;
    return TeamBudget.findOne({ team: { $regex: escapeRegex(cleaned), $options: "i" } });
  });
}

// GET all team budgets
router.get("/", async (req, res) => {
  try {
    const teams = await TeamBudget.find().sort({ team: 1 });
    const result = teams.map((t) => ({
      ...t.toObject(),
      remaining: t.total_budget - t.spent,
    }));
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET a specific team's budget
router.get("/:team", async (req, res) => {
  try {
    const team = await findTeamByParam(req.params.team);
    if (!team) return res.status(404).json({ success: false, error: "Team not found" });
    res.json({
      success: true,
      data: { ...team.toObject(), remaining: team.total_budget - team.spent },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST: Purchase an upgrade for a team
// Body: { team, upgradeName }
router.post("/purchase", async (req, res) => {
  try {
    const { team, upgradeName } = req.body;
    if (!team || !upgradeName) {
      return res.status(400).json({ success: false, error: "Both team and upgradeName are required." });
    }

    const teamDoc = await findTeamByParam(team);
    if (!teamDoc) return res.status(404).json({ success: false, error: "Team not found" });

    const remaining = teamDoc.total_budget - teamDoc.spent;

    // Get available upgrades from seed file
    const filePath = path.join(SEED_DIR, "available_upgrades.json");
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: "Upgrades catalog not found." });
    }
    const available = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const upgradeData = available.find((u) => u.name === upgradeName);

    if (!upgradeData) {
      return res.status(404).json({ success: false, error: "Upgrade not found in shop" });
    }

    if ((teamDoc.upgrades || []).some((u) => u.name.toLowerCase() === upgradeData.name.toLowerCase())) {
      return res.status(400).json({ success: false, error: `${upgradeData.name} is already installed on this chassis.` });
    }

    // Use OOP CarUpgrade class to validate purchase
    const upgrade = new CarUpgrade(upgradeData.name, upgradeData.cost, upgradeData.perf_points);
    const result  = upgrade.purchase(remaining);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.message });
    }

    // Update team in DB
    teamDoc.spent += upgradeData.cost;
    teamDoc.upgrades.push({ ...upgradeData, purchased: true });
    await teamDoc.save();

    res.json({ success: true, message: result.message, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Optimal upgrade recommendations using Knapsack (Greedy DSA)
// Query: /optimizer/:team
router.get("/optimizer/:team", async (req, res) => {
  try {
    const teamDoc = await findTeamByParam(req.params.team);
    if (!teamDoc) return res.status(404).json({ success: false, error: "Team not found" });

    const remaining = teamDoc.total_budget - teamDoc.spent;

    // Filter out upgrades already installed on this constructor
    const filePath = path.join(SEED_DIR, "available_upgrades.json");
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: "Upgrades catalog not found." });
    }
    const allCatalog = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const ownedNames = new Set((teamDoc.upgrades || []).map((u) => String(u.name || "").toLowerCase()));
    const available  = allCatalog.filter((u) => !ownedNames.has(String(u.name || "").toLowerCase()));

    // Run knapsack optimizer (Selection Sort + Greedy)
    const result = budgetKnapsack(available, remaining);

    res.json({
      success:          true,
      team:             req.params.team,
      budget_remaining: remaining,
      algorithm:        "Greedy Knapsack (Selection Sort by value ratio)",
      recommendation:   result,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Available upgrades shop list
router.get("/shop/list", (req, res) => {
  try {
    const filePath = path.join(SEED_DIR, "available_upgrades.json");
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: "Upgrades not found. Run seed script." });
    }
    const upgrades = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const withRatio = upgrades.map((u) => ({
      ...u,
      value_ratio: parseFloat((u.perf_points / (u.cost / 1000000)).toFixed(2)),
    }));
    res.json({ success: true, count: withRatio.length, data: withRatio });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
