export function search(query, papers, invertedIndex, tokenize, removeStopWords) {
  const tokens = removeStopWords(tokenize(query));
  const scores = {};
  const totalDocs = papers.length;

  tokens.forEach(token => {
    const entry = invertedIndex[token];
    if (!entry) return;

    const { docs, df } = entry;

    const idf = Math.log(totalDocs / df);

    for (let paperId in docs) {
      const tf = docs[paperId];

      if (!scores[paperId]) scores[paperId] = 0;

      scores[paperId] += tf * idf;
    }
  });

  const ranked = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([paperId, score]) => ({
      paper: papers.find(p => p.id == paperId),
      score: Number(score.toFixed(3))
    }));

  return ranked;
}