# Apex Dental · Local intent classification

[Open the live clinic](https://abdulrehman-syed.github.io/apex-ai-chatbot/?v=horizon) · [Try the assistant](https://abdulrehman-syed.github.io/apex-ai-chatbot/?v=horizon&chat=1)

An interactive front desk for a fictional clinic. Ask **“Can I park nearby?”** to see the assistant match a location question without the original location keywords. Try **“Move my booking to Tuesday”** to see a policy rule resolve a close decision.

## Run

Use Python 3 to serve the repository with `python3 -m http.server 8000`. Open http://localhost:8000 and select the chat bubble. Use fictional details only.

With Node.js 24, run both checks from the repository root.

```sh
node --test tests/router.test.mjs
node tests/evaluate.mjs
```

## How a message becomes an answer

1. [The classifier](js/intent.js) fits an inverse document frequency index from 66 labeled English phrases when the module loads. It combines whole words with overlapping three-character fragments and ranks seven intents by cosine similarity to their nearest example.
2. The model abstains if the best score is below 0.44, fewer than three features are available or the margin is under 0.09. Similarity scores are not probabilities.
3. [The router](js/chatbot-engine.js) applies explicit rules for urgent language, cancellation and booking. A separate state machine collects fictional details during a simulated booking. Typing **cancel** exits.
4. [The response layer](js/knowledge-base.js) returns fixed text. No external model, backend or appointment system receives the chat. Messages remain on screen until refresh.

## Evaluation

[Reproduce the comparison](tests/evaluate.mjs) between the previous keyword rules and the raw classifier before application overrides. Exact intent matches include correctly rejected unrelated questions.

| Synthetic prompts | Keyword baseline | Classifier |
| --- | ---: | ---: |
| Development set used during tuning | 26/36 | 32/36 |
| Additional prompts written after tuning | 14/18 | 18/18 |

All four development misses were abstentions. For example, “Any evening visits?” is ambiguous to this model. These small, hand-written examples measure behavior on specific prompts. They do not estimate real-world accuracy. [13 routing tests](tests/router.test.mjs) cover end-to-end engine behavior separately.

## Limitations

English only. One topic per message. The assistant can misunderstand negation and combinations of requests. It cannot provide medical care, contact a clinic or schedule a real visit.

The demo uses an AI-generated portrait, a fictional clinic address and illustrative prices in SAR. The portrait does not represent a patient.

## Interaction design

The treatment selector shares a single WebP sprite across desktop and mobile. A weekday switcher highlights Riyadh's current day and shows the sample opening hours. The booking indicator reads the state of the existing conversation. The portrait and four treatment illustrations are AI-generated concept artwork.
