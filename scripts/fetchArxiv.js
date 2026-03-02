import fetch from "node-fetch";
import fs from "fs";
import { parseStringPromise } from "xml2js";

const BASE_URL = "http://export.arxiv.org/api/query";

async function fetchPapers() {
  const allPapers = [];
  let idCounter = 1;

  for (let start = 0; start < 1000; start += 100) {
    const url = `${BASE_URL}?search_query=all:computer+science&start=${start}&max_results=100`;

    console.log("Fetching papers:", start);

    const response = await fetch(url);
    const xml = await response.text();

    const result = await parseStringPromise(xml);

    const entries = result.feed.entry;

    for (const entry of entries) {
      allPapers.push({
        id: idCounter++,
        title: entry.title[0].trim(),
        abstract: entry.summary[0].trim()
      });
    }

    // wait 3 seconds between requests
    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  fs.writeFileSync(
    "./src/data/papers.json",
    JSON.stringify(allPapers, null, 2)
  );

  console.log("Saved 1000 papers successfully!");
}

fetchPapers().catch(console.error);