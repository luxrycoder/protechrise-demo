// Contact details used site-wide (not homepage-specific, so kept out of home.ts).

export const CONTACT = {
  whatsapp: {
    /**
     * E.164 digits only: no "+", no spaces, e.g. "2348012345678". Still "<pending>" until the business supplies
     * the real number; the floating button renders nothing until then (see src/lib/whatsapp.ts).
     */
    number: "<pending>",
    defaultMessage: "Hi! I'd like to know more about ProTech Rise Academy.",
  },
} as const;
