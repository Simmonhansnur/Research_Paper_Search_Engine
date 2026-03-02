export const stopWords = new Set([
    "the", "is", "are", "in", "for", "of", "and","a", "an"
]);

export function removeStopWords(tokens){
    return tokens.filter(token => !stopWords.has(token));
}