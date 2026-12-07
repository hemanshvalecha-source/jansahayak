# JanSahayak AI

**Every problem deserves a path forward.**

JanSahayak AI helps citizens describe an everyday problem by **voice, photo or text** (Hindi, English or Hinglish), detects its **category**, gives **exactly three practical steps**, and links only to **verified official helplines and portals**. Plans are tracked in an **ActionMap**, turned into an editable complaint with **ConnectNow**, exported as a **PDF**, and visualised on a **3D ImpactMap** and an **analytics dashboard**.

> Not a government service. It never files complaints for you, never diagnoses, and tells you to call **112** in emergencies.

---

## Judge demo (2 minutes, no sign-up)

1. Open the site → watch the hero live preview, scroll through **From World to You** (or press *Skip intro*).
2. Press **Speak Your Problem** → you are logged in as a guest → choose *हिन्दी*, say *"हमारी गली में 5 दिन से कचरा नहीं उठा"* → *Understand my problem*.
3. See the **category reveal**, detected language, missing info, follow-up questions → **Save to my ActionMap**.
4. Tick the steps (progress ring + celebration), open **ConnectNow**, choose a verified portal → *Copy & open portal*.
5. **PDF report** → *Download PDF* (Hindi renders correctly).
6. **New problem → Scan** → try a sample photo (labelled demo) or your own photo (on-device AI).
7. **Resources**: search "1930" → official source + check date on every card.
8. **ImpactMap 3D**: rotate, zoom, *Street level*, click a marker. **Analytics**: date filters, legend toggles, table view.
9. **Sahayak Live** (floating orb): ask "What is my progress?" by voice or text.
10. Top bar → **Reset demo** restores the fictional reports.

## Features implemented

| Requirement | Where | Status |
|---|---|---|
| Smart Category Detection (Education, Health Awareness, Public Safety, Civic Issues, Environment, Public Services, Other) | `src/lib/engine.ts`, `/ask` | ✅ live AI or rule-based; shows matched keywords, multi-category confirm, user correction |
| Solution Generator – exactly 3 steps | `src/lib/kb.ts` (18 problem types, EN+HI), `/api/ai` | ✅ title, explanation, instructions, timeframe, verified resources, completion control |
| Urgent safety override | `URGENT` in `kb.ts` | ✅ self-harm / medical / fire / violence → 112 (and Tele-MANAS 14416) first |
| Resource Finder (verified) | `src/lib/resources.ts`, `/resources` | ✅ 16 verified + 1 unverified + 1 unavailable, source link + check date, search/filters, copy, save |
| Report Dashboard | `/reports`, `/app` | ✅ search, category filter, date sort, grid/list, edit, delete, progress |
| Voice input (JanVaani) | `src/components/Voice.tsx` | ✅ orb, real waveform, timer, pause/stop/cancel/edit, 13 language codes |
| Hindi + English | everywhere (`useL`) | ✅ full UI in both, switchable at any time |
| Text-to-speech | `src/lib/media.ts` | ✅ read plan aloud, Sahayak voice replies, read-aloud instructions |
| Charts | `src/components/Charts.tsx`, `/analytics`, `/impact` | ✅ line, donut, bars, rings, tooltips, date filters, legend toggles, table view |
| PDF reports | `/reports/:id/pdf` | ✅ preview, print, download (html2canvas + jsPDF keeps Devanagari shaping) |
| VisionAI | `src/components/Scan.tsx`, `src/lib/clip.ts` | ✅ camera/upload, crop, privacy blur, EXIF stripped, scanning beam; live AI or on-device CLIP; sample photos labelled demo |
| ActionMap | `/plan/:id` | ✅ timeline, progress ring, edit, notes, .ics calendar reminders, persistence |
| ConnectNow | `/plan/:id#connect` | ✅ EN/HI editable draft, copy, verified portal, save; never auto-submits |
| ImpactMap 3D | `src/pages/ImpactMap.tsx` | ✅ three.js city (schools, hospital, park, municipal office, towers, trees, moving cars), orbit/zoom/pan, bird/street/iso, filters, clickable buildings & markers, fullscreen, 2D fallback, pauses off-screen |
| Sahayak Live | `src/components/Sahayak.tsx`, `/assistant` | ✅ floating orb + page, voice/text, typing indicator, suggestions, progress from saved reports, navigation, create report |
| Cinematic landing + From World to You | `src/pages/Landing.tsx` | ✅ GSAP ScrollTrigger scrubbed, reversible, Skip intro, lite version for mobile / reduced motion / low data |
| Auth | `src/lib/auth.ts`, `/login` `/signup` `/forgot` | ✅ Supabase Auth when configured; otherwise device demo accounts with PBKDF2-SHA256 hashes; strength meter, show/hide, guest demo |
| Onboarding | `Guide` in `Shell.tsx` | ✅ 3-slide first-visit walkthrough, replayable |
| Accessibility | `/settings` | ✅ font size, high contrast, reduced motion, low-bandwidth, dark/light, keyboard focus, labels, table views, bottom nav with central report button |

## Honesty rules built in

- Every output says which engine produced it: **Live AI** or **Rule-based demo**. No fake confidence numbers; on-device CLIP shows its real scores.
- Sample photos say *"Demonstration: pre-written label"*. Demo reports are marked **Demo** and the PDF carries a demo watermark.
- The AI can only reference resource **ids** from the verified list; the server strips anything else.
- Charts are computed from stored records or clearly labelled fictional data. No real-world impact statistics are claimed.

