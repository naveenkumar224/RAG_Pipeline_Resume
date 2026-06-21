export const cleanText = (text: string): string => {
  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/[\t ]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();

  const lines = normalized.split('\n').map((line) => line.trim());
  const uniqueLines: string[] = [];

  for (const line of lines) {
    if (line && uniqueLines[uniqueLines.length - 1] !== line) {
      uniqueLines.push(line);
    }
  }

  return uniqueLines.join('\n');
};
