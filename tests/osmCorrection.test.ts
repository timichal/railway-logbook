import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { correction } from "../ai-routes/tools/osm.mjs";

describe("correction", () => {
  test("a track back in use gets back what was dropped, and keeps what was changed", () => {
    assert.deepEqual(
      correction(
        { railway: "construction", construction: "rail", gauge: "1435", maxspeed: "100" },
        { railway: "rail", ref: "29", gauge: "1435", maxspeed: "80" },
      ),
      {
        set: { railway: "rail", ref: "29" },
        remove: ["construction"],
        changed: [["maxspeed", "80", "100"]],
      },
    );
  });

  test("a new track becomes what its construction tags say", () => {
    assert.deepEqual(
      correction(
        {
          railway: "construction",
          construction: "narrow_gauge",
          "construction:gauge": "750",
          "construction:electrified": "no",
          electrified: "contact_line",
        },
        null,
      ),
      {
        set: { gauge: "750", railway: "narrow_gauge" },
        remove: ["construction", "construction:gauge", "construction:electrified"],
        changed: [],
      },
    );
  });
});
