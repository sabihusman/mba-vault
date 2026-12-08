// Which numbered sources does a finished answer actually cite? Pure (no DOM, no
// server imports) so the Ask UI can show only the sources an answer used and
// warn when it used none. This checks that the answer cites at all — NOT that a
// cited source supports the sentence it is attached to.

// One bracket group of 1–2 digit numbers: [1], [1, 2], [1-3]. Longer numbers
// (a year like [2024]) never match, so they aren't mistaken for citations.
const MARKER = /\[(\d{1,2}(?:\s*[,–-]\s*\d{1,2})*)\]/g;

/** The source numbers (1..sourceCount) the answer cites. Out-of-range numbers are dropped. */
export function citedNumbers(answer: string, sourceCount: number): Set<number> {
  const cited = new Set<number>();
  for (const match of answer.matchAll(MARKER)) {
    for (const part of match[1].split(",")) {
      const [from, to = from] = part.split(/[–-]/).map((s) => Number(s.trim()));
      for (let n = from; n <= to; n++) {
        if (n >= 1 && n <= sourceCount) cited.add(n);
      }
    }
  }
  return cited;
}
