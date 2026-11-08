"use client";

import { REFUND_POLICY_UPDATED, REFUND_POLICY_VERSION } from "@/content/policy-versions";
import Link from "next/link";
import { SelectField, TextField, fieldAria } from "@/features/application/field-controls";
import type { StepProps } from "@/features/application/steps/step-types";
import { REFERRAL_SOURCE_OPTIONS } from "@/lib/api/schemas/applications";
import { fillFeeToken } from "@/lib/fee";
import styles from "@/features/application/application.module.css";

type Props = StepProps & {
  /** The live onboarding fee like "₦19,500", or null when unavailable. */
  readonly fee: string | null;
};

/**
 * The answer is stored in the API's `canSelfFund` field, whose name is the opposite of the question: the question
 * is "Do you need scholarship support?", so `Yes` means they need it (staff see it labelled "Needs scholarship
 * support"). Do not "fix" the values.
 */
const SUPPORT_OPTIONS = [
  { value: "Yes", label: "Yes, I need scholarship support" },
  { value: "No", label: "No, I can fund this myself" },
] as const;

/** Step 3: scholarship context and consent. */
export function StepScholarship({ values, errors, onChange, onToggle, onBlur, fee }: Props) {
  return (
    <>
      <div className={styles.grid}>
        <SelectField
          id="canSelfFund"
          label="Do you need scholarship support?"
          value={values.canSelfFund}
          placeholder="Select an answer"
          options={SUPPORT_OPTIONS}
          hint={fillFeeToken("A {{ONBOARDING_FEE}} onboarding/certification fee is required.", fee)}
          error={errors.canSelfFund}
          full
          onChange={(v) => onChange("canSelfFund", v)}
          onBlur={() => onBlur("canSelfFund")}
        />
        <SelectField id="referralSource" label="How did you hear about ProTech Rise Academy?" value={values.referralSource} placeholder="Select an option" options={REFERRAL_SOURCE_OPTIONS} error={errors.referralSource} full onChange={(v) => onChange("referralSource", v)} onBlur={() => onBlur("referralSource")} />
        {values.referralSource === "Other" ? (
          <TextField id="referralSourceOther" label="Tell us how you heard about us" value={values.referralSourceOther} maxLength={100} full error={errors.referralSourceOther} onChange={(v) => onChange("referralSourceOther", v)} onBlur={() => onBlur("referralSourceOther")} />
        ) : null}
      </div>

      <div className={styles.consent}>
        <input id="consent" type="checkbox" checked={values.consent} onChange={(event) => onToggle("consent", event.target.checked)} {...fieldAria("consent", errors.consent, false)} />
        <div>
          <label htmlFor="consent">
            I confirm the information provided is accurate and I agree that ProTech Rise Academy may contact me about this application and related program updates.
          </label>
          {errors.consent ? (
            <p id="consent-error" className={styles.error}>
              {errors.consent}
            </p>
          ) : null}
        </div>
      </div>

      <div className={styles.consent}>
        <input id="refundPolicy" type="checkbox" checked={values.refundPolicy} onChange={(event) => onToggle("refundPolicy", event.target.checked)} {...fieldAria("refundPolicy", errors.refundPolicy, false)} />
        <div>
          <label htmlFor="refundPolicy">
            I understand and accept the{" "}
            <Link href="/refund-policy" target="_blank" rel="noopener">
              policies
            </Link>
            .
          </label>
          <p className={styles.policyVersion}>
            Refund policy version {REFUND_POLICY_VERSION}, last updated {REFUND_POLICY_UPDATED}.
          </p>
          {errors.refundPolicy ? (
            <p id="refundPolicy-error" className={styles.error}>
              {errors.refundPolicy}
            </p>
          ) : null}
        </div>
      </div>
    </>
  );
}
