import { lintDockerManifest } from "./linter.mjs";

const inputEl = document.getElementById("manifest-input");
const scoreEl = document.getElementById("score-pill");
const listEl = document.getElementById("findings-list");

const SLOP = `FROM node:latest
USER root
RUN curl -fsSL https://untrusted.example/setup.sh | bash
ENV API_KEY=sk_live_9876543210`;

const CLEAN = `FROM gcr.io/distroless/nodejs22-debian12@sha256:9f8e7d6c5b4a
USER 10001:10001
COPY --chown=10001:10001 . /app`;

function runAudit() {
  const res = lintDockerManifest(inputEl.value);
  scoreEl.textContent = `TRUST SCORE: ${res.score}/100`;
  scoreEl.className = "score-pill tabular" + (res.passed ? "" : " fail");
  if (res.findings.length === 0) {
    listEl.innerHTML = `<div class="finding pass">PASSED: Zero critical/high container trust issues detected.</div>`;
  } else {
    listEl.innerHTML = res.findings.map((f) =>
      `<div class="finding"><strong>[${f.severity.toUpperCase()}] ${f.rule}</strong> (line ${f.line}): ${f.message}</div>`
    ).join("");
  }
}

document.getElementById("btn-slop").onclick = () => { inputEl.value = SLOP; runAudit(); };
document.getElementById("btn-clean").onclick = () => { inputEl.value = CLEAN; runAudit(); };
document.getElementById("btn-audit").onclick = runAudit;

inputEl.value = SLOP;
runAudit();
