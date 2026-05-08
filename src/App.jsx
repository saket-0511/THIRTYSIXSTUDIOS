import { useEffect, useRef, useState } from "react";
import Canvas from "./Canvas";
import data from "./data";
import LocomotiveScroll from "locomotive-scroll";

// Ambient sound using Web Audio API
function createAmbientSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.7, ctx.currentTime);
  master.connect(ctx.destination);

  const drone1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  drone1.type = "sine"; drone1.frequency.setValueAtTime(55, ctx.currentTime);
  g1.gain.setValueAtTime(0.12, ctx.currentTime);
  drone1.connect(g1); g1.connect(master); drone1.start();

  const drone2 = ctx.createOscillator();
  const g2 = ctx.createGain();
  drone2.type = "sine"; drone2.frequency.setValueAtTime(110, ctx.currentTime);
  g2.gain.setValueAtTime(0.07, ctx.currentTime);
  drone2.connect(g2); g2.connect(master); drone2.start();

  const shimmer = ctx.createOscillator();
  const gs = ctx.createGain();
  shimmer.type = "triangle"; shimmer.frequency.setValueAtTime(440, ctx.currentTime);
  gs.gain.setValueAtTime(0, ctx.currentTime);
  gs.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 4);
  shimmer.connect(gs); gs.connect(master); shimmer.start();

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.setValueAtTime(0.3, ctx.currentTime);
  lfoGain.gain.setValueAtTime(8, ctx.currentTime);
  lfo.connect(lfoGain); lfoGain.connect(shimmer.frequency); lfo.start();

  const bufferSize = ctx.sampleRate * 4;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) noiseData[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer; noise.loop = true;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = "lowpass"; noiseFilter.frequency.setValueAtTime(180, ctx.currentTime);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.04, ctx.currentTime);
  noise.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(master); noise.start();

  return {
    ctx, master,
    fadeOut: () => master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5),
    stop: () => {
      try { drone1.stop(); drone2.stop(); shimmer.stop(); lfo.stop(); noise.stop(); ctx.close(); } catch (_) {}
    },
  };
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "", type: "project" });
  const [formStatus, setFormStatus] = useState("idle");
  const soundRef = useRef(null);

  useEffect(() => {
    const locomotiveScroll = new LocomotiveScroll();
    return () => locomotiveScroll.destroy();
  }, []);

  useEffect(() => {
    return () => { if (soundRef.current) soundRef.current.stop(); };
  }, []);

  const toggleSound = () => {
    if (!soundOn) {
      soundRef.current = createAmbientSound();
      setSoundOn(true);
    } else {
      soundRef.current.fadeOut();
      setTimeout(() => { soundRef.current.stop(); soundRef.current = null; }, 1600);
      setSoundOn(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormStatus("sending");
    setTimeout(() => setFormStatus("sent"), 2000);
  };

  return (
    <>
      {/* ── NAVBAR ── */}
      <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-5">
        <a href="#" className="text-white text-sm font-medium tracking-tight">
          Thirtysixstudio
        </a>
        <div className="hidden md:flex gap-8 items-center">
          {["What we do", "Who we are", "How we give back", "Talk to us"].map((link, i) => (
            <a key={i} href={`#${link.toLowerCase().replace(/ /g, "-")}`}
              className="text-white text-xs tracking-widest uppercase hover:opacity-50 transition-opacity">
              {link}
            </a>
          ))}
        </div>
        <button className="md:hidden text-white text-xs tracking-widest uppercase"
          onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-zinc-900 flex flex-col justify-center items-center gap-8">
          {["What we do", "Who we are", "How we give back", "Talk to us"].map((link, i) => (
            <a key={i} href={`#${link.toLowerCase().replace(/ /g, "-")}`}
              className="text-white text-2xl tracking-tight"
              onClick={() => setMenuOpen(false)}>{link}</a>
          ))}
        </div>
      )}

      {/* ── HERO SECTION — relative container so canvases position inside it ── */}
      <section
        className="w-full bg-zinc-900 flex flex-col justify-between pt-24 pb-0 overflow-hidden"
        style={{ position: "relative", minHeight: "100vh" }}
      >
        {/* Peppers — absolute inside this section, always visible */}
        {data[0].map((canvasDets, index) => (
          <Canvas key={index} details={canvasDets} />
        ))}

        {/* Hero text — sits on top with z-index */}
        <div className="px-6 md:px-12 mt-16 max-w-2xl" style={{ position: "relative", zIndex: 10 }}>
          <button
            onClick={toggleSound}
            className="text-[10px] text-white tracking-[0.3em] uppercase mb-8 opacity-60 hover:opacity-100 transition-opacity flex items-center gap-2"
          >
            <span
              className="inline-block w-2 h-2 rounded-full border border-white"
              style={{ background: soundOn ? "#cdea68" : "transparent" }}
            />
            {soundOn ? "SOUND ON — CLICK TO MUTE" : "TAP FOR SOUND"}
          </button>

          <h2 className="text-white text-2xl md:text-4xl font-light leading-snug tracking-tight">
            At Thirtysixstudio, we build digital assets and immersive experiences for purposeful brands.
          </h2>
          <p className="text-white text-sm font-light mt-6 leading-relaxed opacity-60 max-w-md">
            We&apos;re a boutique production studio focused on design, animation, and technology, constantly rethinking what digital craft can do for present-day ads and campaigns.
          </p>
          <p className="text-white text-xs tracking-widest uppercase mt-8 opacity-50">Scroll</p>
        </div>

        {/* Marquee */}
        <div className="w-full overflow-hidden border-t border-white border-opacity-10 py-3"
          style={{ position: "relative", zIndex: 10 }}>
          <div className="marquee-track">
            <span className="text-white text-xs tracking-[0.3em] uppercase opacity-40 mx-8">
              THIRTYSIXSTUDIO — FOR ALL THINGS DIGITAL PRODUCTION — THIRTYSIXSTUDIO — FOR ALL THINGS DIGITAL PRODUCTION — THIRTYSIXSTUDIO — FOR ALL THINGS DIGITAL PRODUCTION — THIRTYSIXSTUDIO — FOR ALL THINGS DIGITAL PRODUCTION —&nbsp;
            </span>
          </div>
        </div>

        {/* Big heading */}
        <div className="px-4 md:px-8" style={{ position: "relative", zIndex: 10 }}>
          <h1
            className="text-[#FFFCE1] font-normal tracking-tighter leading-none cursor-default select-none"
            style={{ fontSize: "clamp(5rem, 16vw, 14rem)" }}
          >
            Thirtysixstudio
          </h1>
        </div>
      </section>

      {/* ── SECTION 2: WHAT WE DO ── */}
      <section id="what-we-do" className="w-full bg-[#cdea68] rounded-tl-3xl rounded-tr-3xl text-black pt-24 pb-32 px-6 md:px-16">
        <p className="text-xs tracking-[0.3em] uppercase opacity-60 mb-6">01 What we do</p>
        <h2 className="text-3xl md:text-5xl font-medium tracking-tight leading-tight max-w-3xl">
          We aim to elevate digital production in the advertising space, bringing your ideas to life.
        </h2>
        <p className="mt-8 text-sm leading-relaxed opacity-70 max-w-xl">
          As a contemporary studio, we use cutting-edge design practices and the latest technologies to deliver current digital work.
        </p>
        <p className="mt-4 text-sm leading-relaxed opacity-70 max-w-xl">
          Our commitment to innovation and simplicity, paired with our agile approach, ensures your journey with us is smooth and enjoyable from start to finish.
        </p>
        <div className="mt-20">
          <p className="text-xs tracking-[0.3em] uppercase opacity-60 mb-10">Our Services</p>
          <h3 className="text-xl md:text-3xl font-medium max-w-2xl leading-snug mb-16">
            We provide you with captivating design, interactive animations, reliable code, and immaculate project coordination.
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 border-t border-black border-opacity-20 pt-10">
            {[
              { title: "Creative", items: ["Art direction", "Creative direction"] },
              { title: "Design", items: ["Digital Design", "UX/UI Design", "Web Design", "Graphic Design", "3D Design", "Interactive Design", "Illustration Design", "Brand Design"] },
              { title: "Animation", items: ["2D Animation", "3D Animation", "Motion Graphics", "Experimental Animation", "Typography Animation"] },
              { title: "Technology", items: ["Development", "Implementation", "Creative Coding", "Prototyping", "Quality Assurance", "Testing"] },
              { title: "Project Delivery", items: ["Production Strategy", "Project Management", "Team Direction"] },
            ].map((col, i) => (
              <div key={i}>
                <p className="text-xs tracking-widest uppercase opacity-50 mb-4">{col.title}</p>
                <ul className="space-y-2">
                  {col.items.map((item, j) => <li key={j} className="text-sm opacity-80">{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-20 border-t border-black border-opacity-20 pt-10">
          <p className="text-sm opacity-70 max-w-lg leading-relaxed">
            Got a project in mind? Drop us a line at{" "}
            <a href="mailto:hello@thirtysixstudio.com" className="underline">hello@thirtysixstudio.com</a>{" "}
            or use the form below.
          </p>
          <a href="#talk-to-us" className="inline-block mt-8 px-8 py-3 border border-black text-xs tracking-widest uppercase hover:bg-black hover:text-[#cdea68] transition-colors">
            Talk to us
          </a>
        </div>
      </section>

      {/* ── SECTION 3: WHO WE ARE ── */}
      <section id="who-we-are" className="w-full bg-zinc-900 text-white pt-24 pb-32 px-6 md:px-16">
        <p className="text-xs tracking-[0.3em] uppercase opacity-40 mb-6">02 Who we are</p>
        <h2 className="text-3xl md:text-5xl font-light tracking-tight leading-tight max-w-3xl">
          Our vision is to refine digital production while creating social impact and opportunity.
        </h2>
        <div className="grid md:grid-cols-3 gap-12 mt-20 border-t border-white border-opacity-10 pt-12">
          {[
            { title: "Agile", desc: "We live and breathe efficiency and are not limited by geography. Local to Amsterdam with hubs in London, Paris, Johannesburg, New York, and beyond, we curate the right team for each project and get moving swiftly." },
            { title: "Innovative", desc: "We use carefully crafted digital processes and new technology to ensure our initiatives run smoothly, allowing our lean and international team to focus on what matters and maximize momentum and opportunity." },
            { title: "Cultured", desc: "We are progressive and community-focused and don't believe in maintaining the status quo or sticking to outdated ways. Our people reflect today's realities and stay connected to culture." },
          ].map((item, i) => (
            <div key={i}>
              <h3 className="text-xl font-medium mb-4">{item.title}</h3>
              <p className="text-sm leading-relaxed opacity-60">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-20 border-t border-white border-opacity-10 pt-12 max-w-2xl">
          <h3 className="text-2xl md:text-3xl font-light leading-snug mb-6">
            Our studio represents today&apos;s modern world: progressive, inclusive, and socially engaged.
          </h3>
          <p className="text-sm leading-relaxed opacity-60">
            Thirtysixstudio was founded by Gita Jagessar, a queer person of color and seasoned production director from Amsterdam. With over 13 years of experience in digital advertising, Gita has worked with renowned global brands such as Netflix, Converse, Travis Scott, Ben &amp; Jerry&apos;s, Adidas, Cash App, and many more.
          </p>
          <a href="https://www.gitajagessar.com/" target="_blank" rel="noreferrer"
            className="inline-block mt-8 text-xs tracking-widest uppercase underline opacity-60 hover:opacity-100 transition-opacity">
            Learn More
          </a>
        </div>
      </section>

      {/* ── SECTION 4: HOW WE GIVE BACK ── */}
      <section id="how-we-give-back" className="w-full bg-[#cdea68] text-black rounded-tl-3xl rounded-tr-3xl pt-24 pb-32 px-6 md:px-16">
        <p className="text-xs tracking-[0.3em] uppercase opacity-60 mb-6">03 How we give back</p>
        <h2 className="text-2xl md:text-4xl font-medium tracking-tight leading-snug max-w-3xl">
          At Thirtysixstudio, we recognize that our industry can perpetuate harm. We believe we have to try and reverse some of these imbalances. That&apos;s why we&apos;re launching SS36, our local social sustainability hub.
        </h2>
        <p className="mt-10 text-sm leading-relaxed opacity-70 max-w-xl">
          Through SS36, we reinvest some of our revenue and expertise into the communities that shape the culture and trends our field so heavily relies on.
        </p>
        <p className="mt-4 text-sm leading-relaxed opacity-70 max-w-xl">
          Our SS36 work includes community-centric projects for local marginalized groups, as well as career initiatives for marginalized industry talent.
        </p>
        <a href="#talk-to-us" className="inline-block mt-10 px-8 py-3 border border-black text-xs tracking-widest uppercase hover:bg-black hover:text-[#cdea68] transition-colors">
          Get in touch
        </a>
      </section>

      {/* ── SECTION 5: TALK TO US ── */}
      <section id="talk-to-us" className="w-full bg-zinc-900 text-white pt-24 pb-32 px-6 md:px-16">
        <p className="text-xs tracking-[0.3em] uppercase opacity-40 mb-6">04 Talk to us</p>
        <div className="grid md:grid-cols-2 gap-20">
          <div>
            <p className="text-xs tracking-widest uppercase opacity-40 mb-4">Talent</p>
            <h2 className="text-2xl md:text-4xl font-light leading-snug mb-6">Thirtysixstudio is seeking talented collaborators.</h2>
            <p className="text-sm leading-relaxed opacity-60 mb-8">If you are a multi-talented individual with exceptional communication skills, eager to elevate your digital craft together with us, we want to hear from you.</p>
            <p className="text-xs tracking-widest uppercase opacity-40 mb-4">Roles Open</p>
            <ul className="space-y-1 text-sm opacity-70">
              {["Project Managers", "Digital Producers", "Designers", "Illustrators", "Animators", "3D Artists", "Motion Designers", "Developers and Coders", "Creative Technologists", "Sound Engineers"].map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase opacity-40 mb-4">Clients</p>
            <h2 className="text-2xl md:text-3xl font-light leading-snug mb-6">Ready to get your project off the ground?</h2>
            <p className="text-sm leading-relaxed opacity-60 mb-10">
              We&apos;re currently accepting new clients. Get in touch at{" "}
              <a href="mailto:hello@thirtysixstudio.com" className="underline">hello@thirtysixstudio.com</a>{" "}
              or fill out the form below.
            </p>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-wrap gap-6 text-sm">
                {[{ value: "project", label: "Talk about a project" }, { value: "team", label: "Become part of the team" }, { value: "other", label: "Something else" }].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer opacity-70 hover:opacity-100">
                    <input type="radio" name="type" value={opt.value}
                      checked={formData.type === opt.value}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="accent-[#cdea68]" />
                    {opt.label}
                  </label>
                ))}
              </div>
              <input type="text" placeholder="Your name" value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-transparent border-b border-white border-opacity-20 py-3 text-sm outline-none placeholder-white placeholder-opacity-30 focus:border-opacity-60 transition-all" required />
              <input type="email" placeholder="Your email" value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-transparent border-b border-white border-opacity-20 py-3 text-sm outline-none placeholder-white placeholder-opacity-30 focus:border-opacity-60 transition-all" required />
              <textarea placeholder="Your message" rows={4} value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full bg-transparent border-b border-white border-opacity-20 py-3 text-sm outline-none placeholder-white placeholder-opacity-30 focus:border-opacity-60 transition-all resize-none" required />
              <button type="submit" disabled={formStatus !== "idle"}
                className="px-10 py-3 border border-white text-xs tracking-widest uppercase hover:bg-white hover:text-zinc-900 transition-colors disabled:opacity-50">
                {formStatus === "idle" ? "Send" : formStatus === "sending" ? "Sending..." : "Message Sent!"}
              </button>
              {formStatus === "sent" && <p className="text-sm opacity-60">Thank you! We will get back to you shortly.</p>}
            </form>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-zinc-900 text-white px-6 md:px-16 py-16 border-t border-white border-opacity-10">
        <div className="flex flex-col md:flex-row justify-between gap-10">
          <div>
            <p className="text-lg font-medium mb-4">Thirtysixstudio</p>
            <p className="text-xs opacity-40 leading-relaxed max-w-xs">Thirtysixstudio is registered with the Dutch Chamber of Commerce under registration number KVK 90310152.</p>
          </div>
          <div className="text-xs opacity-50 space-y-2">
            <p><a href="mailto:hello@thirtysixstudio.com" className="hover:opacity-100 transition-opacity">hello@thirtysixstudio.com</a></p>
            <p>Amsterdam and worldwide</p>
          </div>
          <div className="flex gap-6 text-xs opacity-50">
            <a href="https://www.linkedin.com/company/thirtysixstudio" target="_blank" rel="noreferrer" className="hover:opacity-100 uppercase tracking-widest">Linkedin</a>
            <a href="https://www.instagram.com/thirtysixstudio.ams" target="_blank" rel="noreferrer" className="hover:opacity-100 uppercase tracking-widest">Instagram</a>
          </div>
        </div>
        <div className="mt-16 flex flex-col md:flex-row justify-between gap-4 border-t border-white border-opacity-10 pt-8 text-xs opacity-40">
          <p>All Rights Reserved © 2025, Thirtysixstudio</p>
          <a href="#" className="hover:opacity-80 uppercase tracking-widest">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

export default App;
