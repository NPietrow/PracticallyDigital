// Lighthouse CI: scores eight key pages (including both launch articles) of a deployed site and fails if any
// category falls below its threshold. The address comes from PD_DEPLOYED_URL,
// the same variable the deployed Playwright checks use.
const base = (process.env.PD_DEPLOYED_URL ?? '').trim().replace(/\/+$/, '');
if (!base) {
  throw new Error('PD_DEPLOYED_URL is not set: give the address of the deployed site to check.');
}

const PAGES = [
  '/',
  '/insights/',
  '/insights/data-foundations/',
  '/insights/industrial-ai/',
  '/topics/',
  '/digital-lab/',
  '/about/',
  '/search/',
];

module.exports = {
  ci: {
    collect: {
      url: PAGES.map((path) => `${base}${path}`),
      // Three runs per page; Lighthouse CI asserts on the median, which smooths
      // out noise from shared CI machines.
      numberOfRuns: 3,
      settings: {
        // Lighthouse runs on PR previews, which are always noindex, so this
        // audit would always fail the "page is blocked from indexing" check.
        skipAudits: ['is-crawlable'],
      },
    },
    assert: {
      assertions: {
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './lighthouse-report',
    },
  },
};
