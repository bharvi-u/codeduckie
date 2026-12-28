const express = require("express");
const {
  getAllTutorials,
  getTutorialById,
  createTutorial,
  updateTutorial,
  deleteTutorial,
} = require("../controllers/tutorialController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getAllTutorials);
router.get("/:id", getTutorialById);

// Protected routes (JWT required)
router.post("/", protect, createTutorial);
router.put("/:id", protect, updateTutorial);
router.delete("/:id", protect, deleteTutorial);

module.exports = router;