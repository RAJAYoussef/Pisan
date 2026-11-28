<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## PiSan architecture
- Verify partner codes only inside session or authenticated teacher handlers against the service-role-only code registry; never expose codes through client bundles or Data API column grants.
- Show the test-view bar only in development or on Lovable id-preview hosts; published hosts must not expose test controls.
- Anonymous learning sessions use a high-entropy browser capability, hashed server-side; all private reads and writes require it, avoiding personal email collection and anonymous Auth signups.
- Store learning progress and daily quotas in Cloud; consume quotas transactionally to prevent parallel requests bypassing limits.
- Pedagogical modules are in-app workspace tabs; keep the shared session and language state in the workspace, with focused components for each teaching activity.
- Use browser speech synthesis for statement playback, with language selection and visible unsupported-browser errors; no paid AI narration is required.
- Keep CPA exercise selection and concrete/calculation validation in the shared exercise module; use normalized school levels for both demos and generated practice so their difficulty stays aligned.
- Teacher accounts use magic-link Auth and a protected named workspace; anonymous students retain capability sessions so email is never required for learners.
- Teacher class endpoints authorize ownership through the caller-scoped client before privileged session reads; expose membership UUIDs, never session hashes.
- Class joining uses a service-only transaction with a rolling-hour attempt counter locked on the capability session; return refusals rather than throwing so failed attempts commit. Partner entitlement comes from the active registry.
- Membership departures delete only the authorized membership, never learning progress; teacher deletion checks ownership and membership through caller-scoped reads before privileged deletion, and learner deletion requires the capability hash.
- Teacher DYS revisions apply once per browser, with a private local backup restored on disable; learner adjustments persist between revisions and never reach the teacher.
- Coach Pi runs only in a server function, for partner or class-member sessions, never during graded tests or the diagnostic: the client sends only a notion/question index or exercise id, the server rebuilds statement and answer, consumes locked per-session and global daily counters, filters replies leaking the answer, and accepts assistant history only with a server HMAC signature; conversations are never stored.
- Streaks count only finished exercises on the learner's local day: the browser sends its IANA zone, the server validates it and computes the day, and public.record_pisan_streak (mirroring nextStreak in src/lib/plan.ts) updates count/freezes under a session lock, so parallel saves cannot double-count.
- The daily challenge is chosen deterministically from the date and programme notions (src/lib/challenge.ts), graded only server-side, and claimed once per local day by public.claim_pisan_challenge; it never consumes the exercise quota.
- Learner progress writes go through public.append_pisan_attempt (row lock, last 500 attempts, streak in the same transaction); streak/challenge days must be strictly after the last stored day and at most UTC tomorrow; the server uses only profile.timezone, changeable once per 7 days (timezone_changed_at), so zone hopping cannot replay days.
- Class assignments live in public.class_assignments: teachers create, list and delete them through their caller-scoped client (RLS on class ownership); pupils read them only through studentAssignments, which hashes the capability and checks class membership before a service read and never returns class ids; completion is computed from skill mastery, never stored.
- The fraction learning journal (public.fraction_learning_journal) is append-only: written and read only through server functions with the hashed capability, never exposed to anon/authenticated; browser evidence stays 'unverified_client_input'; a journal failure never interrupts the learner.
- Graded work is scored by the server: the mock test, diagnostic (replayed from the raw choices) and consolidation are graded in src/lib/grading.functions.ts; skill pathways and quick checks get a server-drawn seed and an HMAC ticket (src/lib/skill-session.ts), every check sends the raw answer, missed steps stay in the ticket, and finishing records once (ticket ref). saveAttempt only takes 1-point workshop activities.
- The marketing site owns "/" (fr), "/en", "/ar", "/es" and the pricing pages; the student app lives at /app (manifest start_url, and "/?source=app" redirects there for already-installed apps). Site copy is in src/lib/site-i18n.ts, the public origin only in SITE_URL (src/lib/site.ts), so changing domain is one edit.
- Every route declares staticData.sitemap; /sitemap.xml is derived from the router (src/lib/sitemap.ts), private areas use "exclude-subtree".
