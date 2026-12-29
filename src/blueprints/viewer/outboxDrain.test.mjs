/**
 * Pure mapping of Home C-machine outbox items → Home API POSTs.
 *
 *   node src/blueprints/viewer/outboxDrain.test.mjs
 */
import assert from "node:assert/strict";
import {
  COVER_OP,
  OUT_KEY,
  coverCommandForOp,
  postsForOutboxItem,
} from "./outboxDrain.js";

const lights = ["gid-light-a", "gid-light-b"];
const blinds = ["gid-blind-1"];
const targets = { lights, blinds };

assert.deepEqual(coverCommandForOp(COVER_OP.GOING_UP), { type: "coverOpen" });
assert.deepEqual(coverCommandForOp(COVER_OP.GOING_DOWN), { type: "coverClose" });
assert.deepEqual(coverCommandForOp(COVER_OP.STOPPED), { type: "coverStop" });
assert.equal(coverCommandForOp(99), null);

{
  const { posts, reason } = postsForOutboxItem(
    { key: OUT_KEY.ON_OFF, is_event: false, value: 1 },
    targets,
  );
  assert.equal(reason, "on");
  assert.equal(posts.length, 2);
  assert.deepEqual(posts[0], {
    globalId: "gid-light-a",
    kind: "onOff",
    body: { type: "on" },
  });
}

{
  const { posts, reason } = postsForOutboxItem(
    { key: OUT_KEY.ON_OFF, is_event: false, value: 0 },
    targets,
  );
  assert.equal(reason, "off");
  assert.equal(posts[0].body.type, "off");
}

{
  const { posts, reason } = postsForOutboxItem(
    { key: OUT_KEY.WARM, is_event: false, value: 40 },
    targets,
    { cool_pct: 10 },
  );
  assert.equal(reason, "channels");
  assert.deepEqual(posts[0].body, { type: "channels", warm: 40, cool: 10 });
}

{
  const { posts, reason } = postsForOutboxItem(
    { key: OUT_KEY.COVER_OP, is_event: false, value: COVER_OP.GOING_UP },
    targets,
  );
  assert.equal(reason, "coverOpen");
  assert.equal(posts.length, 1);
  assert.deepEqual(posts[0], {
    globalId: "gid-blind-1",
    kind: "cover",
    body: { type: "coverOpen" },
  });
}

{
  const { posts, reason } = postsForOutboxItem(
    { key: OUT_KEY.ON_OFF, is_event: true, value: 1 },
    targets,
  );
  assert.equal(reason, "event");
  assert.deepEqual(posts, []);
}

{
  const { posts, reason } = postsForOutboxItem(
    { key: 999, is_event: false, value: 0 },
    targets,
  );
  assert.ok(reason);
  assert.deepEqual(posts, []);
}

console.log("outboxDrain.test.mjs: ok");
