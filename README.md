# فرصتك | ForSaktak

**ForSaktak** is a bilingual (Arabic RTL / English LTR) youth sports talent discovery and development web prototype built for **Minya Governorate**, Egypt.

## Key Features
- **Public Website & Talent Discovery**: Animated landing page, About / How It Works, Minor Protection & Safety Charter, Clubs & Trials directories, and multi-filter Talent Discovery across 7 sports and Minya's 2 cities + 9 administrative centers.
- **Digital Sports Passport**: Shareable athletic credential with 6-axis skill breakdown, physical benchmarks, recorded achievements, and performance progression chart.
- **Role-Based Dashboards (Client-Side Prototype)**:
  - **Athlete**: Profile & combine editor, simulated highlight upload, evaluation insights, trial applications, and incoming scout invitation responses.
  - **Scout**: Shortlists, private notes, side-by-side radar comparison, scout evaluations, and safe trial invitations.
  - **Coach**: Squad roster, coach verification endorsements, and structured Evaluation Studio.
  - **Club / Academy**: Club profile editor, trial creation/management, applicant screening workflow, and watchlist.
  - **Platform Admin**: Verification center, `<18` minor protection & content moderation audits, user directory, and trial oversight.
- **Scouty Assistant**: Role-aware interactive prototype assistant connected to local mock data (simulated guidance, not real AI).
- **Privacy by Design**: Strict `<18` minor data masking and guardian-mediated outreach workflows persisted locally via `localStorage`.

## Tech Stack
- **Vite** + **React 19** + **TypeScript** + **Tailwind CSS v4**
- **React Router (`HashRouter`)** + **Lucide Icons**

## Run Locally
```bash
npm install
npm run dev
```

## Build Static Output
```bash
npm run lint
npm run build
```

> **Note**: This is a fully static client-side frontend prototype using simulated mock data and browser `localStorage` with no live backend, real authentication, or real AI outputs.
