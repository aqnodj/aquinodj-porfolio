import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";

/* ---- EDIT YOUR CONTENT HERE ---- */
const ME = {
  first: "David Jake M.", last: "Aquino",
  bio: "I’m an Information Technology graduate who enjoys turning real-world needs into useful digital solutions. I build full-stack applications for community services, inventory management, e-commerce, and attendance tracking, with a focus on practical features and straightforward user experiences.",
  education: [
    ["National University Lipa", "B.S. Information Technology, Major in Mobile and Web Application", "July 2026", null, "/nulogo.png"],
    ["Batangas College of Arts and Sciences Inc.", "Senior High School, STEM Strand", "June 2020", null, "/bcaslogo.png"],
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
      "/lgulogo.png",
    ],
    [
      "SPES – Special Program for Employment of Students",
      "Document & Administrative Support",
      "May – Jun 2025",
      [
        "Printed, sorted, and organized official documents.",
        "Handled filing, document preparation, and general administrative support.",
      ],
      "/lgulogo.png",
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
    title: "Lumanglipa Smartcity System",
    type: "Capstone Project",
    description: "Laravel barangay management platform with resident services, document processing, Barangay ID verification, role-based access, and an AI chatbot.",
  },
  {
    title: "ICT Inventory Management System",
    type: "Full-Stack Developer",
    description: "Inventory system with frontend, backend, database integration, and CRUD tools for tracking ICT equipment.",
  },
  {
    title: "RedStore — Shoe Store E-Commerce Website",
    type: "E-Commerce Website",
    description: "Responsive online store with product catalog, shopping cart, checkout, Stripe payments, and database management.",
  },
  {
    title: "Attendance Management System with Face Recognition",
    type: "Web Application",
    description: "Web-based attendance system using a cloud facial-recognition API for identity verification.",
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
const NAV = ["home", "about", "portfolio", "contact"];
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

function Nav({ active }) {
  return (
    <nav className="nav">
      {NAV.map(id => (
        <a key={id} href={"#" + id} className={active === id ? "on" : ""}>
          {active === id && <motion.span layoutId="pill" className="pill" transition={spring} />}
          <span>{id[0].toUpperCase() + id.slice(1)}</span>
        </a>
      ))}
    </nav>
  );
}

function Hero() {
  const ref = useRef();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const titleScale = useTransform(p, [0, 1], [1, 2.2]);
  const titleY = useTransform(p, [0, 1], ["0%", "-30%"]);
  const clickFog = useMotionValue(1);
  const smoothClickFog = useSpring(clickFog, { stiffness: 24, damping: 22 });
  const scrollFog = useTransform(p, [0, 0.28], [1, 0]);
  const fogOpacity = useTransform([scrollFog, smoothClickFog], ([scrollOpacity, clickOpacity]) => scrollOpacity * clickOpacity);
  const fade = useTransform(p, [0.55, 1], [0, 1]);
  return (
    <section id="home" ref={ref} className="hero">
      <div className="sticky" onClick={() => clickFog.set(0)}>
        <div className="sky" />
        <motion.div className="fog-layers" style={{ opacity: fogOpacity }} aria-hidden="true">
          <div className="fog-layer fog-layer-back" />
          <div className="fog-layer fog-layer-mid" />
          <div className="fog-layer fog-layer-front" />
        </motion.div>
        <motion.h1 style={{ scale: titleScale, y: titleY }}>Welcome to My Portfolio</motion.h1>
        <motion.button className="fog-hint" style={{ opacity: fogOpacity }} type="button">
          Scroll or click to clear the fog
        </motion.button>
        <motion.div className="fadeout" style={{ opacity: fade }} />
      </div>
    </section>
  );
}

function Reveal() {
  const x = useMotionValue(-400), y = useMotionValue(-400), r = useMotionValue(1);
  const sx = useSpring(x, { stiffness: 260, damping: 28 }), sy = useSpring(y, { stiffness: 260, damping: 28 }), sr = useSpring(r, { stiffness: 200, damping: 22 });
  const mask = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, #000 55%, transparent 100%)`;
  const move = e => { const b = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - b.left); y.set(e.clientY - b.top); };
  const glitchTimes = [0, 0.04, 0.08, 0.11, 0.26, 0.29, 0.33, 0.36, 0.51, 0.54, 0.58, 0.62, 0.75, 0.78, 0.82, 0.86, 1];
  const glitchVariants = direction => ({
    rest: { opacity: 0, x: 0, clipPath: "inset(0 0 100% 0)" },
    glitch: {
      opacity: [0, 0.95, 0, 0, 0, 0.8, 0, 0, 0, 1, 0, 0, 0, 0.78, 0, 0, 0],
      x: [0, direction * 16, direction * -11, direction * 5, 0, direction * -13, direction * 11, direction * -6, 0, direction * 18, direction * -12, direction * 8, 0, direction * 10, direction * -7, direction * 3, 0],
      y: [0, 2, -2, 1, 0, -2, 2, -1, 0, 2, -2, 1, 0, -1, 2, -1, 0],
      clipPath: ["inset(0 0 100% 0)", "inset(12% 0 72% 0)", "inset(0 60% 0 0)", "inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(58% 0 20% 0)", "inset(20% 0 55% 0)", "inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(32% 0 48% 0)", "inset(0 0 0 68%)", "inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(70% 0 8% 0)", "inset(24% 58% 28% 0)", "inset(0 0 100% 0)", "inset(0 0 100% 0)"],
      transition: { duration: 3, times: glitchTimes, ease: "linear" },
    },
  });
  const portraitGlitchVariants = {
    rest: { x: 0, y: 0, rotate: 0, scale: 1 },
    glitch: {
      x: [0, -3, 3, -2, 0, 2, -3, 1, 0, -4, 3, -1, 0, 2, -2, 1, 0],
      y: [0, 1, -1, 2, 0, -1, 2, -1, 0, 2, -2, 1, 0, -1, 1, -1, 0],
      rotate: [0, -0.5, 0.4, 0, 0, 0.5, -0.4, 0, 0, -0.6, 0.5, 0, 0, 0.4, -0.3, 0, 0],
      scale: [1, 1.015, 0.995, 1, 1, 0.99, 1.012, 1, 1, 1.018, 0.99, 1, 1, 0.995, 1.01, 1, 1],
      transition: { duration: 3, times: glitchTimes, ease: "linear" },
    },
  };
  const scanlineVariants = {
    rest: { opacity: 0 },
    glitch: {
      opacity: [0, 0.55, 0, 0, 0, 0.4, 0, 0, 0, 0.65, 0, 0, 0, 0.35, 0, 0, 0],
      transition: { duration: 3, times: glitchTimes, ease: "linear" },
    },
  };
  return (
    <motion.div className="reveal" initial="rest" whileInView="glitch" viewport={{ once: true, amount: 0.35 }} onPointerMove={move} onPointerEnter={() => r.set(150)} onPointerLeave={() => r.set(1)}>
      <motion.img src="/djpic.png" alt="Portrait" variants={portraitGlitchVariants} />
      <motion.img src="/spiderman.jpg" alt="" className="layer" style={{ WebkitMaskImage: mask, maskImage: mask }} />
      <motion.img src="/djpic.png" alt="" aria-hidden="true" className="glitch-layer glitch-red" variants={glitchVariants(-1)} />
      <motion.img src="/djpic.png" alt="" aria-hidden="true" className="glitch-layer glitch-cyan" variants={glitchVariants(1)} />
      <motion.div className="glitch-scanlines" aria-hidden="true" variants={scanlineVariants} />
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
            <motion.img key={src} src={src} alt="" aria-hidden="true" className="folder-preview" transition={spring} variants={{ rest: { y: 30, rotate: 0 }, hover: { y: -70 - i * 12, rotate: (i - 1) * 8 } }} />
        ))}
      </div>
      <div className="front"><b>{n}</b><span>{label}</span></div>
    </motion.div>
  );
}

