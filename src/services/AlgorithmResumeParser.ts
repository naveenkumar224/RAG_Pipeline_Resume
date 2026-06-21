import { EMAIL_REGEX, PHONE_REGEX, EXPERIENCE_REGEX_GLOBAL, extractFirstMatch, extractAllGroups } from '../utils/regex';
import { SKILLS } from '../config/skills';

const LOCATION_CANDIDATES = [
  'Chennai',
  'Bangalore',
  'Bengaluru',
  'Mumbai',
  'Delhi',
  'Hyderabad',
  'Pune',
  'Noida',
  'Gurgaon',
  'Kolkata',
  'Bengaluru'
];

export default class AlgorithmResumeParser {
  public parseResume(rawText: string): Record<string, any> {
    const normalized = rawText.replace(/\r\n/g, '\n').trim();
    const lines = normalized
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => !!line);

    return {
      name: this.extractName(lines),
      email: this.extractEmail(normalized),
      phone: this.extractPhone(normalized),
      location: this.extractLocation(lines),
      skills: this.extractSkills(normalized),
      company: this.extractCompany(lines),
      role: this.extractRole(lines),
      education: this.extractEducation(lines),
      totalExperience: this.extractExperience(normalized)
    };
  }

  public detectSkills(rawText: string): string[] {
    return this.extractSkills(rawText);
  }

  private extractName(lines: string[]): string {
    for (const line of lines.slice(0, 5)) {
      const cleaned = line.trim();
      if (!cleaned) continue;
      if (/^(resume|curriculum vitae|cv)$/i.test(cleaned)) continue;
      if (EMAIL_REGEX.test(cleaned) || PHONE_REGEX.test(cleaned)) continue;
      const words = cleaned.split(/\s+/);
      if (words.length >= 2 && words.length <= 5 && words.every((word) => /^[A-Za-z]+$/.test(word))) {
        return cleaned;
      }
      if (/^[A-Z][A-Za-z]+(\s+[A-Z][A-Za-z]+)+$/.test(cleaned)) {
        return cleaned;
      }
    }
    return '';
  }

  private extractEmail(text: string): string {
    return extractFirstMatch(text, EMAIL_REGEX);
  }

  private extractPhone(text: string): string {
    return extractFirstMatch(text, PHONE_REGEX);
  }

  private extractLocation(lines: string[]): string {
    for (const line of lines) {
      const candidate = LOCATION_CANDIDATES.find((city) => new RegExp(`\\b${city}\\b`, 'i').test(line));
      if (candidate) {
        return candidate;
      }
    }
    return '';
  }

  private extractSkills(text: string): string[] {
    const lower = text.toLowerCase();
    const matched = SKILLS.filter((skill) => lower.includes(skill.toLowerCase()));
    return Array.from(new Set(matched));
  }

  private extractCompany(lines: string[]): string {
    for (const line of lines) {
      const companyMatch = line.match(/(?:company|employer|organization)[:\-]?\s*(.+)/i);
      if (companyMatch && companyMatch[1]) {
        return companyMatch[1].trim();
      }
      const atMatch = line.match(/\bat\s+([A-Za-z0-9&.\- ]+)/i);
      if (atMatch && atMatch[1]) {
        const candidate = atMatch[1].trim();
        if (!/resume|cv/i.test(candidate)) {
          return candidate;
        }
      }
    }
    return '';
  }

  private extractRole(lines: string[]): string {
    const rolePattern = /(Engineer|Developer|Manager|Analyst|Consultant|Architect|Tester|QA|Lead|Coordinator|Specialist|Administrator)/i;
    for (const line of lines.slice(0, 6)) {
      if (rolePattern.test(line)) {
        return line;
      }
    }
    return '';
  }

  private extractEducation(lines: string[]): string {
    const educationPattern = /(B\.?E\.?|BTech|M\.?Tech|MBA|MCA|BSc|MSc|PhD|Diploma|Computer Science|Information Technology)/i;
    for (const line of lines) {
      if (educationPattern.test(line)) {
        return line;
      }
    }
    return '';
  }

  private extractExperience(text: string): number {
    const matches = extractAllGroups(text, EXPERIENCE_REGEX_GLOBAL);
    if (!matches.length) return 0;
    const values = matches.map((match) => parseFloat(match[1] || '0')).filter((value) => !Number.isNaN(value));
    return values.length ? Math.max(...values) : 0;
  }
}
