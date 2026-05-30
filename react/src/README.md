# Bridge by Fitshield — React App

## How to Run Locally

```bash
cd react
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Panel Routes

| Panel                     | URL                                                  |
| ------------------------- | ---------------------------------------------------- |
| Panel 1 — Owner Upload    | http://localhost:5173/onboarding                     |
| Panel 2 — Admin Review    | http://localhost:5173/admin/review/fitshield_job_001 |
| Panel 3 — Owner Dashboard | http://localhost:5173/dashboard/menu                 |
| Panel 4 — Final Approval  | http://localhost:5173/admin/final/fitshield_job_001  |

---

## How I Mocked the API

All API calls are mocked locally inside `src/mock/`.

- `mockData.js` — contains the seed data with 8 dishes. Includes 2 dishes with
  OCR confidence below 0.60 (Dal Makhani at 0.45, Mango Lassi at 0.52) and 2
  dishes with edited_by_admin: true (Butter Chicken, Chicken Biryani).
- `mockApi.js` — exports async functions that simulate real network latency
  using setTimeout (600ms delay). The rest of the app uses these functions
  exactly as it would use real fetch calls — no code changes needed to wire up
  a real backend later.

---

## Folder Structure

react/
├── public/
└── src/
├── mock/
│ ├── mockData.js # seed data — 8 dishes, all API shapes
│ └── mockApi.js # async mock functions with 600ms delay
├── components/
│ ├── Navbar.jsx # shared top bar — role badge + panel name
│ ├── Navbar.css
│ ├── ConfidenceBadge.jsx # reusable green/amber/red badge
│ └── ConfidenceBadge.css
├── pages/
│ ├── Panel1Upload.jsx # owner — file upload + countdown timer
│ ├── Panel1Upload.css
│ ├── Panel2AdminReview.jsx # admin — side-by-side + inline ed
│ ├── Panel2AdminReview.css
│ ├── Panel3OwnerReview.jsx # owner — dish cards + progress + submit
│ ├── Panel3OwnerReview.css
│ ├── Panel4FinalCheck.jsx # admin — 3-col diff + approve + push
│ └── Panel4FinalCheck.css
├── App.jsx # routes + layout
└── App.css
