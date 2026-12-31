import { useEffect, useRef, useState } from "react";
import "./PortfolioChatbot.css";

const QUICK_PROMPTS = ["Projects", "Skills", "About me", "Contact"];

function findProject(projects, keywords) {
  return projects.find(project => keywords.some(keyword => project.title.toLowerCase().includes(keyword)));
}

function getReply(query, profile, projects, certifications) {
  const text = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const email = profile.socials.find(social => social.label === "Email");
  const project = findProject(projects, ["lumanglipa", "smartcity", "smart city"]);
  const inventory = findProject(projects, ["inventory"]);
  const store = findProject(projects, ["redstore", "e-commerce", "ecommerce", "shoe store"]);
  const baile = findProject(projects, ["baile"]);
  const attendance = findProject(projects, ["attendance", "face recognition"]);

  if (/\b(baile|gym|gymnasium|class booking|fitness club)\b/.test(text) && baile) {
    return {
      text: "BAILE is Deej’s gym management system built with Laravel, PHP, MySQL and JavaScript. Members can reserve classes and check their passes. Staff can record payments, manage renewals and track gym visits.",
      action: { label: "View BAILE case study", href: baile.caseStudy },
    };
  }
  if (/^(hi|hello|hey|kamusta|kumusta|good (morning|afternoon|evening)|magandang)/.test(text)) {
    return {
      text: "Hi! I'm Webby, Deej's portfolio assistant. You can ask me about his projects, skills, experience, education, certifications, CV, or contact details.",
    };
  }
  if (/^(thanks|thank you|salamat|maraming salamat)/.test(text)) {
    return { text: "You're welcome! If you have another question about Deej or his work, just ask." };
  }
  if (/((how|kumusta|kamusta) (are you|ka)|how is it going)/.test(text)) {
    return { text: "I'm ready to help! Ask me about Deej's projects, skills, experience, education, or contact details." };
  }
  if (/((what|who) (is|are) you|what can you do|who am i talking to|sino ka|ano ang kaya mo)/.test(text)) {
    return {
      text: "I'm Webby, Deej's portfolio assistant. I can answer questions about his background, projects, technical skills, experience, education, certifications, CV, and contact information.",
    };
  }
  if (/(lumanglipa|lumang lipa|smart ?city|capstone|barangay|ai chatbot)/.test(text) && project) {
    return {
      text: `${project.title} is Deej's capstone project, where he served as a full-stack developer. It is built with Laravel and includes barangay resident services, document processing, Barangay ID verification, role-based access, and an AI chatbot.`,
      action: { label: "View projects", href: "#portfolio" },
    };
  }
  if (/(inventory|ict equipment)/.test(text) && inventory) {
    return {
      text: `${inventory.title} is Deej's full-stack project. He handled the frontend and backend development, database integration, and CRUD tools for tracking ICT equipment. He also independently developed an ICT inventory system during his municipal IT internship.`,
      action: { label: "View projects", href: "#portfolio" },
    };
  }
  if (/(redstore|stripe|e.?commerce|shoe store)/.test(text) && store) {
    return {
      text: `${store.title} is Deej's full-stack e-commerce project. It is a responsive online shoe store with a product catalog, shopping cart, checkout, Stripe payments, and database management.`,
      action: { label: "View projects", href: "#portfolio" },
    };
  }
  if (/(attendance|face recognition|facial recognition)/.test(text) && attendance) {
    return {
      text: `${attendance.title} is Deej's full-stack web project. It uses a cloud facial-recognition API for identity verification. The portfolio doesn't name the API.`,
      action: { label: "View projects", href: "#portfolio" },
    };
  }
  const certificateMatch = [
    { pattern: /software development|it specialist/, title: "information technology specialist" },
    { pattern: /base build|blockchain|web3/, title: "base build" },
    { pattern: /cyber.?security|dict/, title: "cybersecurity for everyone" },
    { pattern: /cisco|networking essentials/, title: "cisco networking essentials" },
  ].find(item => item.pattern.test(text));
  if (certificateMatch) {
    const certificate = certifications.find(item => item.title.toLowerCase().includes(certificateMatch.title));
    if (certificate) {
      return {
        text: `${certificate.title} — ${certificate.type}. ${certificate.description}`,
        action: { label: "View certifications", href: "#portfolio" },
      };
    }
  }
  if (/(certification|certificates|certificate|cisco|cybersecurity|base build)/.test(text)) {
    return {
      text: `Deej's listed certifications and certificates:\n${certifications.map(item => `• ${item.title} — ${item.type}`).join("\n")}`,
      action: { label: "View portfolio", href: "#portfolio" },
    };
  }
  if (/(experience|intern|work history|trabaho|municipality|spes)/.test(text)) {
    const jobs = profile.experience.map(([company, role, dates, details]) => (
      `${role} — ${company}\n${dates}${details?.length ? `\n${details.map(detail => `• ${detail}`).join("\n")}` : ""}`
    )).join("\n\n");
    return { text: `Experience:\n${jobs}` };
  }
  if (/(education|school|degree|graduate|university|college|pag-aaral)/.test(text)) {
    const education = profile.education.map(([school, course, date]) => `• ${course}\n  ${school} — ${date}`).join("\n");
    return { text: `Education:\n${education}\n\nGraduation Date: July 21, 2026` };
  }
  if (/(contact|email|phone|linkedin|github|reach|message|hire|hire you|kontak|makipag ugnayan)/.test(text)) {
    const phone = profile.socials.find(social => social.label === "Phone");
    const linkedin = profile.socials.find(social => social.label === "LinkedIn");
    const github = profile.socials.find(social => social.label === "GitHub");
    const specificGithub = /(github|repository|repositories|repo)/.test(text);
    if (specificGithub && github) {
      return {
        text: `GitHub: ${github.href}\n\nYou can view Deej's code repositories and development projects there.`,
        action: { label: "Open GitHub", href: github.href },
      };
    }
    const contactLinks = [
      email ? `• Email: ${email.href.replace("mailto:", "")}` : null,
      phone ? `• Phone: ${phone.href.replace("tel:", "")}` : null,
      linkedin ? `• LinkedIn: ${linkedin.href}` : null,
      github ? `• GitHub: ${github.href}` : null,
    ].filter(Boolean).join("\n");
    return {
      text: `Contact Deej:\n${contactLinks}`,
      action: email
        ? { label: "Email Deej", href: email.href }
        : { label: "Go to contact", href: "#contact" },
    };
  }
  if (/(cv|resume|curriculum|download)/.test(text)) {
    return {
      text: "You can download Deej's CV here.",
      action: { label: "Download CV", href: "/David-Jake-Aquino-CV.pdf", download: true },
    };
  }
  if (/(skill|technology|tech stack|laravel|php|python|java|javascript|mysql|firebase)/.test(text)) {
    const programming = ["PHP", "Python", "Java", "JavaScript", "HTML", "CSS"];
    const frameworks = ["Laravel", "Firebase", "Shopify"];
    const tools = ["MySQL", "Laragon", "Git", "Figma"];
    const concepts = ["Authentication & Authorization", "Role-Based Access Control", "Cybersecurity Principles"];
    const hasSkill = skill => profile.skills.includes(skill);
    const formatGroup = skills => skills.filter(hasSkill).join(", ");
    return {
      text: `Technical Skills:\n• Programming & Markup: ${formatGroup(programming)}\n• Frameworks & Platforms: ${formatGroup(frameworks)}\n• Databases & Tools: ${formatGroup(tools)}\n• Concepts: ${formatGroup(concepts)}\n\nRelevant Coursework:\n• ${(profile.coursework || ["Mobile and Web Development", "Database Management", "Information Security"]).join("\n• ")}`,
      action: { label: "Read about Deej", href: "#about" },
    };
  }
  if (/(project|work|portfolio|website|app|built|made| ginawa)/.test(text)) {
    const summaries = projects.map(item => `• ${item.title} (${item.type})`).join("\n");
    return {
      text: `Deej's portfolio features ${projects.length} projects:\n${summaries}\n\nAsk me about any project for a short overview.`,
      action: { label: "Explore projects", href: "#portfolio" },
    };
  }
  if (/(about|who|sino|david|deej|morfi|profile|name|developer|introduce)/.test(text)) {
    return {
      text: `${profile.fullName || `${profile.first} ${profile.last}`} graduated on July 21, 2026 from National University - Lipa with a B.S. in Information Technology, majoring in Mobile and Web Application. He develops full-stack applications for community services, inventory management, e-commerce, and attendance tracking, with a strong focus on practical and user-friendly websites.`,
      action: { label: "Read about Deej", href: "#about" },
    };
  }

  return {
    text: "I don't have that detail in the portfolio yet. I can answer questions about Deej's projects, skills, experience, education, certifications, CV, and contact details.",
  };
}

