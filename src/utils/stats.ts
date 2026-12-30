const WORDS_PER_MINUTE = 200
const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' })

export interface TextStats {
  words: number
  characters: number
  lines: number
  readingMinutes: number
}

/** Counts words in any script, including ones without Latin spacing rules. */
export function getTextStats(text: string): TextStats {
  let words = 0

  for (const segment of segmenter.segment(text)) {
    if (segment.isWordLike) {
      words++
    }
  }

  return {
    words,
    characters: Array.from(text).length,
    lines: text.split('\n').length,
    readingMinutes: Math.ceil(words / WORDS_PER_MINUTE),
  }
}
