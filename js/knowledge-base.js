/**
 * js/knowledge-base.js
 */

export const CLINIC_KNOWLEDGE_BASE = Object.freeze({
  clinicName: "Apex Dental Care",
  contactPhone: "+966 11 000 1234",
  address: "104 King Fahd Road, Suite 300, Riyadh",

  // Knowledge topics indexed for retrieval
  topics: [
    {
      id: "hours",
      keywords: [
        "hour",
        "hours",
        "open",
        "close",
        "time",
        "friday",
        "saturday",
        "weekend",
      ],
      answer:
        "We are open Sunday to Thursday from 9:00 AM to 8:00 PM, and Saturday from 10:00 AM to 4:00 PM. We are closed on Fridays.",
    },
    {
      id: "emergency",
      keywords: [
        "emergency",
        "urgent",
        "pain",
        "broken",
        "trauma",
        "bleed",
        "bleeding",
        "ache",
      ],
      answer:
        "For severe pain or dental emergencies, our 24/7 emergency hotline is +966 11 000 1234. Same-day emergency walk-ins are prioritized during clinic hours.",
    },
    {
      id: "pricing",
      keywords: [
        "price",
        "prices",
        "cost",
        "fee",
        "fees",
        "how much",
        "expensive",
        "cleaning",
        "whitening",
        "implant",
        "aligner",
      ],
      answer:
        "Here is our standard pricing:\n- Checkup & Cleaning: $80 (includes full digital X-rays)\n- In-Office Teeth Whitening: $250\n- Dental Implants: From $1,200 per tooth\n- Invisible Aligners: $2,000 - $3,500 (consultation required).",
    },
    {
      id: "location",
      keywords: [
        "location",
        "where",
        "address",
        "map",
        "directions",
        "place",
        "situated",
      ],
      answer:
        "Apex Dental Care is located at 104 King Fahd Road, Suite 300, Riyadh. Dedicated patient parking is available on-site.",
    },
    {
      id: "insurance",
      keywords: [
        "insurance",
        "coverage",
        "cover",
        "policy",
        "bill",
        "billing",
        "network",
        "claim",
      ],
      answer:
        "We offer direct billing with major private and corporate health insurance providers. For specific network verification, our reception desk can verify your policy details.",
    },
    {
      id: "cancellation",
      keywords: [
        "cancel",
        "cancellation",
        "reschedule",
        "policy",
        "refund",
        "late",
      ],
      answer:
        "Appointments can be rescheduled or cancelled free of charge up to 24 hours prior to your scheduled time.",
    },
  ],

  // Deterministic fallback when user intent is outside verified docs
  fallbackResponse:
    "I don't have verified details on that in my clinic records. Would you like me to connect you with our front desk staff, or help you schedule a consultation?",
});
