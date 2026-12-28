import test from "node:test";
import assert from "node:assert/strict";
import { ChatbotEngine } from "../js/chatbot-engine.js";
import { CLINIC_KNOWLEDGE_BASE as kb } from "../js/knowledge-base.js";

for (const [query, topic] of [
  ["What are your visiting hours?", "hours"],
  ["What are your service prices?", "pricing"],
  ["Do you take insurance?", "insurance"],
  ["Reschedule my appointment", "cancellation"],
  ["Cancel my appointment", "cancellation"],
  ["Facebook", null],
  ["coffee", null],
]) {
  test(query, () => {
    const expected = kb.topics.find(t => t.id === topic)?.answer ?? kb.fallbackResponse;
    assert.equal(new ChatbotEngine().processMessage(query), expected);
  });
}

test("rejects malformed contact data and resets after completion", () => {
  const bot = new ChatbotEngine();
  const send = s => bot.processMessage(s);
  assert.match(send("Book an appointment"), /Demo/);
  send("Sam Example");
  for (const bad of ["@", "abc1234567", "123"]) assert.match(send(bad), /valid/);
  assert.match(send("sam@example.com"), /day and time/);
  assert.match(send("Friday morning"), /No appointment/);
  assert.deepEqual(bot.leadData, {name: "", contact: ""});
  assert.equal(bot.state, "IDLE");
});

test("exit clears an in-progress request", () => {
  const bot = new ChatbotEngine();
  for (const s of ["book", "Sam", "+1 555 010 1234", "Cancel!"]) bot.processMessage(s);
  assert.equal(bot.state, "IDLE");
  assert.equal(bot.leadData.contact, "");
});

test("a paraphrase without legacy keywords routes to location", () => {
  assert.match(new ChatbotEngine().processMessage("Can I park nearby?"), /parking/i);
});
test("moving a booking goes to policy even with a low margin", () => {
  assert.match(new ChatbotEngine().processMessage("Move my booking to Tuesday"), /rescheduled/);
});
test("negation does not start a booking", () => {
  const bot = new ChatbotEngine();
  bot.processMessage("I don't want to book");
  assert.equal(bot.state, "IDLE");
});
test("urgent language takes priority over a new booking", () => {
  assert.match(new ChatbotEngine().processMessage("Book an urgent slot"), /fictional/);
});
