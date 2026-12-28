# Apex Dental | Appointment assistant

A browser-based demo for a dental front desk. Visitors can check prices and opening hours, ask about insurance, or walk through a mock appointment request.

**Try it locally** with Node.js 24 and Python 3. From the repository root run `python3 -m http.server 8000` and open http://localhost:8000. Run `node --test tests/router.test.mjs` for the regression suite.

## How it works

- [Router](js/chatbot-engine.js) scores whole words and phrases against [six clinic topics](js/knowledge-base.js). A cancellation takes precedence over a booking keyword. Unknown questions use a fixed fallback.
- A state machine steps through name, contact and preferred time. Invalid contact details keep the user on the same step. Typing `cancel` clears the draft.
- [Chat widget](js/chat-widget.js) handles rendering and keyboard interaction independently of the router.

## Try these scenarios

| Input | Expected result |
| --- | --- |
| What are your visiting hours? | Weekly schedule |
| Cancel my appointment | Cancellation policy |
| Book → Sam Example → sam@example.com → Monday morning | Demo confirmation and state reset |

## Scope

Use fictional information only. Chat messages stay visible until refresh. The widget has no scheduling backend, model inference or live clinic connection. All clinic information is illustrative.
