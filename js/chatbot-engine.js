/**
 * js/chatbot-engine.js
 *
 * Appointment state machine and FAQ router.
 */

import { CLINIC_KNOWLEDGE_BASE } from "./knowledge-base.js";

import { classify } from "./intent.js";

const BOT_STATES = Object.freeze({
  IDLE: "IDLE",
  COLLECTING_NAME: "COLLECTING_NAME",
  COLLECTING_CONTACT: "COLLECTING_CONTACT",
  COLLECTING_TIME: "COLLECTING_TIME",
});

export class ChatbotEngine {
  constructor() {
    this.state = BOT_STATES.IDLE;
    this.leadData = {
      name: "",
      contact: "",
    };
  }

  /**
   * Main entry point for every user message.
   * @param {string} rawInput - Exact string typed by the user
   * @returns {string} The bot's response text
   */
  processMessage(rawInput) {
    const cleanText = this.normalizeInput(rawInput);

    // Allow the user to cancel an active booking flow at any time
    if (
      this.state !== BOT_STATES.IDLE &&
      (cleanText === "cancel" || cleanText === "stop" || cleanText === "exit")
    ) {
      this.resetBookingState();
      return "No problem, I've cancelled the booking request. What else can I help you with?";
    }

    // 1. If currently inside the Lead Capture Funnel, route to the State Machine
    if (this.state !== BOT_STATES.IDLE) {
      return this.handleLeadCaptureFlow(rawInput.trim());
    }

    // Keep policy overrides separate from statistical classification.
    let { intent } = classify(cleanText);
    if (/\b(urgent|emergency|bleeding|pain|toothache|swelling|trauma)\b/.test(cleanText)) {
      intent = "emergency";
    } else if (/\b(cancel|reschedule|cancellation|refund|postpone)\b/.test(cleanText) ||
               /\b(move|change|switch)\b.*\b(appointment|booking|slot)\b/.test(cleanText)) {
      intent = "cancellation";
    } else if (/^(i need an |i want an |an )?appointment$/.test(cleanText)) {
      intent = "booking";
    }
    if (intent === "booking" && !/\b(no|don't|don t|not|never)\b/.test(cleanText)) {
      this.state = BOT_STATES.COLLECTING_NAME;
      return "Demo only. Use fictional details. Enter a sample name, or type cancel to stop.";
    }

    return CLINIC_KNOWLEDGE_BASE.topics.find(topic => topic.id === intent)?.answer
      ?? CLINIC_KNOWLEDGE_BASE.fallbackResponse;
  }

  /**
   * State Machine for multi-turn lead capture
   */
  handleLeadCaptureFlow(userInput) {
    switch (this.state) {
      case BOT_STATES.COLLECTING_NAME:
        if (userInput.length < 2) {
          return "Please enter a valid name for the demo.";
        }
        this.leadData.name = userInput;
        this.state = BOT_STATES.COLLECTING_CONTACT;
        return `Thanks, ${this.leadData.name}! Use the sample email below or enter a fictional phone number or email.`;

      case BOT_STATES.COLLECTING_CONTACT:
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userInput);
        const isPhone = /^\+?[\d ()-]+$/.test(userInput) && /^\d{7,15}$/.test(userInput.replace(/\D/g, ""));

        if (!isEmail && !isPhone) {
          return "Please provide a valid phone number or email address for this demo.";
        }

        this.leadData.contact = userInput;
        this.state = BOT_STATES.COLLECTING_TIME;
        return "Got it. Lastly, what day and time works best for your visit? (e.g., 'Tomorrow afternoon' or 'Monday at 10 AM')";

      case BOT_STATES.COLLECTING_TIME:
        if (!userInput) return "Please enter a preferred day and time.";
        this.resetBookingState();
        return "Demo complete. No appointment was booked or sent. Refresh to clear this chat.";

      default:
        this.resetBookingState();
        return CLINIC_KNOWLEDGE_BASE.fallbackResponse;
    }
  }

  /**
   * Helper: Lowercases, trims, and strips punctuation
   */
  normalizeInput(str) {
    return str
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Helper: Resets state back to IDLE after completion or cancellation
   */
  resetBookingState() {
    this.state = BOT_STATES.IDLE;
    this.leadData = { name: "", contact: "" };
  }
}
