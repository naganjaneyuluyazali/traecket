# Product specification

## Goal
A simple GCSE-only family revision tracker that makes topic coverage and confidence visible without requiring an online account.

## Agreed decisions
- Scope: GCSE only.
- Curriculum: hybrid. Ship a versioned starter catalogue and allow parents to add custom topics and notes.
- Storage: local to the browser/device.
- Backup: portable JSON export/import.
- Authentication: deferred; no login, accounts, passwords, sessions or tokens in this phase.
- Hosting: static frontend; GitHub Pages workflow included.

## Core workflows
1. Open dashboard and see total, confident, in-progress and per-subject progress.
2. Select a subject and inspect its topics.
3. Add a subject with an exam board.
4. Add/edit/delete topics, including specification reference, progress status and notes.
5. Search topics/notes and filter by status.
6. Export a JSON backup or restore one.

## Topic statuses
- Not started
- Learning
- Revising
- Confident

## Non-goals for this phase
Authentication, cloud sync, multi-device real-time sync, teacher accounts, timetable generation, grade prediction, notifications, mobile native apps and non-GCSE qualifications.

## Acceptance checklist
- [x] Local-first app structure and persistent storage
- [x] Starter subject/topic catalogue
- [x] Subject creation
- [x] Topic create/read/update/delete
- [x] Progress dashboard and subject summaries
- [x] Search and status filtering
- [x] JSON backup and restore with schema validation
- [x] Responsive layout
- [x] Build/test scripts and CI deployment workflow
- [ ] Confirm successful build and tests in a configured environment
- [ ] Enable GitHub Pages in repository settings
