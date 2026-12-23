// ---- Edit this file to change the site's text. No other code changes needed. ----

export const SCHOOL = {
  name: 'Mojlishpur High School',
  tagline: 'Official Results Portal',
  // Fill these in (leave '' to hide):
  address: '',
  eiin: '',
  phone: '',
}

// One entry per result page. `publishAt` drives the countdown and the
// automatic check at publish time. Use null if the time isn't fixed yet.
// The page goes live when public/results/<id>.json exists.
export const RESULTS = [
  {
    id: 'admission',
    label: 'Admission Result',
    title: 'Admission Result',
    description: 'Check whether you have been selected for admission.',
    publishAt: '2026-12-24T12:00:00+06:00',
    pendingText: 'The admission result will be published on 24 December 2026 at 12:00 PM (Bangladesh time).',
  },
  {
    id: 'exam',
    label: 'Exam Result',
    title: 'Final Exam Result',
    description: 'Check your final examination result.',
    publishAt: null,
    pendingText: 'The final exam result will be published soon. Please check back later.',
  },
]

// Notices shown on the home page (newest first).
export const NOTICES = [
  {
    date: '24 December 2026',
    text: 'Admission result will be published at 12:00 PM on this website.',
  },
]
