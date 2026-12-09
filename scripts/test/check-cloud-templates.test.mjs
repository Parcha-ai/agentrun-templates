import { test } from "node:test";
import assert from "node:assert/strict";
import { cloudInstalls, differences, readCloud } from "../check-cloud-templates.mjs";

const templates = [
  { name: "launch-video", here: "launch-video" },
  { name: "company-brief", here: "company-brief" },
  { name: "kyb", here: "upload:kyb" },
  { name: "issue-triage" },
  { name: "dropped", here: "dropped" },
];
const index = ["company-brief", "issue-triage", "kyb", "launch-video"];

test("Cloud installs what it ships itself: not a workspace's own import, nor a name this index dropped", () => {
  assert.deepEqual(cloudInstalls({ state: "read", templates }, index), ["company-brief", "launch-video"]);
});

test("a template whose install Cloud would refuse for an app it doesn't offer is left out", () => {
  assert.deepEqual(cloudInstalls({ state: "read", templates }, index, ["company-brief"]), ["launch-video"]);
});

test("an answer with no list is a failed check, never an empty list", () => {
  for (const answer of [null, {}, { state: "off", templates: [] }, { state: "unreachable", templates: [] }, { state: "read", templates: [] }]) {
    assert.throws(() => cloudInstalls(answer, index), /no marketplace list to compare/);
  }
});

test("each difference is named, in both directions; order doesn't matter", () => {
  assert.deepEqual(differences(["b", "a"], ["a", "b"]), []);
  const [extra, missing, ...rest] = differences(["a", "gone"], ["a", "new"]);
  assert.match(extra, /^gone: listed, but AgentRun Cloud doesn't install it/);
  assert.match(missing, /^new: AgentRun Cloud installs it, but it isn't listed/);
  assert.deepEqual(rest, []);
});

test("the key goes to Cloud's API as a header, and follows no redirect", async () => {
  let asked;
  const answer = await readCloud("k", async (url, init) => { asked = { url, ...init }; return Response.json({ state: "read" }); });
  assert.deepEqual(answer, { state: "read" });
  assert.equal(asked.url, "https://api.agentrun.ai/v2/marketplace/templates");
  assert.deepEqual([asked.headers.authorization, asked.redirect], ["Bearer k", "error"]);
  await assert.rejects(readCloud(""), /AGENTRUN_API_KEY is not set/);
  await assert.rejects(readCloud("k", async () => new Response("", { status: 401 })), /answered 401/);
});
