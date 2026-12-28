/**
 * js/main.js
 *
 * Page bootstrap: wires the assistant to every call-to-action on the page
 * and runs the scroll-reveal animation.
 */

import { ChatWidget } from "./chat-widget.js?v=horizon";
import { ChatbotEngine } from "./chatbot-engine.js?v=horizon";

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
  setupVisit();
  setupTreatments();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}

function setupVisit() {
  const days = document.querySelector(".days");
  const slot = document.querySelector(".slot");
  const names = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const today = new Intl.DateTimeFormat("en-US",{weekday:"long",timeZone:"Asia/Riyadh"}).format(new Date());
  names.forEach((day, i) => {
    const button = document.createElement("button");
    button.textContent = day.slice(0,3);
    button.setAttribute("aria-label", day);
    button.onclick = () => {
      for (const b of days.children) b.setAttribute("aria-pressed",String(b === button));
      const time = i === 5 ? "Closed" : i === 6 ? "10 am – 4 pm" : "9 am – 8 pm";
      const label = document.createElement("span");
      label.textContent = day + (day === today ? " · Today" : "");
      const value = document.createElement("b");
      value.textContent = time;
      slot.replaceChildren(label,value);
    };
    days.append(button);
  });
  days.children[names.indexOf(today)].click();
}

function setupTreatments() {
  const piece = document.querySelector(".piece");
  const details = [...document.querySelectorAll("#care details")];
  let showing = 0;
  function show(i) {
    if (i === showing) return;
    showing = i;
    const next = document.createElement("div");
    next.className = "product changing";
    next.style.backgroundPosition = (i % 2 ? "100%" : "0%") + (i >= 2 ? " 100%" : " 0%");
    piece.querySelector(".product").replaceWith(next);
    piece.querySelector(".edition").textContent = "0" + (i+1) + " / 04";
  }
  details.forEach((row,i) => {
    row.addEventListener("toggle", () => {
      if (row.open) {
        details.forEach(item => { if (item !== row) item.open = false; });
        show(i);
      }
    });
  });
  const picture = document.querySelector(".arch img");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function align() {
    const y = Math.max(0,Math.min(1,scrollY / Math.max(innerHeight,picture.height)));
    picture.style.transform = motion.matches ? "none" : "scale(" + (1+y*.13) + ")";
  }
  align();
  motion.addEventListener("change",align);
  window.addEventListener("scroll",align,{passive:true});
}
