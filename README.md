# Mojlishpur High School — Results Portal

React + Vite static site, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

- Site text (school name, notices, publish time for the countdown, "will be published" messages): `src/config.js`
- Result data: `public/results/admission.json` and `public/results/exam.json`
  - If a file is **missing**, the page shows the "will be published" notice.
  - Adding the file publishes it. No code changes needed.

> ⚠️ Everything in this repo and on the site is public. Don't push a result file
> before the publish time, and only include columns that are fine for anyone to see
> (Roll, Name, Class, Merit Position, Status). No phone numbers or guardian details.

## One-time setup (do this TODAY)

1. Create the GitHub repo (public), then **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push this folder to it (branch `main`).
   - If the first Actions run is red because Pages wasn't enabled yet: enable it, then
     **Actions → Deploy to GitHub Pages → Run workflow**.
3. Open the **Actions** tab and wait for "Deploy to GitHub Pages" to finish (green ✓).
4. Open the site and check it shows "will be published…".

## Publishing a result (e.g. 24 Dec 2026, 12:00 PM)

1. In Excel: **File → Save As → CSV UTF-8 (Comma delimited)**. The first row must be headers and include a `Roll` column.
2. Convert:
   ```
   node scripts/csv-to-json.mjs path/to/admission.csv admission "Admission Result 2027" "Class Six"
   ```
   (use `exam` instead of `admission` for the exam result)
3. Check locally: `npm run build && npm run preview`, then search a few rolls.
4. In `src/config.js`, update the home notice (e.g. "Admission result has been published").
5. At 12:00, publish (add + commit + push together):
   ```
   git add public/results/admission.json src/config.js
   git commit -m "Publish admission result"
   git push
   ```
6. The site updates about 1–3 minutes later (watch the Actions tab).

Tip: prepare and check the JSON before noon, but **don't commit it** until 12:00.
Once the result is committed, don't push anything else before noon, or it goes live early.

## Development

```
npm install
npm run dev
```

`npm install` also turns on a git **pre-push hook** (`.githooks/pre-push`): every push to `main`
first runs `npm run build`, and a failed build cancels the push.
Skip it once with `git push --no-verify`.
