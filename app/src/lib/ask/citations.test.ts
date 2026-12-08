import { describe, it, expect } from "vitest";
import { citedNumbers } from "./citations";

const cited = (answer: string, count = 8) => [...citedNumbers(answer, count)].sort((a, b) => a - b);

describe("citedNumbers", () => {
  it("finds single markers, deduplicated", () => {
    expect(cited("NPV discounts cash flows [1]. It also [3] matters [1].")).toEqual([1, 3]);
  });

  it("handles adjacent, comma-separated, and range markers", () => {
    expect(cited("a [1][2] b [4, 5] c [6-8]")).toEqual([1, 2, 4, 5, 6, 7, 8]);
    expect(cited("en dash range [2–3]")).toEqual([2, 3]);
  });

  it("drops numbers outside the retrieved sources", () => {
    expect(cited("real [2], invented [9], zero [0]", 8)).toEqual([2]);
    expect(cited("range runs past the end [7-12]", 8)).toEqual([7, 8]);
  });

  it("ignores bracketed text that is not a citation", () => {
    expect(cited("In [2024] the firm [sic] grew [citation needed] by x[i].")).toEqual([]);
  });

  it("returns nothing for an answer with no markers", () => {
    expect(cited("A confident answer with no citations at all.")).toEqual([]);
    expect(cited("")).toEqual([]);
  });
});
