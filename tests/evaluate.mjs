import { classify } from "../js/intent.js";
import { CLINIC_KNOWLEDGE_BASE as kb } from "../js/knowledge-base.js";
import assert from "node:assert/strict";

// Separate synthetic prompts. Score the raw model, before application rules.
const development = {
  hours: ["When do you open?", "Are you closed Friday?", "What time do you close?", "Any evening visits?"],
  location: ["Is there parking?", "Which street are you on?", "Send me directions", "Where is the building?"],
  pricing: ["Can I get a quote for whitening?", "How much are implants?", "Show me your rates", "What is the charge for cleaning?"],
  insurance: ["Is my plan accepted?", "Can you bill my insurer?", "Do you offer direct billing?", "Can I use insurance?"],
  booking: ["I'd like to book", "Please reserve an appointment", "Could I see a dentist tomorrow?", "Schedule me for next week"],
  cancellation: ["I need to postpone", "Move my booking to Tuesday", "How can I cancel?", "Can I switch my appointment date?"],
  emergency: ["An urgent question", "My tooth is broken", "I have a toothache", "Is there emergency help?"],
  unknown: ["What's the weather?", "Hello", "Coffee", "Facebook", "Which movies are playing?", "Tell me a joke", "Can I buy a laptop?", "What's your favorite song?"]
};

// Additional examples written after tuning. No examples are real patient data.
const followUp = {
  hours: ["Do you work on Saturday?", "What are the weekday opening times?"],
  pricing: ["How much for aligners?", "What are your checkup fees?"],
  booking: ["I'd like to reserve a consultation", "Can I make a new appointment?"],
  cancellation: ["Could we change my visit?", "How do I reschedule?"],
  location: ["Is parking available outside?", "I need your address"],
  insurance: ["Is this clinic in my network?", "Which plans do you take?"],
  emergency: ["It is an emergency", "I have severe pain"],
  unknown: ["Are you hiring?", "Can you play music?", "My email is missing", "Please order pizza"]
};
function baseline(q) {
  const s = " " + q.toLowerCase().replace(/[^a-z]+/g, " ").trim() + " ";
  if (/\b(cancel|reschedule|cancellation|refund)\b/.test(s)) return "cancellation";
  if (/\b(book|appointment|schedule|reserve|slot|consultation)\b/.test(s)) return "booking";
  const [[id, hits]] = kb.topics.map(t => [t.id, t.keywords.filter(k => s.includes(" " + k + " ")).length])
    .sort((a,b) => b[1] - a[1]);
  return hits ? id : "unknown";
}
for (const [split, examples] of Object.entries({development, followUp})) {
let total = 0, correct = 0, old = 0;
for (const [label, prompts] of Object.entries(examples)) {
  for (const q of prompts) {
    total++;
    const {intent} = classify(q);
    if (baseline(q) === label) old++;
    if (intent === label) correct++;
    else console.log(q, "expected", label, "got", intent);
  }
}
console.log({ split, total, correct, keywordBaseline: old });
assert.ok(correct >= old, "Check regressions against keyword baseline");
}
