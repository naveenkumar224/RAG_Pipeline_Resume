"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXPERIENCE_REGEX_GLOBAL = exports.EXPERIENCE_REGEX = exports.PHONE_REGEX = exports.EMAIL_REGEX = void 0;
exports.extractFirstMatch = extractFirstMatch;
exports.extractFirstGroup = extractFirstGroup;
exports.extractAllGroups = extractAllGroups;
exports.EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
exports.PHONE_REGEX = /(\+91[\-\s]?)?[0]?(91)?[789]\d{9}/;
exports.EXPERIENCE_REGEX = /(\d+(\.\d+)?)\s*(years|yrs)/i;
exports.EXPERIENCE_REGEX_GLOBAL = new RegExp(exports.EXPERIENCE_REGEX.source, 'gi');
function extractFirstMatch(text, regex) {
    const match = text.match(regex);
    return match && match[0] ? match[0].trim() : '';
}
function extractFirstGroup(text, regex, groupIndex = 1) {
    const match = text.match(regex);
    return match && match[groupIndex] ? match[groupIndex].trim() : '';
}
function extractAllGroups(text, regex) {
    const globalRegex = regex.global ? regex : new RegExp(regex.source, regex.flags + 'g');
    return Array.from(text.matchAll(globalRegex));
}