export default function PortfolioChatbot({ profile, projects, certifications }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const timerRef = useRef(null);
  const nextIdRef = useRef(0);
  const greetedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    if (!greetedRef.current) {
      setMessages([{ id: nextIdRef.current++, text: "Hi! I'm Webby, Deej's portfolio assistant. What would you like to know?" }]);
      greetedRef.current = true;
    }
    inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function sendMessage(value) {
    const question = value.trim();
    if (!question || isTyping) return;

    setMessages(current => [...current, { id: nextIdRef.current++, text: question, from: "visitor" }]);
    setInput("");
    setIsTyping(true);
    timerRef.current = window.setTimeout(() => {
      const reply = getReply(question, profile, projects, certifications);
      setMessages(current => [...current, { id: nextIdRef.current++, ...reply }]);
      setIsTyping(false);
    }, 550);
  }

  function closeChat() {
    setIsOpen(false);
    launcherRef.current?.focus();
  }

  return (
    <div
      className={`portfolio-chatbot${isOpen ? " is-open" : ""}`}
      onKeyDown={event => {
        if (event.key === "Escape" && isOpen) closeChat();
      }}
    >
      {!isOpen && <div className="pchat-hint">Have a question about the portfolio?</div>}
      <section
        className="pchat-panel"
        aria-label="Portfolio chatbot"
        aria-hidden={!isOpen}
      >
        <header className="pchat-head">
          <div className="pchat-avatar">
            <img src="/splash-logo.svg" alt="" />
          </div>
          <div className="pchat-who">
            <b>Webby</b>
            <span><i aria-hidden="true" />Here to help</span>
          </div>
          <button className="pchat-icon-btn" type="button" onClick={closeChat} aria-label="Close chat">✕</button>
        </header>
        <div className="pchat-messages" aria-live="polite" aria-relevant="additions text">
          {messages.map(message => (
            <div className={`pchat-message${message.from === "visitor" ? " is-visitor" : ""}`} key={message.id}>
              <span>{message.text}</span>
              {message.action && (
                <a href={message.action.href} download={message.action.download || undefined}>
                  {message.action.label}
                </a>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="pchat-typing" role="status" aria-label="Assistant is typing">
              <span /><span /><span />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="pchat-chips" aria-label="Suggested questions">
          {QUICK_PROMPTS.map(prompt => (
            <button
              className="pchat-chip"
              type="button"
              key={prompt}
              disabled={isTyping}
              onClick={() => sendMessage(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
        <form
          className="pchat-bar"
          onSubmit={event => {
            event.preventDefault();
            sendMessage(input);
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={event => setInput(event.target.value)}
            placeholder="Type your message…"
            autoComplete="off"
            aria-label="Message"
            disabled={isTyping}
          />
          <button className="pchat-send" type="submit" aria-label="Send message" disabled={isTyping || !input.trim()}>➤</button>
        </form>
      </section>
      <button
        ref={launcherRef}
        className="pchat-launcher"
        type="button"
        aria-label={isOpen ? "Chat is open" : "Open portfolio chat"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(open => !open)}
      >
        <img src="/splash-logo.svg" alt="" />
      </button>
    </div>
  );
}
