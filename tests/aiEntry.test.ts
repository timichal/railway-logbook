import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AI_ENTRY, AI_ENTRY_BROKEN, isAiEntry, noteParts, noteWithoutSources } from "@/lib/aiEntry";

describe("isAiEntry", () => {
  it("is an invalid route carrying the AI's mark", () => {
    assert.equal(isAiEntry({ is_valid: false, error_message: AI_ENTRY }), true);
  });

  it("is not a route approved, approved as broken, or invalid for another reason", () => {
    assert.equal(isAiEntry({ is_valid: true, error_message: null }), false);
    assert.equal(isAiEntry({ is_valid: false, error_message: AI_ENTRY_BROKEN }), false);
    assert.equal(isAiEntry({ is_valid: false, error_message: "Route recheck" }), false);
  });
});

describe("noteParts", () => {
  it("cuts out the addresses, labelled short, and leaves the punctuation after them", () => {
    const note =
      "Sources:\n- https://www.a.example/x/y_(z) (2026): says so\n- https://b.example/p.pdf: more";
    const parts = noteParts(note);
    assert.deepEqual(
      parts.map(({ text, url }) => (url ? [text, url] : text)),
      [
        "Sources:\n- ",
        ["a.example/…/y_(z)", "https://www.a.example/x/y_(z)"],
        " (2026): says so\n- ",
        ["b.example/p.pdf", "https://b.example/p.pdf"],
        ": more",
      ],
    );
  });

  it("leaves a note without addresses, or with a broken one, as it is", () => {
    for (const note of ["Ends: no station in OSM.", "See https://[x for more."]) {
      assert.deepEqual(noteParts(note), [{ at: 0, text: note }]);
    }
    assert.deepEqual(noteParts(""), []);
  });
});

describe("noteWithoutSources", () => {
  it("drops the list of sources, and only that", () => {
    assert.equal(
      noteWithoutSources(
        "Ends: a junction.\nConfidence: high.\n\nSources:\n- https://a.example: x",
      ),
      "Ends: a junction.\nConfidence: high.",
    );
    assert.equal(noteWithoutSources("Sources: none found."), "Sources: none found.");
  });
});
