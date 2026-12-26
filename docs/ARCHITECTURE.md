# Architecture

## Current application
React + TypeScript + Vite static single-page application. The existing GCSE tracker currently stores subjects, topics and challenge attempts in IndexedDB on the current browser/device. JSON backup/import remains available.

## Authentication and family accounts (approved design; implementation pending)
The next milestone introduces Supabase Auth and a hosted database so a family can use Traecket across devices.

### Parent account
- Parent registration collects only an email address.
- Parent verifies ownership using a passwordless email OTP or magic link.
- No parent name, phone number or parent password is collected in this phase.
- The verified parent identity is the owner of one family account.

### Child accounts
- A parent can create no more than two child profiles.
- Each child profile collects only the child's display name and school year.
- The system generates a unique student user ID and a temporary password.
- Children sign in independently with their student user ID and password.
- Require a password change at first sign-in.
- Children must only be able to read and update their own learning records. A parent can manage the two linked child profiles and view their progress.

### Security requirements
- Enforce the two-child maximum in server-side database policies/functions, not only in the UI.
- Never store plaintext passwords. Use the authentication provider's password hashing.
- Keep Supabase service-role credentials exclusively in server-side Edge Functions; never expose them in Vite/client code.
- Verify the parent's authenticated identity before creating or managing child accounts.
- Apply row-level security to family and student data; do not rely on client-side filtering.
- Do not expose a child's temporary password again after it has been issued. Parent delivery requires a verified parent email and configured email delivery.
- Rate-limit authentication and account-creation endpoints.
- Provide account recovery for parents and a parent-assisted reset process for child passwords.

### Data model (initial)
- `families`: id, parent_auth_user_id, created_at.
- `students`: id, family_id, student_user_id, display_name, school_year, auth_user_id, must_change_password, created_at.
- Learning records (subjects, topics, challenge attempts) must be scoped to a student account once multi-user mode is enabled.

### Migration and rollout
- Keep the current local-only experience working until the hosted backend is configured and tested.
- Do not automatically upload existing browser data to a new account without the parent's explicit consent.
- Plan an explicit local-data import/migration step after sign-in is working.
- Use environment variables for the Supabase project URL and public anon/publishable key. These are client configuration values; the service-role key must remain server-side.

## Existing code layers
- Presentation: `src/App.tsx` and `src/styles.css`.
- Domain contracts: `src/types.ts`.
- Starter catalogue: `src/catalogue.ts`.
- Local persistence and backup: `src/db.ts`.

## Current privacy boundary
Until the hosted authentication milestone is implemented, browser profile access remains the practical boundary. Anyone using the same browser profile can access local records. JSON backups are unencrypted and should be kept private.
