/**
 * js/chatbot-engine.js
 *
 * Stateful Conversational Engine & RAG Retriever.
 */

import { CLINIC_KNOWLEDGE_BASE } from "./knowledge-base.js";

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
      preferredTime: "",
    };
    // "visit" is deliberately excluded: "visiting hours" is an hours
    // question, and would otherwise hijack the booking funnel.
    this.bookingTriggers = [
      "book",
      "appointment",
      "schedule",
      "reserve",
      "slot",
      "consultation",
    ];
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

    // 2. Check if the user wants to start booking an appointment
    if (this.isBookingIntent(cleanText)) {
      this.state = BOT_STATES.COLLECTING_NAME;
      return "I'd be happy to help you schedule a visit! First, may I have your full name?";
    }

    // 3. Otherwise, perform Knowledge Base Retrieval (RAG)
    return this.retrieveFromKnowledgeBase(cleanText);
  }

  /**
   * State Machine for multi-turn lead capture
   */
  handleLeadCaptureFlow(userInput) {
    switch (this.state) {
      case BOT_STATES.COLLECTING_NAME:
        if (userInput.length < 2) {
          return "Please enter a valid name so our front desk knows who to expect.";
        }
        this.leadData.name = userInput;
        this.state = BOT_STATES.COLLECTING_CONTACT;
        return `Thanks, ${this.leadData.name}! What is the best phone number or email address to reach you?`;

      case BOT_STATES.COLLECTING_CONTACT:
        const isEmail = userInput.includes("@");
        const isPhone = (userInput.match(/\d/g) || []).length >= 7;

        if (!isEmail && !isPhone) {
          return "Please provide a valid phone number or email address so we can confirm your appointment.";
        }

        this.leadData.contact = userInput;
        this.state = BOT_STATES.COLLECTING_TIME;
        return "Got it. Lastly, what day and time works best for your visit? (e.g., 'Tomorrow afternoon' or 'Monday at 10 AM')";

      case BOT_STATES.COLLECTING_TIME:
        this.leadData.preferredTime = userInput;
        const summary = `Perfect, ${this.leadData.name}! I've logged your request:\n• Contact: ${this.leadData.contact}\n• Preferred Time: ${this.leadData.preferredTime}\n\nOur reception team will reach out shortly to lock in your slot.`;

        // Log captured lead to console (In production, a fetch() webhook sends this to Google Sheets/CRM)
        console.log("✅ New Lead Captured:", {
          ...this.leadData,
          timestamp: new Date().toISOString(),
        });

        this.resetBookingState();
        return summary;

      default:
        this.resetBookingState();
        return CLINIC_KNOWLEDGE_BASE.fallbackResponse;
    }
  }

  /**
   * Scores each topic in the Knowledge Base against the user's message
   */
  retrieveFromKnowledgeBase(cleanText) {
    let bestTopic = null;
    let highestScore = 0;

    for (const topic of CLINIC_KNOWLEDGE_BASE.topics) {
      let currentScore = 0;

      for (const keyword of topic.keywords) {
        if (cleanText.includes(keyword)) {
          currentScore += 1;
        }
      }

      if (currentScore > highestScore) {
        highestScore = currentScore;
        bestTopic = topic;
      }
    }

    // Return the matched answer, or the strict guardrail fallback if score is 0
    if (bestTopic && highestScore > 0) {
      return bestTopic.answer;
    }

    return CLINIC_KNOWLEDGE_BASE.fallbackResponse;
  }

  /**
   * Helper: Checks if user message contains booking keywords
   */
  isBookingIntent(cleanText) {
    return this.bookingTriggers.some((trigger) => cleanText.includes(trigger));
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
    this.leadData = { name: "", contact: "", preferredTime: "" };
  }
}
