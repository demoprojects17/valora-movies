import test from "node:test";
import assert from "node:assert/strict";
import {
  FAQ_ENTRIES,
  detectQueryLang,
  getQuickFaqs,
  matchFaq,
} from "../lib/chatbotFaq.js";

test("detectQueryLang detects Georgian and English queries", () => {
  assert.equal(detectQueryLang("როგორ შევაფასო ფილმი?", "en"), "ka");
  assert.equal(detectQueryLang("How do I sync my library?", "ka"), "en");
  assert.equal(detectQueryLang("12345", "ka"), "ka");
});

test("matchFaq finds relevant Georgian and English FAQ entries", () => {
  assert.equal(matchFaq("როგორ დავამატო და შევაფასო ანიმე?")?.id, "add-rate");
  assert.equal(matchFaq("Where is Monthly Wrapped?")?.id, "wrapped");
  assert.equal(matchFaq("Letterboxd import backup")?.id, "import-export");
  assert.equal(matchFaq("Cloud sync account login")?.id, "sync-account");
  assert.equal(matchFaq("AI recommendation premium")?.id, "ai-premium");
  assert.equal(matchFaq("კონფიდენციალურობა და ელფოსტა")?.id, "contact-legal");
  assert.equal(matchFaq("zzzz random gibberish xyz"), null);
});

test("quick FAQs and entries have bilingual questions and answers", () => {
  const quick = getQuickFaqs();
  assert.ok(quick.length >= 4);
  for (const entry of FAQ_ENTRIES) {
    assert.ok(entry.question.ka && entry.question.en);
    assert.ok(entry.answer.ka && entry.answer.en);
  }
});
