import fs from 'fs/promises';
import path from 'path';

const allowedExtensions = new Set(['.pdf', '.docx']);

export async function listResumeFiles(folder: string): Promise<string[]> {
  const entries = await fs.readdir(folder, { withFileTypes: true });
  return entries
    .filter(
      (entry) => entry.isFile() && allowedExtensions.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => path.join(folder, entry.name));
}
