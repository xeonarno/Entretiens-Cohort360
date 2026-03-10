import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

import { ApiError, isValidationErrorPayload } from "../api/client";

export function applyApiErrorsToForm<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  fieldMap: Record<string, FieldPath<TFieldValues>>,
) {
  if (!(error instanceof ApiError) || !isValidationErrorPayload(error.data)) {
    return false;
  }

  Object.entries(error.data).forEach(([backendField, messages]) => {
    const field = fieldMap[backendField];
    if (!field || messages.length === 0) {
      return;
    }

    setError(field, { type: "server", message: messages[0] });
  });

  return true;
}
