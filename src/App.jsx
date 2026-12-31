import { memo, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";
import MovableId, { NAV, MusicToggle, ThemeToggle } from "./MovableId.jsx";
import PortfolioChatbot from "./PortfolioChatbot.jsx";
import SplashScreen from "./SplashScreen.jsx";

/* ---- EDIT YOUR CONTENT HERE ---- */
const ME = {
  first: "Deej", last: "Aquino",
  fullName: "David Jake Morfi Aquino",
  bio: "I’m an Information Technology graduate majoring in Mobile and Web Application. I enjoy turning real-world needs into useful digital solutions by developing full-stack applications for community services, inventory management, e-commerce, and attendance tracking—with a strong focus on practical and user-friendly websites.",
  education: [
    ["National University - Lipa", "B.S. Information Technology, Major in Mobile and Web Application", "July 21, 2026", null, "/optimized/nulogo.webp"],
    ["Batangas College of Arts and Sciences Inc.", "Senior High School, STEM Strand", "June 2020", null, "/optimized/bcaslogo.webp"],
  ],
  experience: [
    [
      "Municipality of San Jose, Batangas",
      "Information Technology Intern",
      "Jan – Jun 2026",
      [
        "Independently developed an ICT inventory system to track equipment and inventory records.",
        "Troubleshot PCs, internet connectivity, and other IT equipment.",
        "Set up and maintained event sound systems and supported day-to-day IT operations.",
      ],
      "/optimized/lgulogo.webp",
    ],
    [
      "SPES – Special Program for Employment of Students",
      "Document & Administrative Support",
      "May – Jun 2025",
      [
        "Printed, sorted, and organized official documents.",
        "Handled filing, document preparation, and general administrative support.",
      ],
      "/optimized/lgulogo.webp",
    ],
  ],
  skills: [
    "PHP", "Python", "Java", "JavaScript", "HTML", "CSS", "Laravel", "MySQL", "Firebase",
    "Laragon", "Git", "Figma", "Shopify", "Authentication & Authorization",
    "Role-Based Access Control", "Cybersecurity Principles",
  ],
  coursework: ["Mobile and Web Development", "Database Management", "Information Security"],
  socials: [
    { label: "Email", href: "mailto:aquinodavidjakemorfi@gmail.com" },
    { label: "Phone", href: "tel:+639984696345" },
    { label: "LinkedIn", href: "https://linkedin.com/in/aquinodavidjakmofi" },
    { label: "GitHub", href: "https://github.com/aqnodj" },
  ],
};
const PROJECTS = [
  {
    title: "BAILE — Gym Management System",
    type: "Full-Stack Developer · Laravel & MySQL",
    description: "Members book classes from their phones. Front desk staff check passes, record payments and track who’s in the gym.",
    image: "/optimized/baile-card.webp",
    imageAlt: "BAILE Training Club homepage",
    caseStudy: "/baile/",
  },
  {
    title: "Lumanglipa Smartcity System",
    type: "Full-Stack Developer · Capstone Project",
    description: "Deej developed this Laravel barangay management platform as a full-stack developer, including resident services, document processing, Barangay ID verification, role-based access, and an AI chatbot.",
  },
  {
    title: "ICT Inventory Management System",
    type: "Full-Stack Developer",
    description: "Deej developed this full-stack inventory system with frontend, backend, database integration, and CRUD tools for tracking ICT equipment.",
  },
  {
    title: "RedStore — Shoe Store E-Commerce Website",
    type: "Full-Stack Developer · E-Commerce Website",
    description: "Deej developed this full-stack responsive shoe store with a product catalog, shopping cart, checkout, Stripe payments, and database management.",
  },
  {
    title: "Attendance Management System with Face Recognition",
    type: "Full-Stack Developer · Web Application",
    description: "Deej developed this full-stack web-based attendance system using a cloud facial-recognition API for identity verification.",
  },
];
const CERTIFICATIONS = [
  { title: "Information Technology Specialist", type: "Software Development", description: "IT Specialist certification in Software Development.", image: "/certificate/softwaredev.jpg" },
  { title: "BASE Build", type: "Certificate of Appearance", description: "Web3 and Blockchain Seminar.", image: "/certificate/basebuild.jpg" },
  { title: "Cybersecurity for Everyone", type: "DICT Philippines", description: "Department of Information and Communications Technology." },
  { title: "Cisco Networking Essentials", type: "Cisco", description: "Networking Essentials certification." },
];
const FOLDERS = [
  ["Projects", PROJECTS.length],
  ["Certifications", CERTIFICATIONS.length, ["/certificate/basebuild.jpg", "/certificate/softwaredev.jpg"]],
];
const ITEMS = { Projects: PROJECTS, Certifications: CERTIFICATIONS };
const spring = { type: "spring", stiffness: 380, damping: 30 };

function useActive() {
  const [a, setA] = useState("home");
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setA(e.target.id)), { rootMargin: "-45% 0px -45% 0px" });
    NAV.forEach(id => io.observe(document.getElementById(id)));
    return () => io.disconnect();
  }, []);
  return a;
}