## Verified resources (checked 7 Dec 2026)

| Resource | Contact | Source |
|---|---|---|
| ERSS emergency | 112 | https://112.gov.in/about |
| Cyber crime | 1930, cybercrime.gov.in | https://cybercrime.gov.in |
| Child Helpline | 1098 | https://pib.gov.in/PressReleasePage.aspx?PRID=1933794 |
| Tele-MANAS | 14416 / 1800-89-14416 | https://dghs.mohfw.gov.in/national-mental-health-programme.php |
| National Consumer Helpline | 1915 / 1800-11-4000 | https://consumerhelpline.gov.in/public/contact |
| Aadhaar (UIDAI) | 1947 | https://uidai.gov.in/images/news/press_release_on_toll_free_changed_to_1947.pdf |
| Voter Helpline | 1950 / 1800-11-1950 | https://pib.gov.in/PressReleasePage.aspx?PRID=2183805 |
| CPGRAMS | pgportal.gov.in | https://pgportal.gov.in/Home/Faq |
| CM Helpline MP | 181 (MP only) | https://cmhelpline.mp.gov.in/faq.html |
| Swachhata-MoHUA | app | https://sbmurban.org/swachhtha-app |
| Anti-ragging | 1800-180-5522 | https://nitkkr.ac.in/?p=37252 |
| NSP, SWAYAM, PM eVidya, PM-JAY, CPCB | websites | see `src/lib/resources.ts` |

To update: edit `src/lib/resources.ts` (the administrator-maintained list), change `verifiedOn` and `source`.

## Tech

React 18 + TypeScript + Vite · React Router (each feature has its own URL) · GSAP + ScrollTrigger · three.js · transformers.js (CLIP) · jsPDF + html2canvas · Vercel serverless function `api/ai.ts` with a provider abstraction (Anthropic or OpenAI).

```
src/lib/       engine.ts (SmartSense+SolutionAI) · kb.ts · resources.ts · store.ts · auth.ts · media.ts · clip.ts · demo.ts · photos.ts · i18n.ts
src/components Shell, Voice, Scan, Sahayak, Charts, ResourceCard, ui, Icon
src/pages/     Landing, Info (How/Features/Privacy), Auth (+Settings), Dashboard, Ask, Plan, Reports (+PdfView), Resources, Analytics (+Impact), ImpactMap
api/ai.ts      server-side AI (keys never reach the browser), validation, rate limit
```

## Setup

```bash
npm install --ignore-scripts   # skips onnxruntime-node native download (only the web runtime is used)
npm run dev                    # http://localhost:5173
npm run build                  # type-check + production build
```

### Deploy on Vercel
Import the GitHub repo → framework **Vite** → Deploy (the included `.npmrc` sets `ignore-scripts=true`, so no install override is needed). Then optionally add env vars (see `.env.example`):

| Variable | Effect |
|---|---|
| `GEMINI_API_KEY` (free, from Google AI Studio), or `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Turns on live AI for text, photos and Sahayak Live. Gemini tries `gemini-3.5-flash`, then `gemini-3.1-flash-lite`, and falls back to the rule-based engine on quota or errors |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Real accounts and password-reset emails via Supabase Auth |

## Testing results (7 Dec 2026, headless Chrome against the production build)

Passed: landing + scroll story, all public routes, sign-up (hashed), sign-in, wrong-password error, guest demo, text → category → 3 steps → save, tick all steps → completion, persistence after reload, PDF download, ambiguous input → clarification, urgent input → safety screen, Hindi input (Public Safety), Hinglish input (Health Awareness, language "Hinglish"), voice and scan screens, reports search + list view, resource search, analytics, 3D map + street view + 2D fallback, Sahayak Live progress answer, Hindi UI + dark theme, mobile layout. **Console errors: none.** `tsc --noEmit` clean; `vite build` passes.

Not testable headless (test on a real phone/Chrome): live microphone transcription, camera capture, CLIP model download, text-to-speech voices.

## Known limitations

- Without an AI key, understanding uses keyword rules (Hindi, English, Hinglish). Other languages are captured by the browser's speech service but need live AI to be understood; the UI says so.
- Speech recognition and Hindi TTS voices depend on the browser (best in Chrome/Edge on Android and desktop).
- Demo accounts and reports live in the browser's storage. Use Supabase (or another backend) for server-side storage and access control in production.
- The rate limit in `api/ai.ts` is per server instance (in-memory).
- ImpactMap wards are synthetic; markers are counts per category, never locations.
- No government API is connected; ConnectNow only drafts and opens official portals.

## Credits

Design system: [shadcn/ui](https://ui.shadcn.com) (MIT), re-implemented in CSS · Icons adapted from [Lucide](https://lucide.dev) (ISC) · Home drone video: [Aerial View of Urban Landscape in New Delhi](https://www.pexels.com/video/aerial-view-of-urban-landscape-in-new-delhi-31948241/) by Shantanu Kumar, [Pexels License](https://www.pexels.com/license/) (reusable `src/components/DroneHero.tsx`) · Photos: [Unsplash](https://unsplash.com/license) (illustrative only) · Fonts: Plus Jakarta Sans, Inter, Instrument Serif, Noto Sans Devanagari (SIL OFL) · CLIP model via transformers.js · Logo: JanSahayak AI mark by the team.
