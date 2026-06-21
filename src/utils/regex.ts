export const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
export const PHONE_REGEX = /(\+91[\-\s]?)?[0]?(91)?[789]\d{9}/;
export const EXPERIENCE_REGEX = /(\d+(\.\d+)?)\s*(years|yrs)/i;
export const EXPERIENCE_REGEX_GLOBAL = new RegExp(EXPERIENCE_REGEX.source, 'gi');

export function extractFirstMatch(text: string, regex: RegExp): string {
  const match = text.match(regex);
  return match && match[0] ? match[0].trim() : '';
}

export function extractFirstGroup(text: string, regex: RegExp, groupIndex = 1): string {
  const match = text.match(regex);
  return match && match[groupIndex] ? match[groupIndex].trim() : '';
}

export function extractAllGroups(text: string, regex: RegExp): RegExpMatchArray[] {
  const globalRegex = regex.global ? regex : new RegExp(regex.source, regex.flags + 'g');
  return Array.from(text.matchAll(globalRegex));
}
