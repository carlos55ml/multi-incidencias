/** Formato: 5 dígitos + 1 letra mayúscula (ej. 00001A). */
const SUBMISSION_ID_PATTERN = /^(\d{5})([A-Z])$/;

export function isValidSubmissionId(id: string): boolean {
  return SUBMISSION_ID_PATTERN.test(id);
}

export function generateNextSubmissionId(lastId: string | null): string {
  if (!lastId || !isValidSubmissionId(lastId)) {
    return "00001A";
  }

  const match = lastId.match(SUBMISSION_ID_PATTERN)!;
  let number = parseInt(match[1], 10);
  let letter = match[2];

  number += 1;
  if (number > 99999) {
    number = 1;
    letter = letter === "Z" ? "A" : String.fromCharCode(letter.charCodeAt(0) + 1);
  }

  return `${String(number).padStart(5, "0")}${letter}`;
}
