import { tokenize } from "../utils/tokenizer.js";
import { removeStopWords } from "../utils/stopwords.js";

export function buildIndex(papers) {
  const index = {};

  papers.forEach(paper => {
    const seenTokens = new Set();

    // Title tokens
    let titleTokens = removeStopWords(tokenize(paper.title));
    titleTokens.forEach(token => {
      if (!index[token]) {
        index[token] = { docs: {}, df: 0 };
      }

      if (!index[token].docs[paper.id]) {
        index[token].docs[paper.id] = 0;
      }

      index[token].docs[paper.id] += 3;
      seenTokens.add(token);
    });

    // Abstract tokens
    let abstractTokens = removeStopWords(tokenize(paper.abstract));
    abstractTokens.forEach(token => {
      if (!index[token]) {
        index[token] = { docs: {}, df: 0 };
      }

      if (!index[token].docs[paper.id]) {
        index[token].docs[paper.id] = 0;
      }

      index[token].docs[paper.id] += 1;
      seenTokens.add(token);
    });

    // Update document frequency
    seenTokens.forEach(token => {
      index[token].df += 1;
    });
  });

  return index;
}