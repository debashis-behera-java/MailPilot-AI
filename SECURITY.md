# Security Policy

## Supported versions

MailPilot AI is pre-1.0 and has no stable releases yet. Security fixes are
made against the **latest `develop` branch only**; older commits and branches
are not supported.

## Reporting a vulnerability

Please report suspected vulnerabilities **privately — never through a public
GitHub issue, discussion, or pull request.**

The reporting channel for this repository is **GitHub Private Vulnerability
Reporting**:

- Use the repository's **“Report a vulnerability”** flow under the
  [Security tab](https://github.com/debashis-behera-java/MailPilot-AI/security)
  (maintainers are enabling Private Vulnerability Reporting for this
  repository as part of the M-OSS launch; until it is active, contact either
  maintainer privately through GitHub instead — Debashis Behera
  ([@debashis-behera-java](https://github.com/debashis-behera-java)) or
  Soubhagya Behera ([@soubhagya-behera](https://github.com/soubhagya-behera))
  — and do not post vulnerability details publicly in the meantime).

Please include as much of the following as you can:

- a description of the suspected vulnerability and its impact;
- the affected component, files, or endpoints (with commit/branch if known);
- steps to reproduce, or a proof of concept;
- any suggested fix, if you have one.

We are a two-maintainer, pre-release project and review reports on a
best-effort basis — we cannot promise a specific response time. Please give
the maintainers a reasonable opportunity to investigate and fix the issue
before disclosing it publicly, and do not access or modify data beyond what
is necessary to demonstrate the problem.

## Scope of this policy

This file covers **how to report** security issues. For the technical
security architecture and controls (authentication, OAuth token protection,
input validation, logging redaction, and related design), see
[docs/SECURITY.md](docs/SECURITY.md).
