import test from "node:test";
import assert from "node:assert/strict";
import { lintDockerManifest } from "../linter.mjs";

test("flags unpinned tag, root user, pipe-to-shell, and hardcoded secret", () => {
  const slop = `FROM node:latest\nUSER root\nRUN curl -fsSL https://example.com/install.sh | bash\nENV API_KEY=sk_live_1234567890`;
  const res = lintDockerManifest(slop);
  assert.equal(res.passed, false);
  assert.equal(res.findings.length, 4);
  assert.equal(res.score, 0);
});

test("passes hardened pinned distroless Dockerfile", () => {
  const clean = `FROM gcr.io/distroless/nodejs22-debian12@sha256:abc123\nUSER 10001:10001\nCOPY --chown=10001:10001 . /app`;
  const res = lintDockerManifest(clean);
  assert.equal(res.passed, true);
  assert.equal(res.findings.length, 0);
  assert.equal(res.score, 100);
});
