# Architecture

## Overview
React + TypeScript + Vite static single-page application. UI state is loaded from a small persistence module. The persistence module stores subjects and topics in IndexedDB object stores; no server is involved.

## Layers
- Presentation: `src/App.tsx` and `src/styles.css`.
- Domain contracts: `src/types.ts`.
- Starter catalogue: `src/catalogue.ts`.
- Persistence and backup: `src/db.ts`.

## Storage
IndexedDB database `traecket-gcse`, version 1, with `subjects` and `topics` object stores keyed by stable IDs. This keeps the app offline-capable after the static assets have loaded. JSON backups use schema version 1.

## Privacy and security
No authentication or server-side identity is implemented. Browser profile access is the practical boundary; anyone using the same browser profile can access the data. Do not store highly sensitive information. Backups are unencrypted JSON and should be kept private.

## Future migration
If a server or multi-user support is introduced, define an explicit identity/authorisation model and a migration strategy for local records. Do not put private server credentials in Vite client environment variables.