function About() {
  return (
    <section id="about" className="dark">
      <motion.h2 className="big" initial={{ opacity: 0, y: 80 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>About me</motion.h2>
      <div className="about">
        <div>
          <p className="hi">Hi, I'm</p>
          <h3 className="name">{ME.first}<br />{ME.last}</h3>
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
                {logo && <img className="row-logo" src={logo} alt={`${a} logo`} />}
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
}

function Portfolio() {
  const [tab, setTab] = useState("Projects");
  const wrap = useRef(), track = useRef(), head = useRef();
  const [lim, setLim] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: head, offset: ["start end", "end start"] });
  const x = useTransform(p, [0, 1], ["35%", "-45%"]);
  useEffect(() => {
    const f = () => setLim(Math.min(0, wrap.current.offsetWidth - track.current.scrollWidth - 8));
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, [tab]);
  return (
    <section id="portfolio">
      <div ref={head} className="marquee"><motion.h2 style={{ x }}>Portfolio</motion.h2></div>
      <div className="light">
        <div className="tabs">
          {FOLDERS.map(([t]) => (
            <button key={t} onClick={() => setTab(t)} className={tab === t ? "on" : ""}>
              {tab === t && <motion.span layoutId="tab" className="pill" transition={spring} />}<span>{t}</span>
            </button>
          ))}
        </div>
        <div ref={wrap} className="car">
          <AnimatePresence mode="wait">
            <motion.div key={tab} ref={track} className="track" drag="x" dragConstraints={{ left: lim, right: 0 }}
              initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -80 }} transition={{ duration: 0.25 }}>
              {ITEMS[tab].map((item, i) => (
                <motion.article key={item.title} className="card" whileHover={{ y: -8 }}>
                  <div className={`thumb${item.image ? " thumb-image" : ""}`} style={item.image ? undefined : { background: `linear-gradient(135deg, hsl(${215 + i * 22} 70% 22%), hsl(${240 + i * 22} 80% 55%))` }}>
                    {item.image && <img src={item.image} alt={`${item.title} certificate`} />}
                  </div>
                  <h5>{item.title}</h5><p>{item.description}</p><small className="card-type">{item.type}</small>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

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
  return (<><Nav active={active} /><Hero /><About /><Portfolio /><Contact /></>);
}
