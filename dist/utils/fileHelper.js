"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listResumeFiles = listResumeFiles;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const allowedExtensions = new Set(['.pdf', '.docx']);
async function listResumeFiles(folder) {
    const entries = await promises_1.default.readdir(folder, { withFileTypes: true });
    return entries
        .filter((entry) => entry.isFile() && allowedExtensions.has(path_1.default.extname(entry.name).toLowerCase()))
        .map((entry) => path_1.default.join(folder, entry.name));
}
