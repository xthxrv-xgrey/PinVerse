export const BOARD_LIMITS = {
  nameMax: 50,
  descriptionMax: 300,
} as const;

export interface BoardFieldErrors {
  name?: string;
  description?: string;
}

export function validateBoardFields(values: {
  name: string;
  description: string;
}): BoardFieldErrors {
  const errors: BoardFieldErrors = {};

  const name = values.name.trim();
  if (name.length === 0) {
    errors.name = "Name cannot be empty";
  } else if (name.length > BOARD_LIMITS.nameMax) {
    errors.name = `Name must be at most ${BOARD_LIMITS.nameMax} characters`;
  }

  const description = values.description.trim();
  if (description.length > BOARD_LIMITS.descriptionMax) {
    errors.description = `Description must be at most ${BOARD_LIMITS.descriptionMax} characters`;
  }

  return errors;
}
