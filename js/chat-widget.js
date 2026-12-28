/**
 * js/chat-widget.js
 *
 * Presentation layer for the assistant: owns the DOM, focus and motion.
 * It knows nothing about how answers are produced — that is the engine's job.
 */

import { CLINIC_KNOWLEDGE_BASE } from "./knowledge-base.js";

const TYPING_DELAY_MS = 520;

/** Offered when the engine cannot answer, so the user always has a way out. */
const RECOVERY_CHIPS = [
  { label: "Opening hours", query: "What are your office hours?" },
  { label: "Pricing", query: "What are your service prices?" },
  { label: "Insurance", query: "Do you take insurance?" },
];

export class ChatWidget {
  /**
   * @param {import("./chatbot-engine.js").ChatbotEngine} engine
   * @param {{
   *   launcher: HTMLElement,
   *   widget: HTMLElement,
   *   closeBtn: HTMLElement,
   *   thread: HTMLElement,
   *   form: HTMLFormElement,
   *   input: HTMLInputElement,
   * }} elements
   */
  constructor(engine, elements) {
    this.engine = engine;
    this.el = elements;
    this.isOpen = false;
    this.isBusy = false;
    this.lastFocused = null;
    this.typingNode = null;
    this.typingTimer = 0;

    this.bindEvents();
  }

  bindEvents() {
    this.el.launcher.addEventListener("click", () => this.toggle());

    this.el.closeBtn.addEventListener("click", () => this.close());

    this.el.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.submitInput();
    });

    this.el.thread.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (chip && chip.dataset.query) {
        if (!this.isBusy && !chip.dataset.sample) this.engine.resetBookingState();
        this.send(chip.dataset.query);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isOpen) {
        this.close();
      }
    });

    document.addEventListener("pointerdown", (event) => {
      if (!this.isOpen) return;
      if (this.el.widget.contains(event.target)) return;
      if (this.el.launcher.contains(event.target)) return;
      this.close();
    });
  }

  /**
   * @param {string} [initialMessage] Sent automatically once the dialog opens.
   */
  open(initialMessage) {
    if (!this.isOpen) {
      this.isOpen = true;
      this.lastFocused = document.activeElement;

      this.el.widget.classList.add("is-open");
      this.el.launcher.classList.add("is-open");
      this.el.widget.inert = false;
      this.el.widget.setAttribute("aria-hidden", "false");
      this.el.launcher.setAttribute("aria-expanded", "true");
    }

    this.el.input.focus({ preventScroll: true });

    if (initialMessage && !this.isBusy) {
      this.engine.resetBookingState();
      this.send(initialMessage);
    }
  }

  close() {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.el.widget.classList.remove("is-open");
    this.el.launcher.classList.remove("is-open");
    this.el.widget.inert = true;
    this.el.widget.setAttribute("aria-hidden", "true");
    this.el.launcher.setAttribute("aria-expanded", "false");

    if (this.lastFocused instanceof HTMLElement) {
      this.lastFocused.focus({ preventScroll: true });
    }
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  submitInput() {
    const message = this.el.input.value.trim();
    if (!message || this.isBusy) return;

    this.el.input.value = "";
    this.send(message);
  }

  /** @param {string} text */
  send(text) {
    if (this.isBusy) return;

    this.el.thread.querySelectorAll("[data-sample]").forEach(chip => chip.remove());
    this.isBusy = true;
    this.appendMessage(text, "user");
    this.showTyping();

    window.clearTimeout(this.typingTimer);
    this.typingTimer = window.setTimeout(() => {
      this.hideTyping();

      const reply = this.engine.processMessage(text);
      this.appendMessage(reply, "bot");
      const progress = document.querySelector(".booking");
      const step = ["COLLECTING_NAME", "COLLECTING_CONTACT", "COLLECTING_TIME"].indexOf(this.engine.state);
      const done = reply.startsWith("Demo complete.");
      progress.hidden = step < 0 && !done;
      if (!progress.hidden) {
        document.querySelector("#step").textContent = done ? "Practice complete · No appointment booked" :
          "Step " + (step + 1) + " of 3 · " + ["Sample name", "Sample contact", "Preferred time"][step];
        progress.querySelectorAll("i").forEach((bar, i) => bar.classList.toggle("filled", done || i <= step));
        this.scrollToLatest();
      }
      const examples = {
        COLLECTING_NAME: "Sam Example",
        COLLECTING_CONTACT: "sam@example.com",
        COLLECTING_TIME: "Monday at 10 am"
      };
      const sample = examples[this.engine.state];
      if (sample) this.appendChips([{label: "Use " + sample, query: sample, sample: true}, {label: "Cancel", query: "cancel", sample: true}]);

      if (reply === CLINIC_KNOWLEDGE_BASE.fallbackResponse) {
        this.appendChips(RECOVERY_CHIPS);
      }

      this.isBusy = false;
    }, TYPING_DELAY_MS);
  }

  /**
   * @param {string} text
   * @param {"user" | "bot"} sender
   */
  appendMessage(text, sender) {
    const node = document.createElement("div");
    const hasLineBreaks = text.includes("\n");
    node.className = `chat-msg ${sender}${hasLineBreaks ? " is-multiline" : ""}`;
    node.textContent = text;

    this.el.thread.appendChild(node);
    this.scrollToLatest();
  }

  /** @param {{ label: string, query: string, sample?: boolean }[]} chips */
  appendChips(chips) {
    const row = document.createElement("div");
    row.className = "chat-chips";

    for (const { label, query, sample } of chips) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.textContent = label;
      button.dataset.query = query;
      if (sample) button.dataset.sample = "yes";
      row.appendChild(button);
    }

    this.el.thread.appendChild(row);
    this.scrollToLatest();
  }

  showTyping() {
    if (this.typingNode) return;

    const node = document.createElement("div");
    node.className = "chat-msg bot typing";
    node.setAttribute("aria-label", "Assistant is typing");

    for (let index = 0; index < 3; index += 1) {
      const dot = document.createElement("span");
      dot.className = "typing-dot";
      node.appendChild(dot);
    }

    this.typingNode = node;
    this.el.thread.appendChild(node);
    this.scrollToLatest();
  }

  hideTyping() {
    if (!this.typingNode) return;

    this.typingNode.remove();
    this.typingNode = null;
  }

  scrollToLatest() {
    this.el.thread.scrollTop = this.el.thread.scrollHeight;
  }
}