function Nav({ active, theme, onToggleTheme, musicPlaying, onToggleMusic }) {
  return (
    <nav className="nav">
      <a className="nav-brand" href="#home" aria-label="Aquino home">
        <img src="/splash-logo.svg" alt="" aria-hidden="true" />
      </a>
      {NAV.map(id => (
        <a key={id} href={"#" + id} className={active === id ? "on" : ""}>
          {active === id && <motion.span layoutId="pill" className="pill" transition={spring} />}
          <span>{id[0].toUpperCase() + id.slice(1)}</span>
        </a>
      ))}
      <MusicToggle playing={musicPlaying} onToggle={onToggleMusic} />
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </nav>
  );
}

function Reveal() {
  const x = useMotionValue(-400), y = useMotionValue(-400), r = useMotionValue(1);
  const sx = useSpring(x, { stiffness: 260, damping: 28 }), sy = useSpring(y, { stiffness: 260, damping: 28 }), sr = useSpring(r, { stiffness: 200, damping: 22 });
  const mask = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, #000 55%, transparent 100%)`;
  const portraitMask = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, transparent 55%, #000 100%), linear-gradient(to bottom, #000 80%, transparent 100%)`;
  const pointerFrame = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => () => cancelAnimationFrame(pointerFrame.current), []);
  const move = event => {
    const target = event.currentTarget;
    pointer.current.x = event.clientX;
    pointer.current.y = event.clientY;
    if (pointerFrame.current !== null) return;
    pointerFrame.current = requestAnimationFrame(() => {
      pointerFrame.current = null;
      const bounds = target.getBoundingClientRect();
      x.set(pointer.current.x - bounds.left);
      y.set(pointer.current.y - bounds.top);
    });
  };
  const glitchTimes = [0, 0.04, 0.08, 0.11, 0.26, 0.29, 0.33, 0.36, 0.51, 0.54, 0.58, 0.62, 0.75, 0.78, 0.82, 0.86, 1];
  const glitchVariants = direction => ({
    rest: { opacity: 0, x: 0, clipPath: "inset(0 0 100% 0)" },
    glitch: {
      opacity: [0, 0.95, 0, 0, 0, 0.8, 0, 0, 0, 1, 0, 0, 0, 0.78, 0, 0, 0],
      x: [0, direction * 16, direction * -11, direction * 5, 0, direction * -13, direction * 11, direction * -6, 0, direction * 18, direction * -12, direction * 8, 0, direction * 10, direction * -7, direction * 3, 0],
      y: [0, 2, -2, 1, 0, -2, 2, -1, 0, 2, -2, 1, 0, -1, 2, -1, 0],
      clipPath: ["inset(0 0 100% 0)", "inset(12% 0 72% 0)", "inset(0 60% 0 0)", "inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(58% 0 20% 0)", "inset(20% 0 55% 0)", "inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(32% 0 48% 0)", "inset(0 0 0 68%)", "inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(70% 0 8% 0)", "inset(24% 58% 28% 0)", "inset(0 0 100% 0)", "inset(0 0 100% 0)"],
      transition: { duration: 3, times: glitchTimes, ease: "linear", repeat: Infinity, repeatType: "loop", repeatDelay: 3 },
    },
  });
  const portraitGlitchVariants = {
    rest: { x: 0, y: 0, rotate: 0, scale: 1 },
    glitch: {
      x: [0, -3, 3, -2, 0, 2, -3, 1, 0, -4, 3, -1, 0, 2, -2, 1, 0],
      y: [0, 1, -1, 2, 0, -1, 2, -1, 0, 2, -2, 1, 0, -1, 1, -1, 0],
      rotate: [0, -0.5, 0.4, 0, 0, 0.5, -0.4, 0, 0, -0.6, 0.5, 0, 0, 0.4, -0.3, 0, 0],
      scale: [1, 1.015, 0.995, 1, 1, 0.99, 1.012, 1, 1, 1.018, 0.99, 1, 1, 0.995, 1.01, 1, 1],
      transition: { duration: 3, times: glitchTimes, ease: "linear", repeat: Infinity, repeatType: "loop", repeatDelay: 3 },
    },
  };
  return (
    <motion.div className="reveal" initial="rest" whileInView="glitch" viewport={{ once: false, amount: 0.35 }}>
      <div className="portrait-stack" onContextMenu={e => e.preventDefault()} onPointerMove={move} onPointerEnter={() => r.set(150)} onPointerLeave={() => r.set(1)}>
        <motion.img loading="lazy" decoding="async" src="/optimized/djpic.webp" alt="Portrait of Deej Aquino" variants={portraitGlitchVariants} style={{ WebkitMaskImage: portraitMask, maskImage: portraitMask, WebkitMaskComposite: "source-in", maskComposite: "intersect" }} />
        <motion.img loading="lazy" decoding="async" src="/optimized/spiderman.webp" alt="" className="layer" style={{ WebkitMaskImage: mask, maskImage: mask }} />
        <motion.img loading="lazy" decoding="async" src="/optimized/djpic.webp" alt="" aria-hidden="true" className="glitch-layer glitch-red" variants={glitchVariants(-1)} />
        <motion.img loading="lazy" decoding="async" src="/optimized/djpic.webp" alt="" aria-hidden="true" className="glitch-layer glitch-cyan" variants={glitchVariants(1)} />
      </div>
    </motion.div>
  );
}

