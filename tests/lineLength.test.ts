import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { lengthMismatchError } from "@/lib/lineLength";

describe("lengthMismatchError", () => {
  test("over 0.1 km and over 1% is another line", () => {
    assert.match(lengthMismatchError(5, 5.2) ?? "", /original 5\.00 km, recalculated 5\.20 km/);
    assert.notEqual(lengthMismatchError(5.2, 5), null);
  });

  test("only one of the two is the same line", () => {
    assert.equal(lengthMismatchError(100, 100.5), null);
    assert.equal(lengthMismatchError(2, 2.05), null);
    assert.equal(lengthMismatchError(5, 5), null);
  });

  test("nothing to compare with accepts the new length", () => {
    assert.equal(lengthMismatchError(0, 5), null);
    assert.equal(lengthMismatchError(null as unknown as number, 5), null);
  });
});
