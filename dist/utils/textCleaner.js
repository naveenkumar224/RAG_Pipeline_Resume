"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanText = void 0;
const cleanText = (text) => {
    const normalized = text
        .replace(/\r\n/g, '\n')
        .replace(/[\t ]+/g, ' ')
        .replace(/\n{2,}/g, '\n')
        .trim();
    const lines = normalized.split('\n').map((line) => line.trim());
    const uniqueLines = [];
    for (const line of lines) {
        if (line && uniqueLines[uniqueLines.length - 1] !== line) {
            uniqueLines.push(line);
        }
    }
    return uniqueLines.join('\n');
};
exports.cleanText = cleanText;
