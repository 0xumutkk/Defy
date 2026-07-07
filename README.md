# Defy — Login + Dashboard (Next.js / Tailwind / shadcn-style / Redux)

Implementation of the "1a" login design and the blank dashboard, built with:
- **Next.js 14** (App Router)
- **Tailwind CSS** (brand color `#00aced` registered as `brand` in `tailwind.config.ts`)
- **shadcn-style components** (`components/ui/button.tsx`, `input.tsx`, `label.tsx` — same pattern the shadcn CLI generates: `cva` variants + `cn` merge helper, not a raw npm package)
- **Redux Toolkit** (`store/authSlice.ts`) for auth state; `react-redux` provider wraps the app in `components/providers.tsx`

## Run it

```
cd defy-nextjs
npm install
npm run dev
```

Visit `http://localhost:3000` — redirects to `/login`. Submitting the form dispatches `loginSuccess` and routes to `/dashboard`, which reads `isAuthenticated` from Redux and bounces back to `/login` if false. The avatar in the dashboard topbar dispatches `logout`.

## Notes
- The password field submit is stubbed (`loginSuccess` fires unconditionally) — wire `handleSubmit` in `app/login/page.tsx` to your real auth API.
- Only the 1a (split-screen) login layout was implemented; the 1b/1c explorations were left as HTML references only.
- Sidebar nav items and dashboard content are static placeholders matching the empty-state design — no data fetching wired up yet.
