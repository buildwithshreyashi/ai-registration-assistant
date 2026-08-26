Project Report: AI Registration Assistant

**Task ID:** AI-SS-001
**Project:** Registration Assistant (Intent Recognition & Dialog Management)
**Internship:** Free Online AI & Data Science Internship

---

1. Project Overview

The AI Registration Assistant is a conversational chatbot that guides students
through the internship registration process using Natural Language Processing
(NLP). Instead of a static form, users interact with the assistant through
natural conversation, and the bot extracts, validates, and confirms their
information before saving it.

2. Objectives Covered

| Objective              | How it was implemented                                                  |
|-------------------------|--------------------------------------------------------------------------|
| NLP Fundamentals         | Text is lowercased, cleaned of punctuation, tokenized with NLTK's `word_tokenize`, stopwords removed, and lemmatized with `WordNetLemmatizer`. |
| Conversational AI        | A rule-based chatbot combining keyword-pattern intent matching with a slot-filling dialog manager. |
| Intent Classification    | `classify_intent()` matches user input against pattern lists for greeting, help, thanks, exit, and FAQ topics. |
| Entity Extraction        | Regex-based extraction of name, email, field of study, and experience level from free-form sentences. |
| Dialog Management        | A finite state machine (`GREETING → ASK_NAME → ASK_EMAIL → ASK_FIELD → ASK_EXPERIENCE → CONFIRM → DONE`) tracks conversation progress and drives which question is asked next. |
| Integration              | Currently runs as a command-line application; designed so the same `RegistrationAssistant` class could be wrapped in a Flask API for a web interface. |

3. System Architecture

```
User Input
    │
    ▼
Preprocessing (lowercase, tokenize, remove stopwords, lemmatize)
    │
    ▼
Intent Classification ──► (greeting / help / thanks / exit / FAQ) ──► direct reply
    │
    ▼ (if none of the above)
Dialog Manager (state machine)
    │
    ├─ ASK_NAME        → extract + validate name
    ├─ ASK_EMAIL        → extract + validate email
    ├─ ASK_FIELD        → extract + validate field of study
    ├─ ASK_EXPERIENCE   → classify experience level
    └─ CONFIRM          → show summary, save to JSON on "yes"
```

4. Code Documentation

 `RegistrationAssistant` class

| Method                     | Purpose |
|------------------------------|---------|
| `load_intents()`             | Defines keyword patterns and responses for general-purpose intents (greeting, help, thanks, exit, register). |
| `load_faqs()`                 | Stores canned answers to common questions (eligibility, duration, certificate, cost). |
| `preprocess_text(text)`       | Cleans and tokenizes raw input for intent matching. |
| `classify_intent(text)`       | Returns the matched intent name, or an FAQ topic, or `"unknown"`. |
| `extract_name(text)`          | Extracts a name from phrases like "my name is ..." or accepts plain text. |
| `extract_email(text)`         | Extracts an email address using a regex pattern. |
| `extract_field(text)`         | Strips filler phrases (e.g. "I am studying") to isolate the field of study. |
| `classify_experience(text)`   | Maps free text to Beginner / Intermediate / Advanced. |
| `validate_name/email/field()` | Returns `(True/False, message)` — enforces basic format checks before the bot proceeds. |
| `handle_message(user_input)`  | Main dispatcher: checks global intents first, then routes to the current dialog state. |
| `build_confirmation_prompt()` | Formats the collected data into a readable summary for the user to confirm. |
| `save_registration()`         | Appends a timestamped record to `registrations.json`. |

 Example data record (saved to `registrations.json`)

```json
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "field": "Computer Science",
  "experience": "Beginner",
  "registered_at": "2026-08-26T11:11:54"
}
```

5. Validation Rules Implemented

- **Name:** must be at least 2 characters and contain only letters, spaces, or `. ' -`
- **Email:** must match a standard `local@domain.tld` regex pattern
- **Field of study:** must not be empty after removing filler words
- **Experience:** must map to one of Beginner / Intermediate / Advanced; the bot re-prompts if unclear

6. Testing

The assistant was tested with several conversation paths:

- **Happy path** — greeting → register → valid name/email/field/experience → confirm → saved
- **Invalid input handling** — names with digits and malformed emails were correctly rejected with a re-prompt, without advancing the conversation state
- **Restart flow** — replying "no" at confirmation correctly cleared collected data and restarted from the name prompt
- **FAQ interruption** — asking an FAQ question mid-registration was answered without disrupting the current dialog state

7. Limitations & Future Improvements

- Currently rule-based rather than ML-based intent classification; could be upgraded with a trained classifier (e.g. scikit-learn) or a framework like Rasa
- Runs as a command-line tool; a Flask/Django web interface would fulfill the "Integration" bonus objective
- No sentiment analysis or multi-language support yet (listed as bonus features)
- Data is stored in a flat JSON file, sufficient for this project's scale but not for concurrent multi-user access

8. Conclusion

This project demonstrates the core NLP and conversational AI skills targeted
by the internship task: text preprocessing, intent recognition, entity
extraction, and dialog management, combined into a working, validated
registration flow with persistent storage.
