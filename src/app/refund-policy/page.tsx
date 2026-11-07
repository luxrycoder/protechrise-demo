import type { Metadata } from "next";
import { PolicyBlocks } from "@/components/policy-blocks";
import { REFUND_BLOCKS } from "@/content/refund-policy";
import styles from "@/components/prose.module.css";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "The onboarding/certification fee is non-refundable once paid. What it covers and the one exception.",
};

export default function RefundPolicyPage() {
  return (
    <section className={styles.page}>
      <div className={`container ${styles.narrow} ${styles.prose}`}>
        <PolicyBlocks blocks={REFUND_BLOCKS} />
      </div>
    </section>
  );
}
