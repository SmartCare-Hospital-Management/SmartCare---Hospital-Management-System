// ---------------------------------------------------------------------
// Frontend form validation. Gives instant feedback before sending data.
// (The backend and the database check everything again.)
// ---------------------------------------------------------------------
import { today } from './format';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+\-\s]{7,20}$/;

const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

export function isFieldVisible(field, form, mode) {
  if (field.showOn && field.showOn !== mode) return false;
  if (field.showIf && !field.showIf(form, mode)) return false;
  return true;
}

export function isFieldRequired(field, form) {
  return Boolean(field.required || (field.requiredIf && field.requiredIf(form)));
}

/** Returns { fieldName: 'error message' } (empty object = valid) */
export function validateForm(fields, form, mode = 'create') {
  const errors = {};
  for (const field of fields) {
    if (!isFieldVisible(field, form, mode)) continue;
    const value = form[field.name];
    const label = field.label;

    if (isEmpty(value)) {
      if (isFieldRequired(field, form)) errors[field.name] = `${label} is required`;
      continue;
    }
    const text = String(value).trim();

    if (field.type === 'email' && !EMAIL.test(text)) errors[field.name] = 'Enter a valid email address';
    if (field.type === 'tel' && !PHONE.test(text)) errors[field.name] = 'Enter a valid phone number (digits, + and - only)';
    if (field.type === 'number') {
      const n = Number(value);
      if (Number.isNaN(n)) errors[field.name] = `${label} must be a number`;
      else if (field.integer && !Number.isInteger(n)) errors[field.name] = `${label} must be a whole number`;
      else if (field.min !== undefined && n < field.min) errors[field.name] = `${label} must be at least ${field.min}`;
      else if (field.max !== undefined && n > field.max) errors[field.name] = `${label} must be at most ${field.max}`;
    }
    if (field.type === 'date') {
      if (field.notFuture && text > today()) errors[field.name] = `${label} cannot be in the future`;
      if (field.notPast && text < today()) errors[field.name] = `${label} cannot be in the past`;
    }
    if (field.type === 'time' && (field.min || field.max)) {
      const t = text.slice(0, 5);
      if ((field.min && t < field.min) || (field.max && t > field.max)) {
        errors[field.name] = `${label} must be between ${field.min} and ${field.max}`;
      }
    }
    if (field.maxLength && text.length > field.maxLength) {
      errors[field.name] = `${label} must be at most ${field.maxLength} characters`;
    }
    if (field.minLength && text.length < field.minLength) {
      errors[field.name] = `${label} must be at least ${field.minLength} characters`;
    }
    if (!errors[field.name] && field.validate) {
      const msg = field.validate(value, form, mode);
      if (msg) errors[field.name] = msg;
    }
  }
  return errors;
}
