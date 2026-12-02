import type { AssessmentInputValues, DatasetSchemaField } from '@/types/assessment';

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email address is required.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email.trim())) return 'Enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return null;
}

export function validateAssessmentForm(
  fields: DatasetSchemaField[],
  values: AssessmentInputValues,
  patientRef: string
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!patientRef.trim()) {
    errors.patientRef = 'Case / Patient Reference ID is required.';
  } else if (patientRef.trim().length < 3) {
    errors.patientRef = 'Reference ID must be at least 3 characters.';
  }

  for (const field of fields) {
    const raw = (values[field.key] ?? '').trim();

    if (field.required && !raw) {
      errors[field.key] = `${field.label} is required.`;
      continue;
    }

    if (!raw) continue;

    if (field.type === 'number') {
      const numeric = Number(raw);
      if (Number.isNaN(numeric)) {
        errors[field.key] = `${field.label} must be a valid number.`;
        continue;
      }
      if (field.min !== undefined && numeric < field.min) {
        errors[field.key] = `Must be at least ${field.min}${field.unit ? ` ${field.unit}` : ''}.`;
        continue;
      }
      if (field.max !== undefined && numeric > field.max) {
        errors[field.key] = `Must be at most ${field.max}${field.unit ? ` ${field.unit}` : ''}.`;
      }
    }
  }

  const sbp = Number(values.systolicBp);
  const dbp = Number(values.diastolicBp);
  if (
    values.systolicBp &&
    values.diastolicBp &&
    !Number.isNaN(sbp) &&
    !Number.isNaN(dbp) &&
    dbp >= sbp
  ) {
    errors.diastolicBp = 'Diastolic BP must be lower than Systolic BP.';
  }

  return errors;
}
