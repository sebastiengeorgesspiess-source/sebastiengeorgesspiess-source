# Swiss Cyber Observatory

[Open the live project](https://sebastienspiess.ch/cyber-observatory/?lang=de) · Source snapshot of 20 December 2026

Search by organisation and open its timeline. The interface distinguishes group claims, media reports, statements, denials and possible exposure through a supplier. A named customer may be at risk even when no direct incident has been confirmed. A missing report does not establish safety.

Read the sources panel for coverage at the latest check. The recurring checks run every four hours. The snapshot covers the Swiss interface, filtering and timeline logic. It excludes operational services, live feeds, geographic assets and incident archives. The public interface includes dated source references, which can change after this snapshot.

## Verification

From this folder run `node --test snapshot.test.cjs` with Node.js 20 or later. The checks use local files only. Use the live link for the complete application. The snapshot depends on shared site components and is not a standalone deployment.
