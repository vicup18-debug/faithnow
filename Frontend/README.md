# Faith-Now frontend

Vue 3 + TypeScript + Vite + Tailwind CSS 3 front end for Faith-Now: sermons library, academy courses, events, and member dashboards.

## Getting started

```bash
cd Frontend
npm install
npm run dev      # local dev server
npm run build    # type-check (vue-tsc) + production build
npm run preview  # serve the production build locally
```

## Structure

```
src/
  App.vue            shell: nav, auth modal, video player, footer
  main.ts            app entry, installs the router
  router/            routes and sign-in / admin guards
  composables/       useAuth (session), useProgress (lessons, exams) and useUi (modals, video)
  data/              course and lesson content
  lib/               Supabase client and generated database types
  views/             page-level compositions (HomeView)
  components/        sections, pages and modals
```

## Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home | public |
| `/sermons` | Sermons library | public |
| `/academy` | Academy | public |
| `/academy/course/:id` | Course | public |
| `/events` | Events | public |
| `/dashboard` | Member dashboard | signed in |
| `/admin` | Admin dashboard | admin |
| `/reset-password` | Choose a new password | from email link |

## Backend (Supabase)

`.env` holds the project URL and publishable key. Both are meant to be public. **Never** commit a secret or `service_role` key.

Access rules live in the database, in `supabase/migrations`:

| Data | Members | Admins |
| --- | --- | --- |
| Profiles, lesson progress, exam results | own only | read all |
| Prayer requests | send only | read, mark as prayed for |
| Exam questions | without the answers | full access |

Exams are marked in the database, and each level needs a 70% pass in the one before it. An exam shows "not ready yet" until its questions are added to `exam_questions` (`correct_index` counts from 0).

Course and lesson text lives in `src/data/courses.ts`.

### Setup in the Supabase dashboard

1. **Authentication > URL Configuration**: set the Site URL to the live address and add `<address>/**` to Redirect URLs. Add `http://localhost:5173/**` for local work.
2. **Custom SMTP**: the built-in email service only delivers to members of the Supabase team, so public sign-up needs your own email provider.
3. **Google sign-in**: enable the Google provider. The button then appears by itself.

## Deploying to Vercel

The app lives in `Frontend/`, so set the Vercel project's **Root Directory** to `Frontend`. `vercel.json` rewrites every path to `index.html` so deep links such as `/sermons` work on refresh.
