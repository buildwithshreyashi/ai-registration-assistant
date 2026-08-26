AI Registration Assistant

An NLP-powered conversational chatbot that guides students through registration
for the Free Online AI & Data Science Internship. Built as part of Internship
Task **AI-SS-001**.

 Features

- **Intent Recognition** — recognizes greetings, help requests, thanks, exit commands, and FAQs
- **Entity Extraction** — pulls name, email, field of study, and experience level from free-form text
- **Dialog Management** — a state machine walks the user step-by-step through registration
- **Validation Checks** — verifies email format, name format, and experience level before proceeding
- **Registration Confirmation** — summarizes collected data and asks for confirmation before saving
- **JSON Storage** — saves confirmed registrations to `registrations.json` (no database required)
- **FAQ Handling** (bonus) — answers common questions about eligibility, duration, certificate, and cost

Tech Stack

- Python 3
- [NLTK](https://www.nltk.org/) — tokenization, stopword removal, lemmatization
- Standard library — `re`, `json`, `random`, `datetime`

Setup Instructions

1. **Clone or download this repository**
   ```bash
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```

2. **Install dependencies**
   ```bash
   pip install nltk
   ```

3. **Run the assistant**
   ```bash
   python3 registration_assistant.py
   ```

   On first run, the script automatically downloads the small NLTK data
   packages it needs (`punkt`, `stopwords`, `wordnet`). This requires an
   internet connection the first time only.

Usage

When you run the script, you'll see:

```
Assistant: Hi! Type 'register' to begin, or 'help' for options. (type 'quit' to exit)
You:
```

Type `register` to start, then answer the prompts for your name, email,
field of study, and experience level. At the end, confirm your details with
`yes` to save your registration, or `no` to re-enter them.

Example conversation

```
You: register
Assistant: Great! Let's get you registered — what's your full name?
You: Priya Sharma
Assistant: Nice to meet you, Priya Sharma! What's your email address?
You: priya@example.com
Assistant: Got it, priya@example.com is saved. What's your field of study?
You: Computer Science
Assistant: Computer Science — great choice! Now, how would you describe your
programming experience? (Beginner / Intermediate / Advanced)
You: beginner
Assistant: Please confirm your details:
  Name:       Priya Sharma
  Email:      priya@example.com
  Field:      Computer Science
  Experience: Beginner
Type 'yes' to confirm or 'no' to re-enter your details.
You: yes
Assistant: 🎉 Registration complete! A confirmation has been saved. Welcome to
the AI & Data Science Internship!
```

You can also ask FAQ-style questions at any point, e.g. `what is the eligibility`,
or type `help` to see available options, or `quit` to exit.

 Project Structure

```
.
├── registration_assistant.py   # Main chatbot script
├── registrations.json          # Auto-created after first confirmed registration
└── README.md
```

Built for the Free Online AI & Data Science Internship (Task AI-SS-001).
