import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { featured, interval, readList } from "../src/workout.ts";
import library from "../src/library.json" with { type: "json" };

test("timer boundaries and catch-up across rounds", () => {
  assert.equal(interval(39999, 6, 3).remaining, 1);
  assert.equal(interval(40000, 6, 3).rest, true);
  assert.equal(interval(60000, 6, 3).index, 1);
  assert.deepEqual(interval(360000, 6, 3), {
    done: false,
    index: 0,
    round: 2,
    remaining: 40,
    rest: false,
  });
  assert.equal(interval(1079999, 6, 3).done, false);
  assert.equal(interval(1080000, 6, 3).done, true);
});
test("discard invalid and duplicate saved moves", () => {
  assert.deepEqual(readList('["Plank","Plank","missing"]', new Set(featured)), [
    "Plank",
  ]);
  assert.deepEqual(readList(null, new Set(featured)), []);
});
test("library has unique IDs, form instructions, photos where indicated, and all featured moves", () => {
  const ids = new Set(library.map((m) => m.id));
  assert.equal(ids.size, library.length);
  for (const id of featured) assert.ok(ids.has(id));
  const files = [0, 1, 2, 3].map((n) =>
    JSON.parse(readFileSync("src/steps" + n + ".json")),
  );
  library.forEach(({ id, photo }, i) => {
    assert.ok(files[i % 4][id]?.length, id);
    if (photo) assert.ok(existsSync("public/moves/" + id + ".webp"), id);
  });
});

import { programs } from "../src/workout.ts";
test("featured routines have unique moves with bodyweight demos", () => {
  for (const { ids } of programs) {
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) {
      const move = library.find((m) => m.id === id);
      assert.equal(move?.equipment, "bodyweight", id);
      assert.ok(move.photo, id);
    }
  }
});
