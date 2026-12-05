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
  composables/       useAuth (session) and useUi (modals, video)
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

## Auth status

Sign-in is a front-end placeholder. `useAuth` keeps a session in `localStorage` and the router uses it to hide pages, but anyone can edit it in their browser, so it is **not security**. Until a backend exists:

- In `npm run dev`, `/admin` is open so you can keep building it.
- In production, `/admin` is closed to everyone because no login can produce an admin role yet.

Once there is an API, call `setSession()` with the user the server returns and enforce permissions on the server.

## Deploying to Vercel

The app lives in `Frontend/`, so set the Vercel project's **Root Directory** to `Frontend`. `vercel.json` rewrites every path to `index.html` so deep links such as `/sermons` work on refresh.
