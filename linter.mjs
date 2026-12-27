export function lintDockerManifest(text) {
  const lines = String(text || "").split(/\r?\n/);
  const findings = [];

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    const ln = idx + 1;
    if (!line || line.startsWith("#")) return;

    if (/^FROM\s+[^\s:]+(:latest)?(\s|$)/i.test(line)) {
      findings.push({ rule: "DOCKER_UNPINNED_TAG", severity: "high", line: ln, message: "Base image uses :latest or unpinned tag; pin to @sha256 digest." });
    }
    if (/^USER\s+(root|0)(\s|$)/i.test(line)) {
      findings.push({ rule: "DOCKER_ROOT_USER", severity: "critical", line: ln, message: "Container explicitly runs as root; use a non-root USER." });
    }
    if (/(curl|wget)[^|]*\|\s*(sh|bash)/i.test(line)) {
      findings.push({ rule: "DOCKER_PIPE_TO_SHELL", severity: "critical", line: ln, message: "Remote script piped directly to shell without checksum verification." });
    }
    if (/(API_KEY|SECRET|TOKEN|PASSWORD)\s*=\s*['"]?[A-Za-z0-9_\-]{8,}/i.test(line)) {
      findings.push({ rule: "DOCKER_HARDCODED_SECRET", severity: "critical", line: ln, message: "Potential hardcoded secret/token in manifest." });
    }
    if (/privileged:\s*true/i.test(line)) {
      findings.push({ rule: "COMPOSE_PRIVILEGED", severity: "critical", line: ln, message: "privileged: true grants full host capabilities." });
    }
    if (/network_mode:\s*["']?host/i.test(line)) {
      findings.push({ rule: "COMPOSE_HOST_NET", severity: "medium", line: ln, message: "network_mode: host bypasses container network isolation." });
    }
  });

  const penalty = findings.reduce((acc, f) => acc + (f.severity === "critical" ? 30 : f.severity === "high" ? 20 : 10), 0);
  const score = Math.max(0, 100 - penalty);
  return { score, passed: findings.length === 0, findings };
}
