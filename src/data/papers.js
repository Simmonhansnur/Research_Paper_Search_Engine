import fs from "fs";

export const papers = JSON.parse(
  fs.readFileSync(new URL("./papers.json", import.meta.url))
);