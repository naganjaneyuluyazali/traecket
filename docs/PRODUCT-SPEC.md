# Product specification

## Goal
A simple GCSE-only family revision tracker that makes topic coverage and confidence visible without requiring an online account.

## Agreed decisions
- Scope: GCSE only.
- Curriculum: hybrid. Ship a versioned starter catalogue and allow parents to add custom topics and notes.
- Storage: local to the browser/device.
- Backup: portable JSON export/import.
- Authentication: deferred; no login, accounts, passwords, sessions or tokens in this phase.
- Hosting: static frontend on GitHub Pages.
- Initial school profile: Dorothy Stringer School, Brighton. Published GCSE information indicates Pearson Edexcel Mathematics, AQA English Language/Literature and AQA Combined Science. Keep the board configurable per subject because board choices can differ by subject and may change by cohort.
- Daily practice target: 15 questions per day — 5 Mathematics, 5 Science and 5 English.

## Daily GCSE Challenge
- Present a fresh daily set of 15 questions, grouped into Mathematics, Science and English (five each).
- Prioritise challenging GCSE questions, including Higher-tier Mathematics and suitable advanced GCSE science questions where applicable.
- Match questions to the learner's selected exam board and qualification/specification wherever possible.
- Science practice should rotate Biology, Chemistry and Physics to maintain coverage. English practice should rotate Language and Literature skills and texts/topics as appropriate.
- Track question source metadata: awarding body, qualification/specification code, paper, series/year, paper/question reference, topic, marks and difficulty.
- Use official past-paper questions only where reproduction/use is permitted by the awarding body or licence. Do not scrape or republish copyrighted papers without permission. Where a question cannot lawfully be reproduced, provide an original question written to the same specification point and exam style, clearly labelled as original practice rather than a past-paper question.
- Provide marks, worked explanations/mark-scheme guidance and topic links after submission.
- Record daily completion, attempts, scores and topic-level strengths/areas to revisit.
- Keep question-bank content versioned and attributable; do not claim a question is from a past paper unless its provenance has been verified.

## Core workflows
1. Open dashboard and see total, confident, in-progress and per-subject progress.
2. Select a subject and inspect its topics.
3. Add a subject with an exam board.
4. Add/edit/delete topics, including specification reference, progress status and notes.
5. Search topics/notes and filter by status.
6. Export a JSON backup or restore one.
7. Complete the Daily GCSE Challenge and review answers, marks and explanations.

## Topic statuses
- Not started
- Learning
- Revising
- Confident

## Non-goals for the current baseline
Authentication, cloud sync, multi-device real-time sync, teacher accounts, timetable generation, grade prediction, notifications and mobile native apps.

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
- [x] GitHub Pages deployment
- [x] Seed Dorothy Stringer published exam boards for English, Maths and Science, while retaining per-subject configurability
- [ ] Daily 15-question challenge and question-bank data model
- [ ] Verified exam-board/specification mapping and lawful question-source ingestion
- [ ] Attempt history, marks, explanations and topic analytics
