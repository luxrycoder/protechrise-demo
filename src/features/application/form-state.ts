import {
  STEPS,
  STEP_FIELDS,
  TOTAL_STEPS,
  emptyValues,
  type CheckboxFieldId,
  type FieldId,
  type FormValues,
  type StepNumber,
  type TextFieldId,
} from "@/features/application/fields";
import { dialCodeFor } from "@/features/application/geo";
import { validateField, validateStep } from "@/features/application/validation";

type Errors = Partial<Record<FieldId, string>>;

export type FormState = {
  readonly values: FormValues;
  readonly errors: Errors;
  readonly step: StepNumber;
  /** The furthest step reached, so the progress dots can go back and forward over visited steps only. */
  readonly maxStep: StepNumber;
  /** The first error of a failed Next/Submit, for the error summary at the top of the step. */
  readonly summary: string;
  /** The field the summary is about; the summary disappears once that field is fixed. */
  readonly summaryField: FieldId | null;
  /** The field to move keyboard focus to after a failed Next/Submit. */
  readonly focusField: FieldId | null;
};

export type FormAction =
  | { readonly type: "change"; readonly field: TextFieldId; readonly value: string }
  | { readonly type: "toggle"; readonly field: CheckboxFieldId; readonly checked: boolean }
  | { readonly type: "blur"; readonly field: FieldId }
  | { readonly type: "next" }
  | { readonly type: "back" }
  | { readonly type: "goto"; readonly step: StepNumber }
  | { readonly type: "submitAttempt" };

export function initialState(values: FormValues = emptyValues()): FormState {
  return { values, errors: {}, step: 1, maxStep: 1, summary: "", summaryField: null, focusField: null };
}

const omit = (errors: Errors, fields: readonly FieldId[]): Errors =>
  Object.fromEntries(Object.entries(errors).filter(([key]) => !fields.includes(key as FieldId))) as Errors;

/** The earliest step that has a validation error, or null when the whole form is valid. */
export function firstInvalidStep(values: FormValues): StepNumber | null {
  return STEPS.find((step) => Object.keys(validateStep(step, values).errors).length > 0) ?? null;
}

const NO_SUMMARY = { summary: "", summaryField: null } as const;

/** Drop the summary when the field it refers to has been fixed (or reset). */
const dropSummaryIfFixed = (state: FormState, fixed: readonly FieldId[]) =>
  state.summaryField !== null && fixed.includes(state.summaryField) ? NO_SUMMARY : {};

/** Apply a text edit, including the fields that depend on it (a new country resets the city and sets the dial code). */
function applyChange(state: FormState, field: TextFieldId, value: string): FormState {
  let values: FormValues = { ...state.values, [field]: value };
  let cleared: readonly FieldId[];
  switch (field) {
    case "country":
      values = { ...values, city: "", cityOther: "", phoneCode: dialCodeFor(value) ?? values.phoneCode };
      cleared = ["country", "city", "cityOther", "phone"];
      break;
    case "city":
      if (value !== "Other") values = { ...values, cityOther: "" };
      cleared = ["city", "cityOther"];
      break;
    case "referralSource":
      if (value !== "Other") values = { ...values, referralSourceOther: "" };
      cleared = ["referralSource", "referralSourceOther"];
      break;
    case "phoneCode":
      cleared = ["phone"];
      break;
    case "website":
      cleared = [];
      break;
    default:
      cleared = [field];
  }
  return { ...state, values, errors: omit(state.errors, cleared), focusField: null, ...dropSummaryIfFixed(state, cleared) };
}

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "change":
      return applyChange(state, action.field, action.value);

    case "toggle":
      return {
        ...state,
        values: { ...state.values, [action.field]: action.checked },
        errors: omit(state.errors, [action.field]),
        focusField: null,
        ...dropSummaryIfFixed(state, [action.field]),
      };

    case "blur": {
      const message = validateField(action.field, state.values);
      const errors = message ? { ...state.errors, [action.field]: message } : omit(state.errors, [action.field]);
      return { ...state, errors, focusField: null, ...(message ? {} : dropSummaryIfFixed(state, [action.field])) };
    }

    case "next": {
      if (state.step >= TOTAL_STEPS) return state;
      const result = validateStep(state.step, state.values);
      if (result.firstField) {
        return {
          ...state,
          errors: { ...state.errors, ...result.errors },
          summary: result.firstError,
          summaryField: result.firstField,
          focusField: result.firstField,
        };
      }
      const step = (state.step + 1) as StepNumber;
      return {
        ...state,
        step,
        maxStep: Math.max(state.maxStep, step) as StepNumber,
        errors: omit(state.errors, STEP_FIELDS[state.step]),
        ...NO_SUMMARY,
        focusField: null,
      };
    }

    case "back":
      if (state.step <= 1) return state;
      return { ...state, step: (state.step - 1) as StepNumber, ...NO_SUMMARY, focusField: null };

    case "goto":
      if (action.step > state.maxStep) return state;
      return { ...state, step: action.step, ...NO_SUMMARY, focusField: null };

    case "submitAttempt": {
      const step = firstInvalidStep(state.values);
      if (step === null) return state;
      const result = validateStep(step, state.values);
      return {
        ...state,
        step,
        errors: { ...omit(state.errors, STEP_FIELDS[step]), ...result.errors },
        summary: result.firstError,
        summaryField: result.firstField,
        focusField: result.firstField,
      };
    }
  }
}
