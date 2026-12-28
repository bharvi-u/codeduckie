const Tutorial = require("../models/Tutorial");

// GET /api/tutorials
async function getAllTutorials(req, res) {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== "all") {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const tutorials = await Tutorial.find(filter).sort({ createdAt: 1 });
    res.status(200).json(tutorials);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tutorials" });
  }
}

// GET /api/tutorials/:id
async function getTutorialById(req, res) {
  try {
    const tutorial = await Tutorial.findOne({ id: req.params.id });
    if (!tutorial) {
      return res.status(404).json({ error: "Tutorial not found" });
    }
    res.status(200).json(tutorial);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tutorial" });
  }
}

// POST /api/tutorials
async function createTutorial(req, res) {
  try {
    const { id, title, category, description, chapters } = req.body;

    if (!id || !title || !category || !description) {
      return res.status(400).json({ error: "id, title, category, and description are required" });
    }

    const existing = await Tutorial.findOne({ id });
    if (existing) {
      return res.status(409).json({ error: `Tutorial with id "${id}" already exists` });
    }

    const tutorial = await Tutorial.create({
      id,
      title,
      category,
      description,
      chapters: chapters || [],
    });

    res.status(201).json(tutorial);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// PUT /api/tutorials/:id
async function updateTutorial(req, res) {
  try {
    const allowedFields = ["title", "category", "description", "chapters"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: "No valid fields provided for update",
      });
    }

    const updated = await Tutorial.findOneAndUpdate(
      { id: req.params.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: "Tutorial not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

// DELETE /api/tutorials/:id
async function deleteTutorial(req, res) {
  try {
    const deleted = await Tutorial.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: "Tutorial not found" });
    }

    res.status(200).json({ message: `Deleted tutorial "${deleted.id}"`, deleted });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete tutorial" });
  }
}

module.exports = {
  getAllTutorials,
  getTutorialById,
  createTutorial,
  updateTutorial,
  deleteTutorial,
};