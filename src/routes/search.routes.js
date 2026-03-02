import express from "express";
import { papers } from "../data/papers.js";
import { buildIndex } from "../engine/indexer.js";
import { searchRateLimiter } from "../middleware/rateLimiter.js";
import { executeSearch } from "../services/search.service.js";

const router = express.Router();

console.time("Indexing");
const invertedIndex = buildIndex(papers);
console.timeEnd("Indexing");

router.get("/", searchRateLimiter, (req, res) => {
  try {
    const query = req.query.q;
    if (!query || query.trim() === "") {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    if (page < 1 || limit < 1 || limit > 50) {
      return res.status(400).json({
        error: "Invalid pagination values"
      });
    }

    const result = executeSearch(
      query,
      page,
      limit,
      papers,
      invertedIndex
    );

    res.json(result);

  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;