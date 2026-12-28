/**
 * js/main.js
 *
 * Page bootstrap: wires the assistant to every call-to-action on the page
 * and runs the scroll-reveal animation.
 */

import { ChatWidget } from "./chat-widget.js?v=studio";
import { ChatbotEngine } from "./chatbot-engine.js?v=studio";

function setupChat() {
  const elements = {
    launcher: document.getElementById("chatLauncher"),
    widget: document.getElementById("chatWidget"),
    closeBtn: document.getElementById("chatCloseBtn"),
    thread: document.getElementById("chatThread"),
    form: document.getElementById("chatForm"),
    input: document.getElementById("chatInput"),
  };

  const isComplete = Object.values(elements).every(Boolean);
  if (!isComplete) {
    console.warn("Chat widget markup is missing; assistant not initialised.");
    return;
  }

  const widget = new ChatWidget(new ChatbotEngine(), elements);

  for (const trigger of document.querySelectorAll("[data-chat-trigger]")) {
    trigger.addEventListener("click", () => {
      widget.open(trigger.getAttribute("data-chat-trigger") || undefined);
    });
  }

  // Deep link: /#chat or /?chat=1 opens the assistant directly.
  const wantsChat =
    window.location.hash === "#chat" ||
    new URLSearchParams(window.location.search).get("chat") === "1";
  if (wantsChat) {
    widget.open();
  }

  window.apexAssistant = widget;
}

function setupReveal() {
  const targets = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    for (const target of targets) target.classList.add("is-visible");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -60px 0px", threshold: 0.1 },
  );

  for (const target of targets) observer.observe(target);
}

function bootstrap() {
  setupChat();
  setupReveal();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
