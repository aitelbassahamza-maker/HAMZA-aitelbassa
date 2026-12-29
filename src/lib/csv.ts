/** Excel and Sheets run cells that start with these characters: a quote in front keeps them as text. */
const cell = (value: unknown) => {
  let text = value === null || value === undefined ? '' : String(value);
  if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};
/** Semicolons and a byte-order mark: the file opens correctly in a French Excel, Arabic included. */
export const toCsv = (rows: unknown[][]) => `\ufeff${rows.map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`;
