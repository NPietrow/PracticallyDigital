// Who writes the site, shown on the About page.
// Values starting with PLACEHOLDER: are filled in before launch (plan 3).
// A build with indexing on fails while any remain, so they can't go public.
// No email until domain email exists (Nikita, 5 December 2026): the About page
// then offers LinkedIn only. Add `email` here once there is one.

export type Author = {
  name: string;
  role: string;
  bio: string;
  email?: string;
  linkedin: string;
};

export const AUTHOR: Author = {
  name: 'Nikita Pietrow',
  role: 'Data, AI and digital consultant, specialising in digital twins',
  bio:
    "I'm based in Liverpool and work on data, AI and digital twins for industry. Over the last " +
    "10 years I have worked in applied R&D and consulting roles on projects across various " +
    "sectors, including manufacturing, infrastructure, agri-tech and transport, helping " +
    "companies make better use of their data and apply new digital technology. I've worked " +
    "hands-on as a research engineer, building integrated digital systems, and in technology " +
    "pre-sales as a solution architect, helping companies identify digital opportunities and " +
    "plan how to put them in place. Most projects started with an operational problem and ended " +
    "with something a team could build and run: machines and business systems connected, data " +
    "pipelines and dashboards, digital twins and AI models. I am an engineer by background, " +
    "starting in Materials Science and completing an Engineering Doctorate at the University of " +
    "Sheffield, sponsored by Rolls-Royce and the AMRC, on process monitoring and AI modelling " +
    "for high-speed machining.",
  linkedin: 'https://www.linkedin.com/in/nikitapietrow/',
};

const MARK = 'PLACEHOLDER:';

/** Names of the fields still holding a placeholder. */
export function placeholderFields(author: Author): (keyof Author)[] {
  return (Object.keys(author) as (keyof Author)[]).filter((k) => author[k]?.startsWith(MARK));
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINKEDIN_PROFILE = 'https://www.linkedin.com/in/';

/** The fields whose value is malformed, each with what's wrong. A missing email is allowed. */
function malformedFields(author: Author): string[] {
  const problems: string[] = [];
  if (author.email !== undefined && !EMAIL.test(author.email)) {
    problems.push('email (not a valid address)');
  }
  if (!(author.linkedin.startsWith(LINKEDIN_PROFILE) && author.linkedin.length > LINKEDIN_PROFILE.length)) {
    problems.push(`linkedin (must be a profile URL starting ${LINKEDIN_PROFILE})`);
  }
  return problems;
}

/**
 * Throws if an indexable (public) build would show placeholder or malformed
 * author details. Preview builds (indexing off) are left alone.
 */
export function checkAuthorForLaunch(author: Author, indexing: boolean): void {
  if (!indexing) return;
  const missing = placeholderFields(author);
  if (missing.length > 0) {
    throw new Error(
      `Indexing is on but src/data/author.ts still has placeholders in: ${missing.join(', ')}. ` +
        'Fill them in before a public build.',
    );
  }
  const malformed = malformedFields(author);
  if (malformed.length > 0) {
    throw new Error(`Indexing is on but src/data/author.ts has malformed details: ${malformed.join('; ')}.`);
  }
}
