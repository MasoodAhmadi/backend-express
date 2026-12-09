const express = require("express");
const router = express.Router();

const {
    createMatch,
    getAllMatches,
    getSingleMatch,
    updateMatch,
    deleteMatch
} = require("../controllers/matchController");

const { auth, superAdmin } = require("../middleware/auth");

// GET routes
router.get("/", getAllMatches);
router.get("/:id", getSingleMatch);

// ADMIN ONLY routes
router.post("/", auth, superAdmin, createMatch);
router.put("/:id", auth, superAdmin, updateMatch);
router.delete("/:id", auth, superAdmin, deleteMatch);

module.exports = router;