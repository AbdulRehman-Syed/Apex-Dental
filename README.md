# Apex Dental Care — AI Virtual Assistant & Lead Capture Demo

A production-ready, zero-hallucination conversational agent and lead-generation widget built for healthcare and local service businesses.

## Core Architecture & Features

- **Deterministic RAG (Retrieval-Augmented Generation) Guardrails:** Separates the verified clinic knowledge base (`js/knowledge-base.js`) from the conversational engine. Answers strictly from documented clinic pricing, hours, and policies—eliminating false claims.
- **Finite State Machine (FSM) Lead Funnel:** Tracks multi-turn conversation states (`IDLE` -> `COLLECTING_NAME` -> `COLLECTING_CONTACT` -> `COLLECTING_TIME`) with built-in input validation for email and phone formats.
- **Relevance-Scored Intent Matching:** Normalizes user inputs and scores multi-keyword queries to deliver the most accurate response.
- **Zero External Dependencies:** Lightweight, modular ES6 JavaScript and CSS architecture that embeds into any CMS (WordPress, Shopify, Webflow, or custom HTML) without affecting page load speed.

## Project Structure

```text
apex-ai-chatbot/
├── index.html              # Responsive dental clinic landing page & widget host
├── css/
│   ├── style.css           # Landing page layout and responsive styles
│   └── chatbot.css         # Floating launcher, widget modal, and typing animations
└── js/
    ├── knowledge-base.js   # Immutable clinic source-of-truth data (Object.freeze)
    ├── chatbot-engine.js   # FSM state management, validation, and retrieval scoring
    └── main.js             # DOM controller and event delegation
```
