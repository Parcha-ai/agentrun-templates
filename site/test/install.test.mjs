import { test } from "node:test";
import assert from "node:assert/strict";
import { HOSTED_CONSOLE, normalizeInstallAddress, savedInstallAddress, templateInstallUrl } from "../assets/install-address.js";

test("scheme-less loopback addresses open AgentRun's HTTP server", () => {
  for (const [typed, expected] of [
    ["localhost:7340", "http://localhost:7340"],
    ["127.0.0.1:7340", "http://127.0.0.1:7340"],
    ["127.2.3.4:7340", "http://127.2.3.4:7340"],
    ["[::1]:7340", "http://[::1]:7340"],
    ["agent.localhost:7340", "http://agent.localhost:7340"],
    ["localhost:443", "http://localhost:443"],
  ]) assert.equal(normalizeInstallAddress(typed), expected, typed);
});

test("remote addresses default to HTTPS and explicit schemes are preserved", () => {
  for (const [typed, expected] of [
    ["agentrun.example.com", "https://agentrun.example.com"],
    ["192.168.1.20:7340", "https://192.168.1.20:7340"],
    ["localhost.example.com", "https://localhost.example.com"],
    ["https://localhost:7340", "https://localhost:7340"],
    ["http://agentrun.example.com:7340", "http://agentrun.example.com:7340"],
    [" https://agentrun.example.com/team///?unused=1#/runs ", "https://agentrun.example.com/team"],
  ]) assert.equal(normalizeInstallAddress(typed), expected, typed);
});

test("install URLs retain the pinned source while replacing a copied console route", () => {
  const source = "github:Parcha-ai/agentrun-templates/templates/calendar-brief@551404db5a7fe6b066051c37979d664006382062";
  const target = new URL(templateInstallUrl("localhost:7340/?unused=1#/agents/my-agent", source));
  assert.equal(target.origin, "http://localhost:7340");
  assert.equal(target.pathname, "/");
  assert.equal(target.search, "");
  assert.equal(target.hash.split("?")[0], "#/templates/install");
  assert.equal(new URLSearchParams(target.hash.split("?")[1]).get("src"), source);
  assert.equal(templateInstallUrl("https://agentrun.example.com/team/", source),
    `https://agentrun.example.com/team/#/templates/install?src=${encodeURIComponent(source)}`);
});

test("invalid addresses, credentials, and non-HTTP schemes cannot become install links", () => {
  for (const typed of ["", "   ", null, "not a host", "https://", "https://user:password@example.com", "user@example.com", "ftp://example.com", "file:///tmp/agentrun", "javascript:alert(1)", "data:text/html,hello"]) {
    assert.equal(normalizeInstallAddress(typed), null, String(typed));
    assert.equal(templateInstallUrl(typed, "github:Parcha-ai/agentrun-templates/templates/calendar-brief@main"), null, String(typed));
  }
});

test("the hosted console's install link opens the hash route its console reads, with the page's pinned source", () => {
  const source = "github:Parcha-ai/agentrun-templates/templates/company-brief@9ed9ff98e3130d3dce065743e8c60bb13e84f646";
  assert.equal(normalizeInstallAddress(HOSTED_CONSOLE), "https://console.agentrun.ai");
  assert.equal(templateInstallUrl(HOSTED_CONSOLE, source), `https://console.agentrun.ai/#/templates/install?src=${encodeURIComponent(source)}`);
});

test("a saved hosted console never opens a template it can't install; any other saved address opens as before", () => {
  for (const saved of [HOSTED_CONSOLE, "console.agentrun.ai", "https://console.agentrun.ai/", "HTTP://Console.AgentRun.ai"]) {
    assert.equal(savedInstallAddress(saved, true), normalizeInstallAddress(saved), saved);
    assert.equal(savedInstallAddress(saved, false), null, saved);
  }
  // Only the hosted console's own host is held back: a self-hosted address, even one that starts with its name, opens.
  for (const saved of ["localhost:7340", "agentrun.example.com/team", "console.agentrun.ai.example.com"]) {
    for (const hostedInstalls of [true, false]) assert.equal(savedInstallAddress(saved, hostedInstalls), normalizeInstallAddress(saved), saved);
  }
  for (const saved of [null, "", "not a host", "javascript:alert(1)"]) {
    for (const hostedInstalls of [true, false]) assert.equal(savedInstallAddress(saved, hostedInstalls), null, String(saved));
  }
});
