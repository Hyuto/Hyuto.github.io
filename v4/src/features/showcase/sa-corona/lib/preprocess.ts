import { Stemmer, Tokenizer } from "sastrawijs";

export const SENTIMENT_LABELS = ["Negatif", "Netral", "Positif"] as const;
export const ZERO_SENTIMENT_PROBABILITIES = [0, 0, 0] as const;

let cachedTokenizer: Tokenizer | null = null;
let cachedStemmer: Stemmer | null = null;

function getSastrawi(): { tokenizer: Tokenizer; stemmer: Stemmer } {
  if (!cachedTokenizer) {
    cachedTokenizer = new Tokenizer();
  }
  if (!cachedStemmer) {
    cachedStemmer = new Stemmer();
  }
  return { tokenizer: cachedTokenizer, stemmer: cachedStemmer };
}

export function preprocessIndonesianText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }
  const { tokenizer, stemmer } = getSastrawi();
  const tokens = tokenizer.tokenize(trimmed);
  return tokens.map((word) => stemmer.stem(word)).join(" ");
}

export function parseSentimentOutput(
  labelData: ArrayLike<number | bigint | string>,
  probabilitiesData: ArrayLike<number>,
): { label: string; probabilities: number[] } {
  const rawIndex = labelData[0];
  const numericIndex = typeof rawIndex === "bigint" ? Number(rawIndex) : Number(rawIndex ?? -1);
  const label = SENTIMENT_LABELS[numericIndex] ?? "";
  const probabilities = SENTIMENT_LABELS.map((_, idx) => Number(probabilitiesData[idx] ?? 0));

  return { label, probabilities };
}
