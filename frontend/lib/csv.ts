export function sanitizeCsvCell(value: unknown): string {
  let text = String(value ?? "");

  // Neutraliza fórmulas
  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  // Determina se precisa encapsular antes de alterar as aspas
  const needsQuotes =
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r");

  // RFC 4180
  text = text.replace(/"/g, '""');

  if (needsQuotes) {
    text = `"${text}"`;
  }

  return text;
}