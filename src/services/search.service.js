import { search } from "../engine/search.js";
import { tokenize } from "../utils/tokenizer.js";
import { removeStopWords } from "../utils/stopwords.js";
import { getCache, setCache } from "../utils/cache.js";
import { logger } from "../utils/logger.js";

export function executeSearch(query, page, limit, papers, invertedIndex) {
  const startTime = Date.now();

  const cacheKey = `${query}_${page}_${limit}`;
  const cached = getCache(cacheKey);

  if (cached) {
    logger.info("Cache hit", { query, page, limit });
    return cached;
  }

  const results = search(
    query,
    papers,
    invertedIndex,
    tokenize,
    removeStopWords
  );

  const totalResults = results.length;
  const totalPages = Math.ceil(totalResults / limit);

  const startIndex = (page - 1) * limit;
  const paginatedResults = results.slice(startIndex, startIndex + limit);

  const duration = Date.now() - startTime;

  const responseData = {
    page,
    limit,
    totalResults,
    totalPages,
    durationMs: duration,
    results: paginatedResults
  };

  setCache(cacheKey, responseData);

  logger.info("Search executed", {
    query,
    page,
    limit,
    totalResults,
    durationMs: duration
  });

  return responseData;
}