# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |

## Reporting a vulnerability

Please open a GitHub issue with the label `security`, or contact the
maintainer through GitHub if the issue is sensitive. Do not include other
users' data in reports.

## Security model

- ScholarDesk is local-first: no accounts, no telemetry, no network calls in
  the app itself. Your study data never leaves your device unless you export
  it yourself.
- The Electron renderer runs sandboxed with context isolation and no Node
  integration; the preload bridge exposes only platform/version information.
- External links open in the system browser; in-app navigation to remote
  origins is blocked.
- Imported JSON/CSV is parsed as data with structural validation; note
  rendering escapes HTML before markdown-lite formatting.
- Release artifacts are built in GitHub Actions and published with SHA-256
  checksums (`SHA256SUMS.txt`) so downloads can be verified. Builds are
  currently unsigned, so OS first-launch warnings are expected.
