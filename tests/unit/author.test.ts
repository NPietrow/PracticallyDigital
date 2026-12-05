import { describe, it, expect } from 'vitest';
import { AUTHOR, placeholderFields, checkAuthorForLaunch } from '../../src/data/author';

const filled = {
  name: 'Nikita Pietrow',
  role: 'Consultant',
  bio: 'A real bio.',
  email: 'hello@example.com',
  linkedin: 'https://www.linkedin.com/in/example/',
};

describe('AUTHOR', () => {
  it('names Nikita Pietrow as the author', () => {
    expect(AUTHOR.name).toBe('Nikita Pietrow');
  });
});

describe('placeholderFields', () => {
  it('lists every field still marked PLACEHOLDER:', () => {
    expect(placeholderFields({ ...filled, bio: 'PLACEHOLDER: bio', email: 'PLACEHOLDER:a@b.c' })).toEqual([
      'bio',
      'email',
    ]);
  });

  it('is empty once everything is filled in', () => {
    expect(placeholderFields(filled)).toEqual([]);
  });
});

describe('checkAuthorForLaunch', () => {
  const withPlaceholder = { ...filled, linkedin: 'PLACEHOLDER:https://www.linkedin.com/in/x/' };

  it('allows placeholders while indexing is off (preview builds)', () => {
    expect(() => checkAuthorForLaunch(withPlaceholder, false)).not.toThrow();
  });

  it('fails an indexable build that still has placeholders, naming the field', () => {
    expect(() => checkAuthorForLaunch(withPlaceholder, true)).toThrow(/linkedin/);
  });

  it('allows an indexable build once everything is filled in', () => {
    expect(() => checkAuthorForLaunch(filled, true)).not.toThrow();
  });

  it('rejects a malformed email in an indexable build', () => {
    for (const email of ['hello', 'hello@example', 'hello @example.com', '@example.com']) {
      expect(() => checkAuthorForLaunch({ ...filled, email }, true), email).toThrow(/email/);
    }
  });

  it('allows an indexable build with no email (LinkedIn only, until domain email exists)', () => {
    const { email: _email, ...noEmail } = filled;
    expect(placeholderFields(noEmail)).toEqual([]);
    expect(() => checkAuthorForLaunch(noEmail, true)).not.toThrow();
  });

  it("rejects a LinkedIn address that isn't a profile URL", () => {
    for (const linkedin of [
      'https://www.linkedin.com/company/example/',
      'http://www.linkedin.com/in/example/',
      'https://linkedin.com/in/example/',
      'https://www.linkedin.com/in/',
      'www.linkedin.com/in/example/',
    ]) {
      expect(() => checkAuthorForLaunch({ ...filled, linkedin }, true), linkedin).toThrow(/linkedin/);
    }
  });

  it('still allows malformed values while indexing is off (preview builds)', () => {
    expect(() => checkAuthorForLaunch({ ...filled, email: 'hello', linkedin: 'x' }, false)).not.toThrow();
  });
});

describe('the real author details', () => {
  it('are filled in and pass the launch check', () => {
    expect(placeholderFields(AUTHOR)).toEqual([]);
    expect(() => checkAuthorForLaunch(AUTHOR, true)).not.toThrow();
  });
});
