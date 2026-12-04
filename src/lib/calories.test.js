import { describe, it, expect } from "vitest";
import { estimateCalories } from "./calories.js";

describe("estimateCalories", () => {
  it("returns a known calorie value for an exact match", () => {
    expect(estimateCalories("banana")).toBe(105);
  });

  it("is case-insensitive", () => {
    expect(estimateCalories("BANANA")).toBe(105);
    expect(estimateCalories("Banana")).toBe(105);
  });

  it("matches via substring, so free-text entries still resolve", () => {
    expect(estimateCalories("grilled chicken breast plate")).toBe(165);
  });

  it("prefers specific phrases and ignores partial-word coincidences", () => {
    expect(estimateCalories("fried egg on toast")).toBe(90);
    expect(estimateCalories("Greek-yogurt bowl")).toBe(130);
    expect(estimateCalories("pineapple")).toBe(250);
  });

  it("falls back to a default estimate for unrecognized food", () => {
    expect(estimateCalories("xyzzy quantum fruit")).toBe(250);
  });

  it("handles an empty string without throwing", () => {
    expect(() => estimateCalories("")).not.toThrow();
    expect(estimateCalories("")).toBe(250);
  });

  it("returns 0 for zero-calorie items rather than falling back", () => {
    // Regression guard: 0 is falsy in JS, so a naive `if (cal)` check
    // would incorrectly skip "water" and fall through to the 250 default.
    expect(estimateCalories("glass of water")).toBe(0);
  });
});
