import re
import json
import random
from datetime import datetime

import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

for pkg in ("punkt", "punkt_tab", "stopwords", "wordnet", "omw-1.4"):
    try:
        nltk.download(pkg, quiet=True)
    except Exception:
        pass


REGISTRATIONS_FILE = "registrations.json"


class RegistrationAssistant:
    """A slot-filling conversational assistant for internship registration."""

    STATE_GREETING = "GREETING"
    STATE_ASK_NAME = "ASK_NAME"
    STATE_ASK_EMAIL = "ASK_EMAIL"
    STATE_ASK_FIELD = "ASK_FIELD"
    STATE_ASK_EXPERIENCE = "ASK_EXPERIENCE"
    STATE_CONFIRM = "CONFIRM"
    STATE_DONE = "DONE"

    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words("english"))
        self.intents = self.load_intents()
        self.faqs = self.load_faqs()

        self.state = self.STATE_GREETING
        self.user_data = {}  
        
    def load_intents(self):
        return {
            "greeting": {
                "patterns": ["hi", "hello", "hey", "good morning", "good evening"],
                "responses": [
                    "Hello! Welcome to the Free Online AI & Data Science Internship registration.",
                    "Hi there! I'm your registration assistant. Let's get you signed up.",
                ],
            },
            "help": {
                "patterns": ["help", "support", "assist", "guide", "what can you do"],
                "responses": [
                    "I can help you with:\n"
                    "  - Registering for the internship\n"
                    "  - Checking eligibility / internship details (ask me an FAQ)\n"
                    "  - Guiding you step-by-step through the form\n"
                    "Type 'register' to begin, or ask me a question."
                ],
            },
            "thank_you": {
                "patterns": ["thank", "thanks", "appreciate"],
                "responses": ["You're welcome! Let me know if there's anything else."],
            },
            "exit": {
                "patterns": ["quit", "exit", "bye", "goodbye", "stop"],
                "responses": ["Thanks for using the AI Registration Assistant. Goodbye!"],
            },
            "register": {
                "patterns": ["register", "apply", "sign up", "signup", "join", "start"],
                "responses": ["Great! Let's get you registered. What's your full name?"],
            },
        }

    def load_faqs(self):
        """A small FAQ handler (bonus feature)."""
        return {
            "eligibility": (
                "Eligibility: open to any student or recent graduate interested in "
                "AI & Data Science — no prior work experience required."
            ),
            "duration": "Duration: the internship typically runs for 4-8 weeks, self-paced.",
            "certificate": "Certificate: a completion certificate is issued once all tasks are submitted.",
            "cost": "Cost: this internship is completely free to join.",
        }

    # ------------------------------------------------------------------
    # NLP preprocessing
    # ------------------------------------------------------------------
    def preprocess_text(self, text):
        """Lowercase, strip punctuation, tokenize, remove stopwords, lemmatize."""
        text = text.lower()
        text = re.sub(r"[^a-zA-Z\s@.]", "", text)  # keep @ and . for emails
        tokens = nltk.word_tokenize(text)
        tokens = [
            self.lemmatizer.lemmatize(tok)
            for tok in tokens
            if tok not in self.stop_words
        ]
        return tokens

    # ------------------------------------------------------------------
    # Intent classification (general intents, usable in any state)
    # ------------------------------------------------------------------
    def classify_intent(self, text):
        tokens = self.preprocess_text(text)
        text_lower = text.lower()

        for intent, data in self.intents.items():
            for pattern in data["patterns"]:
                if pattern in text_lower or pattern in tokens:
                    return intent

        for topic in self.faqs:
            if topic in text_lower:
                return f"faq:{topic}"

        return "unknown"

    # ------------------------------------------------------------------
    # Entity extraction
    # ------------------------------------------------------------------
    def extract_name(self, text):
        """Pull a name out of free text like 'my name is John Smith' or
        just accept the raw text if it looks like a plain name."""
        match = re.search(
            r"(?:my name is|i am|i'm|this is)\s+([a-zA-Z\s]+)", text, re.IGNORECASE
        )
        candidate = match.group(1).strip() if match else text.strip()
        return candidate.title()

    def extract_email(self, text):
        match = re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", text)
        return match.group() if match else None

    def extract_field(self, text):
        """Free-text field of study; strip common filler phrases."""
        cleaned = re.sub(
            r"\b(i am studying|i study|studying|my field is|major(ing)? in)\b",
            "",
            text,
            flags=re.IGNORECASE,
        ).strip(" .")
        return cleaned.title() if cleaned else text.strip().title()

    def classify_experience(self, text):
        """Map free text to a standard experience level."""
        text_lower = text.lower()
        if any(w in text_lower for w in ["beginner", "none", "no experience", "new", "never"]):
            return "Beginner"
        if any(w in text_lower for w in ["intermediate", "some", "a bit", "little", "few months"]):
            return "Intermediate"
        if any(w in text_lower for w in ["advanced", "expert", "professional", "years", "experienced"]):
            return "Advanced"
        return None  # unclear -> caller should ask for clarification

    # ------------------------------------------------------------------
    # Validation checks
    # ------------------------------------------------------------------
    def validate_name(self, name):
        if not name or len(name.strip()) < 2:
            return False, "That doesn't look like a valid name — could you type your full name?"
        if not re.match(r"^[a-zA-Z\s.'-]+$", name):
            return False, "Names shouldn't contain numbers or symbols. Please re-enter your name."
        return True, ""

    def validate_email(self, email):
        if not email:
            return False, "I couldn't find a valid email in that. Please enter it like name@example.com."
        pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
        if not re.match(pattern, email):
            return False, "That email address looks invalid. Please double-check and re-enter it."
        return True, ""

    def validate_field(self, field):
        if not field or len(field.strip()) < 2:
            return False, "Please tell me your field of study (e.g. Computer Science)."
        return True, ""

    # ------------------------------------------------------------------
    # Dialog management — the core state machine
    # ------------------------------------------------------------------
    def handle_message(self, user_input):
        """Main entry point: returns the assistant's reply to a single
        user message, advancing the conversation state as needed."""

        # Intents that are recognized regardless of dialog state
        intent = self.classify_intent(user_input)
        if intent == "exit":
            self.state = self.STATE_DONE
            return random.choice(self.intents["exit"]["responses"])
        if intent == "help":
            return random.choice(self.intents["help"]["responses"])
        if intent == "thank_you":
            return random.choice(self.intents["thank_you"]["responses"])
        if intent.startswith("faq:"):
            topic = intent.split(":", 1)[1]
            return self.faqs[topic]

        # ---- State machine for registration ----
        if self.state == self.STATE_GREETING:
            if intent == "register":
                self.state = self.STATE_ASK_NAME
                return (
                    "Great! Let's get you registered — what's your full name?"
                )
            if intent == "greeting":
                return (
                    "Hello! Welcome to the Free Online AI & Data Science Internship "
                    "registration. Type 'register' when you're ready to begin, "
                    "or 'help' to see what I can do."
                )
            return (
                "Hi! Type 'register' to begin your internship registration, "
                "or 'help' to see what I can do."
            )

        if self.state == self.STATE_ASK_NAME:
            name = self.extract_name(user_input)
            valid, msg = self.validate_name(name)
            if not valid:
                return msg
            self.user_data["name"] = name
            self.state = self.STATE_ASK_EMAIL
            return f"Nice to meet you, {name}! What's your email address?"

        if self.state == self.STATE_ASK_EMAIL:
            email = self.extract_email(user_input)
            valid, msg = self.validate_email(email)
            if not valid:
                return msg
            self.user_data["email"] = email
            self.state = self.STATE_ASK_FIELD
            return f"Got it, {email} is saved. What's your field of study?"

        if self.state == self.STATE_ASK_FIELD:
            field = self.extract_field(user_input)
            valid, msg = self.validate_field(field)
            if not valid:
                return msg
            self.user_data["field"] = field
            self.state = self.STATE_ASK_EXPERIENCE
            return (
                f"{field} — great choice! Now, how would you describe your "
                "programming experience? (Beginner / Intermediate / Advanced)"
            )

        if self.state == self.STATE_ASK_EXPERIENCE:
            level = self.classify_experience(user_input)
            if level is None:
                return (
                    "I didn't quite catch that — please reply with "
                    "Beginner, Intermediate, or Advanced."
                )
            self.user_data["experience"] = level
            self.state = self.STATE_CONFIRM
            return self.build_confirmation_prompt()

        if self.state == self.STATE_CONFIRM:
            if user_input.strip().lower() in ("yes", "y", "confirm", "correct"):
                self.save_registration()
                self.state = self.STATE_DONE
                return (
                    "🎉 Registration complete! A confirmation has been saved. "
                    "Welcome to the AI & Data Science Internship!"
                )
            elif user_input.strip().lower() in ("no", "n", "restart"):
                self.user_data = {}
                self.state = self.STATE_ASK_NAME
                return "No problem, let's redo it. What's your full name?"
            else:
                return "Please reply 'yes' to confirm or 'no' to start over."

        if self.state == self.STATE_DONE:
            return "Your session has ended. Restart the program to register again."

        return "I'm not sure I understood. Could you please rephrase?"

    def build_confirmation_prompt(self):
        d = self.user_data
        return (
            "Please confirm your details:\n"
            f"  Name:       {d.get('name')}\n"
            f"  Email:      {d.get('email')}\n"
            f"  Field:      {d.get('field')}\n"
            f"  Experience: {d.get('experience')}\n"
            "Type 'yes' to confirm or 'no' to re-enter your details."
        )

    # ------------------------------------------------------------------
    # Storage (JSON file — no database required)
    # ------------------------------------------------------------------
    def save_registration(self):
        record = dict(self.user_data)
        record["registered_at"] = datetime.now().isoformat(timespec="seconds")

        try:
            with open(REGISTRATIONS_FILE, "r") as f:
                data = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            data = []

        data.append(record)

        with open(REGISTRATIONS_FILE, "w") as f:
            json.dump(data, f, indent=2)


def main():
    assistant = RegistrationAssistant()
    print("Assistant: Hi! Type 'register' to begin, or 'help' for options. (type 'quit' to exit)")

    while True:
        user_input = input("You: ")
        reply = assistant.handle_message(user_input)
        print(f"Assistant: {reply}")
        if assistant.state == assistant.STATE_DONE:
            break


if __name__ == "__main__":
    main()