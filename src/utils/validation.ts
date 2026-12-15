import { PlayerInfo, PlayerValidationErrors } from '../types/game';

export const ENGLISH_NAME_REGEX = /^[A-Za-z\s\-'.]+$/;
export const STUDENT_ID_REGEX = /^[0-9]{6,15}$/;

export function validatePlayerForm(values: PlayerInfo): {
  isValid: boolean;
  errors: PlayerValidationErrors;
  sanitized: PlayerInfo;
} {
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const studentId = values.studentId.trim();

  const errors: PlayerValidationErrors = {};

  if (!firstName) {
    errors.firstName = 'Please enter your first name.';
  } else if (!ENGLISH_NAME_REGEX.test(firstName)) {
    errors.firstName =
      "Use English letters only (A–Z, spaces, hyphens, apostrophes, or periods).";
  }

  if (!lastName) {
    errors.lastName = 'Please enter your last name.';
  } else if (!ENGLISH_NAME_REGEX.test(lastName)) {
    errors.lastName =
      "Use English letters only (A–Z, spaces, hyphens, apostrophes, or periods).";
  }

  if (!studentId) {
    errors.studentId = 'Please enter your Student ID.';
  } else if (!STUDENT_ID_REGEX.test(studentId)) {
    errors.studentId = 'Student ID must be 6 to 15 digits (numbers only).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { firstName, lastName, studentId },
  };
}

export function maskStudentId(studentId: string): string {
  if (studentId.length <= 4) {
    return studentId;
  }
  if (studentId.length <= 6) {
    return `${studentId.slice(0, 2)}${'X'.repeat(studentId.length - 4)}${studentId.slice(-2)}`;
  }
  const maskedMiddle = 'X'.repeat(Math.max(4, studentId.length - 6));
  return `${studentId.slice(0, 2)}${maskedMiddle}${studentId.slice(-4)}`;
}
