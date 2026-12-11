import { motion } from "framer-motion";

const rise = { hidden: { y: "110%" }, show: i => ({ y: 0, transition: { delay: 0.15 + i * 0.12, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] } }) };
const fade = { hidden: { opacity: 0, y: 16 }, show: d => ({ opacity: 1, y: 0, transition: { delay: d, duration: 0.7 } }) };

export default function Hero({ children }) {
  return (
    <section id="home" className="hero">
      <div className="hero-copy">
        <motion.p className="role" variants={fade} custom={0.05} initial="hidden" animate="show">
          BSIT graduate, National University Lipa
        </motion.p>
        <h1>
          {["David Jake", "Aquino"].map((t, i) => (
            <span className="mask" key={t}><motion.span custom={i} variants={rise} initial="hidden" animate="show">{t}</motion.span></span>
          ))}
        </h1>
        <motion.p className="sub" variants={fade} custom={0.6} initial="hidden" animate="show">
          I build software, and off the screen I play basketball and guitar.
        </motion.p>
        <motion.div className="actions" variants={fade} custom={0.75} initial="hidden" animate="show">
          <a className="btn" href="#portfolio">View projects</a>
          <a className="btn ghost" href="#contact">Get in touch</a>
        </motion.div>
      </div>
      <motion.div className="hero-art" variants={fade} custom={0.4} initial="hidden" animate="show">
        {children}
        <p className="hint">Move your cursor over the portrait</p>
      </motion.div>
    </section>
  );
}