function Folder({ label, n, previews }) {
  return (
    <motion.div className="folder" initial="rest" whileHover="hover" whileTap="hover" animate="rest">
      <div className="sheets">
        {[0, 1, 2].map(i => (
          <motion.i key={i} transition={spring} variants={{ rest: { y: 30, rotate: 0 }, hover: { y: -70 - i * 12, rotate: (i - 1) * 8 } }} />
        ))}
        {previews && previews.map((src, i) => (
            <motion.img loading="lazy" decoding="async" key={src} src={src} alt="" aria-hidden="true" className="folder-preview" transition={spring} variants={{ rest: { y: 30, rotate: 0 }, hover: { y: -70 - i * 12, rotate: (i - 1) * 8 } }} />
        ))}
      </div>
      <div className="front"><b>{n}</b><span>{label}</span></div>
    </motion.div>
  );
}

const About = memo(function About() {
  return (
    <section id="about" className="dark">
      <motion.h2 className="big" initial={{ opacity: 0, y: 80 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>About me</motion.h2>
      <div className="about">
        <div>
          <p className="hi">Hi, I'm</p>
          <h3 className="name"><span>{ME.first}</span>{" "}<span>{ME.last}</span></h3>
          <div className="about-actions">
            <a className="btn" href="/David-Jake-Aquino-CV.pdf" download="David-Jake-Aquino-CV.pdf">Download CV</a>
            <a className="btn" href="#contact">Contact me</a>
          </div>
        </div>
        <Reveal />
        <div>
          <p className="bio">{ME.bio}</p>
          <a className="btn" href="#portfolio">View projects</a>
        </div>
      </div>
      <div className="cols">
        {[["Education", ME.education], ["Experience", ME.experience]].map(([h, rows]) => (
          <div key={h}>
            <h4>{h}</h4>
            {rows.map(([a, b, c, details, logo]) => (
              <motion.div key={a} className={`row${logo ? " has-logo" : ""}`} initial={{ opacity: 0.25 }} whileInView={{ opacity: 1 }} viewport={{ amount: 0.9 }}>
                {logo && <img loading="lazy" decoding="async" className="row-logo" src={logo} alt={`${a} logo`} />}
                <b className="row-name">{a}</b>
                <span>{b}</span><small>{c}</small>
                {details && <ul className="row-details">{details.map(detail => <li key={detail}>{detail}</li>)}</ul>}
              </motion.div>
            ))}
          </div>
        ))}
      </div>
      <div className="skills">
        <h4>Technical skills</h4>
        <div className="skill-tags">{ME.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
        <p className="coursework"><b>Relevant coursework:</b> {ME.coursework.join(" · ")}</p>
      </div>
      <div className="folders">{FOLDERS.map(([l, n, previews]) => <Folder key={l} label={l} n={n} previews={previews} />)}</div>
    </section>
  );
});

const Portfolio = memo(function Portfolio() {
  const [tab, setTab] = useState("Projects");
  const wrap = useRef(), track = useRef();
  useEffect(() => {
    if (window.location.hash !== "#portfolio") return;
    // The portfolio anchor only exists after React mounts. The intro also scales the page.
    const showPortfolio = () => {
      if (window.location.hash === "#portfolio") {
        document.getElementById("portfolio")?.scrollIntoView({ behavior: "instant" });
      }
    };
    const frame = window.requestAnimationFrame(showPortfolio);
    document.addEventListener("splash:done", showPortfolio, { once: true });
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("splash:done", showPortfolio);
    };
  }, []);

  const [lim, setLim] = useState(0);
  const measure = () => {
    if (track.current && wrap.current) {
      setLim(Math.min(0, wrap.current.offsetWidth - track.current.scrollWidth - 8));
    }
  };
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [tab]);
  return (
    <section id="portfolio">
      <header className="portfolio-hero">
        <motion.div
          className="portfolio-heading"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <span className="portfolio-kicker"><i /> MY WORK, 2026</span>
          <h2>Selected <span>work.</span></h2>
          <p>Projects that solve real problems, alongside the certifications earned along the way.</p>
          <div className="portfolio-facts" aria-label="Portfolio contents">
            <div><b>{String(PROJECTS.length).padStart(2, "0")}</b><span>Projects</span></div>
            <div><b>{String(CERTIFICATIONS.length).padStart(2, "0")}</b><span>Certifications</span></div>
          </div>
        </motion.div>
      </header>
      <div className="light">
        <div className="portfolio-controls">
          <div className="tabs" role="group" aria-label="Portfolio categories">
            {FOLDERS.map(([t]) => (
              <button
                key={t}
                type="button"
                aria-pressed={tab === t}
                onClick={() => setTab(t)}
                className={tab === t ? "on" : ""}
              >
                {tab === t && <motion.span layoutId="tab" className="pill" transition={spring} />}
                <span className="tab-label">{t}</span>
                <span className="tab-count">{String(ITEMS[t].length).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
        </div>
        <div ref={wrap} className="car" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={tab} ref={track} className="track" drag="x" onAnimationComplete={measure} dragConstraints={{ left: lim, right: 0 }}
              initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -80 }} transition={{ duration: 0.25 }}>
              {ITEMS[tab].map((item, i) => (
                <motion.article key={item.title} className={item.caseStudy ? "card case-card" : "card"} whileHover={{ y: -8, scale: 1.02 }} whileTap={{ scale: 0.99 }}>
                  <div className={`thumb${item.image ? " thumb-image" : ""}`} style={item.image ? undefined : { background: `linear-gradient(135deg, hsl(${215 + (tab === "Projects" ? i - 1 : i) * 22} 70% 22%), hsl(${240 + (tab === "Projects" ? i - 1 : i) * 22} 80% 55%))` }}>
                    {item.image && <img loading="lazy" decoding="async" src={item.image} draggable={false} alt={item.imageAlt ?? `${item.title} certificate`} />}
                  </div>
                  <h5>{item.title}</h5><p>{item.description}</p><small className="card-type">{item.type}</small>
                  {item.caseStudy && (
                    <a className="case-link" href={item.caseStudy} draggable={false} aria-label="View BAILE case study">
                      View case study <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <section id="contact" className="light contact">
      <div className="panel">
        <h2>Get in touch</h2>
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.p key="ok" className="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>Message sent. I'll reply soon.</motion.p>
          ) : (
            <motion.form key="f" exit={{ opacity: 0, y: -20 }} onSubmit={e => { e.preventDefault(); setSent(true); }}>
              <input required placeholder="Your name" /><input required type="email" placeholder="Email" />
              <textarea required rows="4" placeholder="Message" /><button className="btn">Send message</button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      <div className="panel"><h2>Find me</h2>{ME.socials.map(({ label, href }) => <a key={label} href={href} className="social">{label}</a>)}</div>
    </section>
  );
}

export default function App() {
  const active = useActive();
  const audioRef = useRef(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === "light" ? "light" : "dark");
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = 0.25;
  }, []);
  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("portfolio-theme", nextTheme);
    setTheme(nextTheme);
  };
  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
      setMusicPlaying(false);
      setMusicError("");
      return;
    }
    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicError("");
    } catch (error) {
      console.error("Unable to play /music/ohyeah.mp3.", error);
      setMusicPlaying(false);
      setMusicError("Unable to play public/music/ohyeah.mp3. Check that the audio file is valid.");
    }
  };
  return (
    <>
      <audio ref={audioRef} src="/music/ohyeah.mp3" preload="none" loop />
      {musicError && <p className="music-error" role="status">{musicError}</p>}
      <div id="page">
        <Nav active={active} theme={theme} onToggleTheme={toggleTheme} musicPlaying={musicPlaying} onToggleMusic={toggleMusic} />
        <MovableId theme={theme} onToggleTheme={toggleTheme} musicPlaying={musicPlaying} onToggleMusic={toggleMusic} />
        <About /><Portfolio /><Contact />
      </div>
      <PortfolioChatbot profile={ME} projects={PROJECTS} certifications={CERTIFICATIONS} />
      <SplashScreen />
    </>
  );
}
