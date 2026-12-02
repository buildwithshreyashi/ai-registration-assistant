(function () {
  "use strict";

  /* ---------- Course catalogue and rules (sample: replace with your college's data) ---------- */

  const RULES = {
    maxCreditsPerSemester: 24,   // total credits a student can register for in one semester
    upperLevelFrom: 300,         // courses numbered at or above this need minimum credits completed
    upperLevelMinCredits: 60     // credits completed required before taking upper-level courses
  };

  const COURSES = [
    { code: "CS101", name: "Introduction to Programming", credits: 4, prerequisites: [] },
    { code: "CS201", name: "Data Structures", credits: 4, prerequisites: ["CS101"] },
    { code: "CS250", name: "Database Systems", credits: 3, prerequisites: ["CS101"] },
    { code: "MA101", name: "Calculus I", credits: 4, prerequisites: [] },
    { code: "MA201", name: "Linear Algebra", credits: 3, prerequisites: ["MA101"] },
    { code: "ST200", name: "Statistics", credits: 3, prerequisites: ["MA101"] },
    { code: "WD150", name: "Web Development Basics", credits: 3, prerequisites: [] },
    { code: "AI301", name: "Machine Learning", credits: 4, prerequisites: ["CS201", "ST200"] },
    { code: "AI310", name: "Natural Language Processing", credits: 3, prerequisites: ["AI301"] },
    { code: "CY300", name: "Network Security", credits: 3, prerequisites: ["CS201"] }
  ];

  /* ---------- Eligibility engine ---------- */

  function parseCodes(text) {
    return (text || "")
      .split(/[,\s]+/)
      .map(function (c) { return c.trim().toUpperCase(); })
      .filter(Boolean);
  }

  function checkEligibility(input) {
    const course = COURSES.find(function (c) { return c.code === input.courseCode; });
    if (!course) return { error: "Please choose a course." };

    const completed = new Set(parseCodes(input.completed));
    const checks = [];

    // 1. Already completed
    const alreadyDone = completed.has(course.code);
    checks.push({
      title: "Not already completed",
      passed: !alreadyDone,
      detail: alreadyDone ? "You have already completed " + course.code + "." : "You have not completed this course yet."
    });

    // 2. Prerequisites
    const missing = course.prerequisites.filter(function (p) { return !completed.has(p); });
    checks.push({
      title: "Prerequisites",
      passed: missing.length === 0,
      detail: course.prerequisites.length === 0
        ? "This course has no prerequisites."
        : missing.length === 0
          ? "You have completed all prerequisites: " + course.prerequisites.join(", ") + "."
          : "Missing prerequisite(s): " + missing.join(", ") + "."
    });

    // 3. Minimum credits for upper-level courses
    const isUpper = parseInt(course.code.replace(/\D/g, ""), 10) >= RULES.upperLevelFrom;
    if (isUpper) {
      const enough = input.creditsDone >= RULES.upperLevelMinCredits;
      checks.push({
        title: "Minimum credits for upper-level courses",
        passed: enough,
        detail: enough
          ? "You have " + input.creditsDone + " credits, which meets the " + RULES.upperLevelMinCredits + "-credit requirement."
          : "You have " + input.creditsDone + " credits. Upper-level courses need " + RULES.upperLevelMinCredits + " credits completed."
      });
    }

    // 4. Semester credit limit
    const total = input.creditsNow + course.credits;
    const withinLimit = total <= RULES.maxCreditsPerSemester;
    checks.push({
      title: "Semester credit limit",
      passed: withinLimit,
      detail: withinLimit
        ? "This course adds " + course.credits + " credits. Your total would be " + total + " of " + RULES.maxCreditsPerSemester + " allowed."
        : "This course adds " + course.credits + " credits, so your total would be " + total + ". The limit is " + RULES.maxCreditsPerSemester + "."
    });

    const eligible = checks.every(function (c) { return c.passed; });
    return { course: course, eligible: eligible, checks: checks };
  }

  /* ---------- Guidance knowledge base (general answers: replace with your college's policies) ---------- */

  const FAQ = [
    {
      keywords: ["register", "registration", "enroll", "enrol", "sign up"],
      answer: "To register:\n1. Check that you meet the prerequisites for the course.\n2. Confirm the course has seats and doesn't clash with your timetable.\n3. Add it through the student portal.\n4. Check your confirmed schedule afterwards.\nUse the Eligibility check tab first to confirm you meet the requirements."
    },
    {
      keywords: ["drop", "withdraw", "remove course", "cancel course"],
      answer: "To drop a course, use the student portal within the drop period in the academic calendar. Dropping after the deadline may need approval and can appear on your transcript, so check with the registrar first."
    },
    {
      keywords: ["add course", "late add", "add a course"],
      answer: "To add a course, check that it has seats and that you meet its prerequisites, then add it in the portal during the add period. After the add period ends, you usually need special approval."
    },
    {
      keywords: ["full", "seat", "waitlist", "wait list", "no seats"],
      answer: "If a course is full, join the waitlist if one is available. Check the portal for updates, and speak to your academic advisor about alternatives or a section with open seats."
    },
    {
      keywords: ["prerequisite", "prereq", "pre-requisite", "requirement"],
      answer: "Prerequisites are courses you must complete before taking another course. The Eligibility check tab lists any missing prerequisites for the course you choose."
    },
    {
      keywords: ["credit", "credits", "limit", "how many courses", "maximum"],
      answer: "There is a maximum number of credits you can register for each semester. Upper-level courses may also require a minimum number of credits completed. The Eligibility check tab shows both."
    },
    {
      keywords: ["clash", "timetable", "schedule", "overlap", "conflict"],
      answer: "A timetable clash happens when two courses meet at the same time. Check the course timings in the portal before registering. If you have a clash, choose another section or course, or speak to your advisor."
    },
    {
      keywords: ["fee", "fees", "payment", "pay"],
      answer: "Registration fees are usually paid after you register, through the payment section of the student portal. Check the fee schedule and payment deadline in the academic calendar."
    },
    {
      keywords: ["document", "documents", "id", "form", "forms"],
      answer: "Keep your student ID and any approval forms ready. For special requests, such as late adds or overload approval, submit the required form to your department or the registrar."
    },
    {
      keywords: ["deadline", "date", "when", "calendar", "last day"],
      answer: "Registration, add, and drop deadlines are published in the academic calendar. Check the calendar on your college website, as dates change each year."
    },
    {
      keywords: ["advisor", "advisers", "adviser", "help", "contact", "support"],
      answer: "For help, contact your academic advisor first. For portal or record issues, contact the registrar's office. They can confirm rules that apply to you."
    },
    {
      keywords: ["portal", "login", "password", "can't login", "cannot login"],
      answer: "If you can't access the student portal, try resetting your password through the login page. If the problem continues, contact IT support or the registrar's office."
    }
  ];

  const SUGGESTIONS = [
    "How do I register?",
    "How do I drop a course?",
    "What if a course is full?",
    "What are prerequisites?",
    "What is the credit limit?",
    "Who can I contact for help?"
  ];

  function normalize(text) {
    return " " + text.toLowerCase().replace(/[^a-z0-9'\s-]/g, " ").replace(/\s+/g, " ") + " ";
  }

  function getReply(message) {
    const text = normalize(message);

    if (/^ ?(hi|hello|hey|hii|good morning|good evening)\b/.test(text.trim() + " ")) {
      return "Hi! I can help with registration questions. Try asking how to register, drop a course, or what to do if a course is full.";
    }
    if (text.indexOf(" thank") !== -1) {
      return "You're welcome! Good luck with your registration.";
    }

    let best = null;
    let bestScore = 0;
    FAQ.forEach(function (item) {
      const score = item.keywords.reduce(function (n, kw) {
        return n + (text.indexOf(" " + kw) !== -1 ? kw.split(" ").length : 0);
      }, 0);
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    });

    if (best) return best.answer;

    return "I'm not sure about that yet. Try asking about registering, dropping or adding a course, prerequisites, credit limits, or deadlines. For anything else, contact your academic advisor.";
  }

  /* ---------- UI: tabs ---------- */

  const tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      const target = tab.getAttribute("data-tab");
      document.getElementById("tab-eligibility").hidden = target !== "eligibility";
      document.getElementById("tab-guidance").hidden = target !== "guidance";
      document.getElementById("eligibility-result").hidden = true;
    });
  });

  /* ---------- UI: eligibility ---------- */

  const courseSelect = document.getElementById("course");
  COURSES.forEach(function (c) {
    const option = document.createElement("option");
    option.value = c.code;
    option.textContent = c.code + " - " + c.name + " (" + c.credits + " credits)";
    courseSelect.appendChild(option);
  });

  const eligibilityForm = document.getElementById("eligibility-form");
  const formError = document.getElementById("form-error");
  const resultSection = document.getElementById("eligibility-result");

  eligibilityForm.addEventListener("submit", function (e) {
    e.preventDefault();
    formError.textContent = "";

    const input = {
      courseCode: courseSelect.value,
      completed: document.getElementById("completed").value,
      creditsDone: parseInt(document.getElementById("credits-done").value, 10) || 0,
      creditsNow: parseInt(document.getElementById("credits-now").value, 10) || 0
    };

    const outcome = checkEligibility(input);
    if (outcome.error) {
      formError.textContent = outcome.error;
      resultSection.hidden = true;
      return;
    }

    const verdict = document.getElementById("verdict");
    verdict.className = "verdict " + (outcome.eligible ? "ok" : "no");
    verdict.textContent = outcome.eligible
      ? "You are eligible to register for " + outcome.course.code + "."
      : "You are not eligible to register for " + outcome.course.code + " yet.";

    const sub = document.createElement("small");
    sub.textContent = outcome.eligible
      ? "All checks passed. Confirm your seat and timetable in the portal."
      : "Review the details below. Some requirements are not met.";
    verdict.appendChild(sub);

    const reasons = document.getElementById("reasons");
    reasons.innerHTML = "";
    outcome.checks.forEach(function (c) {
      const li = document.createElement("li");
      const mark = document.createElement("span");
      mark.className = "mark " + (c.passed ? "pass" : "fail");
      mark.textContent = c.passed ? "✓" : "✕";
      const text = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = c.title;
      const detail = document.createElement("div");
      detail.textContent = c.detail;
      text.appendChild(title);
      text.appendChild(detail);
      li.appendChild(mark);
      li.appendChild(text);
      reasons.appendChild(li);
    });

    eligibilityForm.hidden = true;
    resultSection.hidden = false;
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("again-btn").addEventListener("click", function () {
    resultSection.hidden = true;
    eligibilityForm.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- UI: guidance chat ---------- */

  const messages = document.getElementById("messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const suggestionsEl = document.getElementById("suggestions");

  function addMessage(text, who) {
    const div = document.createElement("div");
    div.className = "bubble " + who;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function send(text) {
    const message = text.trim();
    if (!message) return;
    addMessage(message, "user");
    chatInput.value = "";
    const typing = addMessage("Typing...", "bot typing");
    setTimeout(function () {
      typing.remove();
      addMessage(getReply(message), "bot");
    }, 400);
  }

  SUGGESTIONS.forEach(function (text) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = text;
    btn.addEventListener("click", function () { send(text); });
    suggestionsEl.appendChild(btn);
  });

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    send(chatInput.value);
  });

  addMessage("Hi! Ask me about course registration, or use the Eligibility check tab to see if you can take a course.", "bot");
})();
