"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const regex_1 = require("../utils/regex");
const skills_1 = require("../config/skills");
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
class AlgorithmResumeParser {
    parseResume(rawText) {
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
    detectSkills(rawText) {
        return this.extractSkills(rawText);
    }
    extractName(lines) {
        for (const line of lines.slice(0, 5)) {
            const cleaned = line.trim();
            if (!cleaned)
                continue;
            if (/^(resume|curriculum vitae|cv)$/i.test(cleaned))
                continue;
            if (regex_1.EMAIL_REGEX.test(cleaned) || regex_1.PHONE_REGEX.test(cleaned))
                continue;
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
    extractEmail(text) {
        return (0, regex_1.extractFirstMatch)(text, regex_1.EMAIL_REGEX);
    }
    extractPhone(text) {
        return (0, regex_1.extractFirstMatch)(text, regex_1.PHONE_REGEX);
    }
    extractLocation(lines) {
        for (const line of lines) {
            const candidate = LOCATION_CANDIDATES.find((city) => new RegExp(`\\b${city}\\b`, 'i').test(line));
            if (candidate) {
                return candidate;
            }
        }
        return '';
    }
    extractSkills(text) {
        const lower = text.toLowerCase();
        const matched = skills_1.SKILLS.filter((skill) => lower.includes(skill.toLowerCase()));
        return Array.from(new Set(matched));
    }
    extractCompany(lines) {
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
    extractRole(lines) {
        const rolePattern = /(Engineer|Developer|Manager|Analyst|Consultant|Architect|Tester|QA|Lead|Coordinator|Specialist|Administrator)/i;
        for (const line of lines.slice(0, 6)) {
            if (rolePattern.test(line)) {
                return line;
            }
        }
        return '';
    }
    extractEducation(lines) {
        const educationPattern = /(B\.?E\.?|BTech|M\.?Tech|MBA|MCA|BSc|MSc|PhD|Diploma|Computer Science|Information Technology)/i;
        for (const line of lines) {
            if (educationPattern.test(line)) {
                return line;
            }
        }
        return '';
    }
    extractExperience(text) {
        const matches = (0, regex_1.extractAllGroups)(text, regex_1.EXPERIENCE_REGEX_GLOBAL);
        if (!matches.length)
            return 0;
        const values = matches.map((match) => parseFloat(match[1] || '0')).filter((value) => !Number.isNaN(value));
        return values.length ? Math.max(...values) : 0;
    }
}
exports.default = AlgorithmResumeParser;
