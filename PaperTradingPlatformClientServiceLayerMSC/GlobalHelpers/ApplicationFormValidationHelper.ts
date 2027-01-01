import { useCallback, useMemo, useState } from "react";

/**
 * Single validation rule for a typed form field.
 * Returns an error message string when invalid, or `null` when valid.
 */
export interface FormValidationRule<
  TValues extends object,
  K extends keyof TValues,
> {
  validate: (value: TValues[K], allValues: TValues) => string | null;
}

/**
 * Schema mapping form field keys to ordered lists of validation rules.
 */
export type FormValidationSchema<TValues extends object> = {
  [K in keyof TValues]?: readonly FormValidationRule<TValues, K>[];
};

/**
 * Reusable rule factories for {@link useFormValidation}.
 */
export const FormValidationRules = {
  required<TValues extends object, K extends keyof TValues>(
    message: string
  ): FormValidationRule<TValues, K> {
    return {
      validate: (value) => {
        if (value === null || value === undefined) {
          return message;
        }
        if (typeof value === "string" && value.trim().length === 0) {
          return message;
        }
        return null;
      },
    };
  },

  positiveNumber<TValues extends object, K extends keyof TValues>(
    message: string
  ): FormValidationRule<TValues, K> {
    return {
      validate: (value) => {
        const parsed =
          typeof value === "number" ? value : Number(String(value).trim());
        if (!Number.isFinite(parsed) || parsed <= 0) {
          return message;
        }
        return null;
      },
    };
  },

  notEqualNumber<TValues extends object, K extends keyof TValues>(
    target: number,
    message: string
  ): FormValidationRule<TValues, K> {
    return {
      validate: (value) => {
        const parsed =
          typeof value === "number" ? value : Number(String(value).trim());
        if (Number.isFinite(parsed) && Math.abs(parsed - target) < 0.001) {
          return message;
        }
        return null;
      },
    };
  },

  custom<TValues extends object, K extends keyof TValues>(
    predicate: (value: TValues[K], allValues: TValues) => boolean,
    message: string
  ): FormValidationRule<TValues, K> {
    return {
      validate: (value, allValues) =>
        predicate(value, allValues) ? null : message,
    };
  },
} as const;

/**
 * Global type-safe form validation hook returning per-field errors, the first
 * actionable error message, a trigger counter for repeated invalid submits,
 * and helpers to validate or clear errors.
 */
export function useFormValidation<TValues extends object>(
  schema: FormValidationSchema<TValues>
): {
  errors: Partial<Record<keyof TValues, string>>;
  firstError: string | null;
  hasError: boolean;
  validationTriggerCount: number;
  validateForm: (values: TValues) => boolean;
  clearFieldError: (field: keyof TValues) => void;
  clearAllErrors: () => void;
} {
  const [errors, setErrors] = useState<Partial<Record<keyof TValues, string>>>(
    {}
  );
  const [validationTriggerCount, setValidationTriggerCount] = useState(0);

  const validateForm = useCallback(
    (values: TValues): boolean => {
      const nextErrors: Partial<Record<keyof TValues, string>> = {};
      let isValid = true;

      for (const key of Object.keys(schema) as (keyof TValues)[]) {
        const rules = schema[key];
        if (!rules) {
          continue;
        }
        for (const rule of rules) {
          const error = rule.validate(values[key], values);
          if (error) {
            nextErrors[key] = error;
            isValid = false;
            break;
          }
        }
      }

      setErrors(nextErrors);
      if (!isValid) {
        setValidationTriggerCount((count) => count + 1);
      }
      return isValid;
    },
    [schema]
  );

  const clearFieldError = useCallback((field: keyof TValues): void => {
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const clearAllErrors = useCallback((): void => {
    setErrors({});
  }, []);

  const firstError = useMemo(() => {
    for (const key of Object.keys(errors) as (keyof TValues)[]) {
      const msg = errors[key];
      if (msg) {
        return msg;
      }
    }
    return null;
  }, [errors]);

  return {
    errors,
    firstError,
    hasError: firstError !== null,
    validationTriggerCount,
    validateForm,
    clearFieldError,
    clearAllErrors,
  };
}
