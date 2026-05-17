import { useState, useEffect, useRef, useCallback } from "react";

const NAV_LINKS = ["Home","Services","Shop","Custom Quotes","Portfolio","About","Contact"];

const SERVICES = [
  {
    icon: "⬡",
    title: "CAD Design",
    color: "#00d4ff",
    items: ["Custom modeling","Product design","Reverse engineering","Prototype design"],
    desc: "Precision digital engineering from concept to file-ready geometry."
  },
  {
    icon: "◈",
    title: "3D Printing",
    color: "#7c3aed",
    items: ["Functional parts","Prototypes","Decorative prints","Multi-material options"],
    desc: "Layer-by-layer manufacturing with materials engineered for every use case."
  },
  {
    icon: "◎",
    title: "Digital Files",
    color: "#10b981",
    items: ["STL files","Fusion 360 (F3D)","Downloadable assets","CAD packs"],
    desc: "Instant-access design libraries for makers, engineers, and creators."
  },
  {
    icon: "◆",
    title: "Custom Ideas",
    color: "#f59e0b",
    items: ["Napkin sketch to model","Concept development","Invention prototyping","End-to-end product"],
    desc: "Have an idea? Turn your concept into a finished, physical reality."
  }
];

const SHOP_FILES = [
  { name: "Parametric Gear Set", type: "STL", price: "$4.99", tag: "Mechanical" },
  { name: "Modular Enclosure Kit", type: "F3D", price: "$9.99", tag: "Electronics" },
  { name: "Ergonomic Tool Handle", type: "STL", price: "$2.99", tag: "Tools" },
  { name: "Cable Management System", type: "F3D", price: "$7.99", tag: "Organization" },
  { name: "Articulated Robot Arm", type: "STL", price: "$14.99", tag: "Robotics" },
  { name: "Aerospace Bracket Bundle", type: "CAD Pack", price: "$24.99", tag: "Engineering" },
];

const SHOP_PRODUCTS = [
  { name: "Mechanical Spider Display", price: "$38.00", tag: "Decor" },
  { name: "Custom Phone Stand", price: "$12.00", tag: "Functional" },
  { name: "Precision Calibration Cube", price: "$8.00", tag: "Tools" },
  { name: "Steampunk Gear Clock", price: "$55.00", tag: "Decor" },
  { name: "RC Car Chassis Kit", price: "$42.00", tag: "Mechanical" },
  { name: "Wall-Mount Tool Organizer", price: "$28.00", tag: "Functional" },
];

const PORTFOLIO = [
  { title: "Aerospace Bracket", cat: "CAD Render", color: "#00d4ff" },
  { title: "Prototype Housing", cat: "Finished Print", color: "#7c3aed" },
  { title: "Gear Assembly", cat: "CAD Render", color: "#10b981" },
  { title: "Medical Fixture", cat: "Before/After", color: "#f59e0b" },
  { title: "Consumer Product", cat: "Finished Print", color: "#e11d48" },
  { title: "Industrial Clamp", cat: "CAD Render", color: "#00d4ff" },
  { title: "RC Chassis Frame", cat: "Finished Print", color: "#7c3aed" },
  { title: "Structural Joint", cat: "Before/After", color: "#10b981" },
  { title: "Robotic Gripper", cat: "CAD Render", color: "#f59e0b" },
];

const TESTIMONIALS = [
  { name: "Marcus T.", role: "Mechanical Engineer", text: "Turned my rough sketch into a production-ready prototype in 3 days. Precision was incredible.", stars: 5 },
  { name: "Aisha K.", role: "Product Designer", text: "The F3D files are parametric gold. Saved me 20+ hours on a client project.", stars: 5 },
  { name: "Derek R.", role: "Hobbyist Maker", text: "Best quality prints I've ever ordered. The surface finish rivals injection molding.", stars: 5 },
];

const FAQ = [
  { q: "What file formats do you accept?", a: "We accept STL, OBJ, STEP, F3D, SolidWorks, and even rough sketches or photos." },
  { q: "How long does a custom order take?", a: "CAD design typically 2-5 business days. Printing 1-3 days. Rush options available." },
  { q: "What materials do you offer?", a: "PLA, PETG, ABS, ASA, TPU, Nylon, Resin (standard & engineering grade), and more." },
  { q: "Can I request design revisions?", a: "Yes — all custom CAD orders include up to 3 rounds of revisions." },
  { q: "Do you ship internationally?", a: "We ship worldwide. Physical products and digital files delivered globally." },
];

function WireframeCanvas() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H;

    const resize = () => {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Cube geometry
    function projectPoint(x, y, z, rx, ry, rz, scale, cx, cy) {
      let [nx, ny, nz] = [x, y, z];
      // rotate X
      let ty = ny * Math.cos(rx) - nz * Math.sin(rx);
      let tz = ny * Math.sin(rx) + nz * Math.cos(rx);
      [ny, nz] = [ty, tz];
      // rotate Y
      let tx = nx * Math.cos(ry) + nz * Math.sin(ry);
      tz = -nx * Math.sin(ry) + nz * Math.cos(ry);
      [nx, nz] = [tx, tz];
      // rotate Z
      tx = nx * Math.cos(rz) - ny * Math.sin(rz);
      ty = nx * Math.sin(rz) + ny * Math.cos(rz);
      [nx, ny] = [tx, ty];
      const fov = 4;
      const pz = fov / (fov + nz);
      return [cx + nx * scale * pz, cy + ny * scale * pz];
    }

    const cubeVerts = [
      [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
      [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]
    ];
    const cubeEdges = [
      [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];

    function drawGear(ctx, cx, cy, t, outerR, innerR, teeth, color) {
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const angle = (i / (teeth * 2)) * Math.PI * 2 + t;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
      // inner circle
      ctx.beginPath();
      ctx.arc(cx, cy, innerR * 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }

    function drawGrid(ctx, t) {
      const spacing = 60;
      ctx.strokeStyle = "rgba(0, 212, 255, 0.04)";
      ctx.lineWidth = 0.5;
      const offsetX = (t * 15) % spacing;
      const offsetY = (t * 8) % spacing;
      for (let x = -spacing + offsetX; x < W + spacing; x += spacing) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = -spacing + offsetY; y < H + spacing; y += spacing) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    }

    function drawParticles(ctx, t, particles) {
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        const alpha = 0.3 + 0.2 * Math.sin(t * 2 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.fill();
      });
    }

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * 2000,
      y: Math.random() * 1000,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 0.5,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.5 ? "0, 212, 255" : "124, 58, 237"
    }));

    const draw = () => {
      tRef.current += 0.005;
      const t = tRef.current;
      ctx.clearRect(0, 0, W, H);

      drawGrid(ctx, t);
      drawParticles(ctx, t, particles);

      // Main rotating wireframe cube
      const cx = W * 0.5, cy = H * 0.45;
      const scale = Math.min(W, H) * 0.14;
      ctx.strokeStyle = "rgba(0, 212, 255, 0.5)";
      ctx.lineWidth = 1.2;
      cubeEdges.forEach(([a, b]) => {
        const [x1, y1] = projectPoint(...cubeVerts[a], t * 0.4, t * 0.6, t * 0.2, scale, cx, cy);
        const [x2, y2] = projectPoint(...cubeVerts[b], t * 0.4, t * 0.6, t * 0.2, scale, cx, cy);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      });

      // Inner smaller cube
      ctx.strokeStyle = "rgba(124, 58, 237, 0.4)";
      ctx.lineWidth = 0.8;
      const sc2 = scale * 0.55;
      cubeEdges.forEach(([a, b]) => {
        const [x1, y1] = projectPoint(...cubeVerts[a], -t * 0.5, t * 0.3, -t * 0.4, sc2, cx, cy);
        const [x2, y2] = projectPoint(...cubeVerts[b], -t * 0.5, t * 0.3, -t * 0.4, sc2, cx, cy);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      });

      // Corner gears
      if (W > 600) {
        drawGear(ctx, 80, 80, t, 38, 28, 10, "rgba(0,212,255,0.2)");
        drawGear(ctx, W - 80, 80, -t * 1.2, 30, 22, 8, "rgba(124,58,237,0.2)");
        drawGear(ctx, W - 80, H - 80, t * 0.9, 35, 25, 9, "rgba(16,185,129,0.2)");
      }

      // Scanning line
      const scanY = ((t * 80) % (H * 1.4)) - H * 0.2;
      const grad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      grad.addColorStop(0, "rgba(0,212,255,0)");
      grad.addColorStop(0.5, "rgba(0,212,255,0.06)");
      grad.addColorStop(1, "rgba(0,212,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 30, W, 60);

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    />
  );
}

function StarRating({ n }) {
  return <span style={{ color: "#f59e0b", letterSpacing: 2 }}>{"★".repeat(n)}</span>;
}

function ServiceCard({ s, idx }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered
          ? `linear-gradient(135deg, rgba(${hexToRgb(s.color)},0.12), rgba(0,0,0,0.6))`
          : "rgba(255,255,255,0.03)",
        border: `1px solid ${hovered ? s.color + "60" : "rgba(255,255,255,0.07)"}`,
        borderRadius: 16,
        padding: "2rem 1.75rem",
        transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
        transform: hovered ? "translateY(-6px)" : "none",
        cursor: "default",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", top: 0, right: 0, width: 120, height: 120,
        background: `radial-gradient(circle at 100% 0%, ${s.color}15, transparent 70%)`,
        pointerEvents: "none"
      }} />
      <div style={{ fontSize: 32, marginBottom: 12, color: s.color }}>{s.icon}</div>
      <h3 style={{ fontSize: 22, fontWeight: 700, color: "#fff", marginBottom: 8, fontFamily: "'Rajdhani', sans-serif", letterSpacing: 1 }}>{s.title}</h3>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>{s.desc}</p>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {s.items.map((item, i) => (
          <li key={i} style={{ display: "flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 8 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

function ShopCard({ item, type }) {
  const [cart, setCart] = useState(false);
  const [wish, setWish] = useState(false);
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 14,
      overflow: "hidden",
      transition: "border-color 0.2s",
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(0,212,255,0.3)"}
    onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"}
    >
      <div style={{
        height: 160,
        background: `linear-gradient(135deg, #0a0a0f, #1a1a2e)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative",
        overflow: "hidden"
      }}>
        <GridPreview />
        <span style={{
          position: "absolute", top: 10, left: 10,
          background: type === "file" ? "rgba(0,212,255,0.15)" : "rgba(124,58,237,0.15)",
          border: `1px solid ${type === "file" ? "#00d4ff40" : "#7c3aed40"}`,
          color: type === "file" ? "#00d4ff" : "#a78bfa",
          fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6,
          letterSpacing: 1, textTransform: "uppercase"
        }}>{item.tag}</span>
        {type === "file" && (
          <span style={{
            position: "absolute", top: 10, right: 10,
            background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.7)", fontSize: 11, padding: "3px 8px", borderRadius: 6, fontWeight: 700
          }}>{item.type}</span>
        )}
      </div>
      <div style={{ padding: "1rem 1.1rem" }}>
        <p style={{ color: "#fff", fontWeight: 600, marginBottom: 4, fontSize: 15 }}>{item.name}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
          <span style={{ color: "#00d4ff", fontWeight: 700, fontSize: 18, fontFamily: "'Rajdhani',sans-serif" }}>{item.price}</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setWish(w => !w)} style={{
              background: "none", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: wish ? "#e11d48" : "rgba(255,255,255,0.4)",
              fontSize: 14, transition: "all 0.2s"
            }}>♥</button>
            <button onClick={() => setCart(c => !c)} style={{
              background: cart ? "#00d4ff" : "transparent",
              border: "1px solid #00d4ff40",
              color: cart ? "#000" : "#00d4ff",
              borderRadius: 8, padding: "6px 14px", cursor: "pointer",
              fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
              transition: "all 0.2s"
            }}>{cart ? "✓ Added" : "Add to Cart"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GridPreview() {
  return (
    <svg width="120" height="80" viewBox="0 0 120 80" style={{ opacity: 0.4 }}>
      <defs>
        <pattern id="gridp" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#00d4ff" strokeWidth="0.4"/>
        </pattern>
      </defs>
      <rect width="120" height="80" fill="url(#gridp)" />
      <polygon points="60,10 100,50 60,70 20,50" fill="none" stroke="#00d4ff" strokeWidth="1"/>
      <line x1="60" y1="10" x2="60" y2="70" stroke="#7c3aed" strokeWidth="0.8" strokeDasharray="3,3"/>
      <line x1="20" y1="50" x2="100" y2="50" stroke="#7c3aed" strokeWidth="0.8" strokeDasharray="3,3"/>
    </svg>
  );
}

function PortfolioGrid() {
  const [active, setActive] = useState(null);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
      {PORTFOLIO.map((p, i) => (
        <div
          key={i}
          onClick={() => setActive(i === active ? null : i)}
          style={{
            aspectRatio: "4/3",
            borderRadius: 14,
            background: active === i
              ? `linear-gradient(135deg, ${p.color}22, #0a0a0f)`
              : "rgba(255,255,255,0.03)",
            border: `1px solid ${active === i ? p.color + "60" : "rgba(255,255,255,0.08)"}`,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.3s",
            position: "relative", overflow: "hidden",
            transform: active === i ? "scale(1.02)" : "scale(1)"
          }}
        >
          <PortfolioItem color={p.color} active={active === i} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "1rem 1.2rem", background: "linear-gradient(to top, rgba(0,0,0,0.9), transparent)" }}>
            <p style={{ color: "#fff", fontWeight: 600, margin: 0, fontSize: 14 }}>{p.title}</p>
            <p style={{ color: p.color, fontSize: 12, margin: "2px 0 0", fontWeight: 500 }}>{p.cat}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function PortfolioItem({ color, active }) {
  const t = useRef(0);
  const animRef = useRef(null);
  const canRef = useRef(null);

  useEffect(() => {
    const canvas = canRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    const draw = () => {
      t.current += active ? 0.025 : 0.008;
      ctx.clearRect(0,0,W,H);

      // simple wireframe hexagon
      const cx = W/2, cy = H/2, r = Math.min(W,H) * 0.35;
      ctx.strokeStyle = color + "80";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i/6)*Math.PI*2 + t.current;
        const x = cx + Math.cos(a)*r, y = cy + Math.sin(a)*r;
        i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
      }
      ctx.closePath();
      ctx.stroke();

      // inner
      ctx.strokeStyle = color + "40";
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i/6)*Math.PI*2 - t.current*1.3;
        const x = cx + Math.cos(a)*r*0.55, y = cy + Math.sin(a)*r*0.55;
        i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
      }
      ctx.closePath();
      ctx.stroke();

      // spokes
      for (let i = 0; i < 6; i++) {
        const a = (i/6)*Math.PI*2 + t.current;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a)*r, cy + Math.sin(a)*r);
        ctx.strokeStyle = color + "25";
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [active, color]);

  return <canvas ref={canRef} width={200} height={150} style={{ width: "100%", height: "100%" }} />;
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, overflow: "hidden",
      background: "rgba(255,255,255,0.02)", marginBottom: 12
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", textAlign: "left", background: "none", border: "none",
          padding: "1.1rem 1.5rem", color: "#fff", fontFamily: "'Rajdhani',sans-serif",
          fontSize: 17, fontWeight: 600, cursor: "pointer", display: "flex", justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        {q}
        <span style={{ color: "#00d4ff", fontSize: 22, transform: open ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>+</span>
      </button>
      {open && (
        <div style={{ padding: "0 1.5rem 1.1rem", color: "rgba(255,255,255,0.6)", fontSize: 15, lineHeight: 1.7 }}>
          {a}
        </div>
      )}
    </div>
  );
}

function CartIcon({ count }) {
  return (
    <div style={{ position: "relative", cursor: "pointer" }}>
      <svg width="22" height="22" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.8" viewBox="0 0 24 24">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
      {count > 0 && (
        <span style={{
          position: "absolute", top: -6, right: -6, background: "#00d4ff", color: "#000",
          borderRadius: "50%", width: 16, height: 16, display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: 10, fontWeight: 800
        }}>{count}</span>
      )}
    </div>
  );
}

export default function App() {
  const [activeNav, setActiveNav] = useState("Home");
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quoteForm, setQuoteForm] = useState({ name:"",email:"",title:"",desc:"",budget:"",deadline:"",material:"",qty:"",notes:"" });
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name:"",email:"",message:"" });
  const [contactSent, setContactSent] = useState(false);
  const [newsletter, setNewsletter] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [shopTab, setShopTab] = useState("files");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [chatLog, setChatLog] = useState([{ from:"bot", text:"Hi! I'm your Forge3D assistant. Ask me about pricing, materials, or how to submit a custom order." }]);

  const sectionRefs = {
    "Home": useRef(null),
    "Services": useRef(null),
    "Shop": useRef(null),
    "Custom Quotes": useRef(null),
    "Portfolio": useRef(null),
    "About": useRef(null),
    "Contact": useRef(null),
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (section) => {
    sectionRefs[section]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveNav(section);
    setMenuOpen(false);
  };

  const handleQuote = (e) => {
    e.preventDefault();
    setQuoteSubmitted(true);
  };

  const handleContact = (e) => {
    e.preventDefault();
    setContactSent(true);
  };

  const sendChat = () => {
    if (!chatMsg.trim()) return;
    const userMsg = chatMsg;
    setChatLog(l => [...l, { from:"user", text: userMsg }]);
    setChatMsg("");
    setTimeout(() => {
      const responses = [
        "Great question! Our standard turnaround is 2-5 days for CAD and 1-3 days for printing.",
        "We support PLA, PETG, ABS, Resin, Nylon and more. Just mention your requirements in the quote form!",
        "You can upload STL, STEP, OBJ, F3D, or even a sketch/photo for custom quotes.",
        "Our pricing starts at $2.99 for digital files and custom quotes depend on complexity. Fill out the quote form for a precise estimate!",
        "Absolutely — we ship worldwide! Digital files are delivered instantly after purchase."
      ];
      setChatLog(l => [...l, { from:"bot", text: responses[Math.floor(Math.random()*responses.length)] }]);
    }, 900);
  };

  const INPUT = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10,
    color: "#fff",
    padding: "0.75rem 1rem",
    fontSize: 14,
    outline: "none",
    fontFamily: "inherit",
    width: "100%",
    boxSizing: "border-box",
  };

  const BTN_PRIMARY = {
    background: "linear-gradient(135deg, #00d4ff, #0070cc)",
    color: "#000",
    border: "none",
    borderRadius: 10,
    padding: "0.85rem 2rem",
    fontWeight: 800,
    fontSize: 15,
    cursor: "pointer",
    letterSpacing: 0.5,
    fontFamily: "'Rajdhani', sans-serif",
    textTransform: "uppercase",
    transition: "transform 0.2s, box-shadow 0.2s",
  };

  const BTN_OUTLINE = {
    background: "transparent",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.25)",
    borderRadius: 10,
    padding: "0.85rem 2rem",
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
    letterSpacing: 0.5,
    fontFamily: "'Rajdhani', sans-serif",
    textTransform: "uppercase",
    transition: "border-color 0.2s, color 0.2s",
  };

  return (
    <div style={{
      fontFamily: "'Exo 2', 'Rajdhani', sans-serif",
      background: "#060608",
      color: "#fff",
      minHeight: "100vh",
      overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&family=Exo+2:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #0a0a12; }
        ::-webkit-scrollbar-thumb { background: #00d4ff40; border-radius: 3px; }
        html { scroll-behavior: smooth; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,212,255,0.35); }
        .btn-outline:hover { border-color: #00d4ff80; color: #00d4ff; }
        input:focus, textarea:focus, select:focus { border-color: #00d4ff60 !important; box-shadow: 0 0 0 2px rgba(0,212,255,0.1); }
        .nav-link { transition: color 0.2s; }
        .nav-link:hover { color: #00d4ff !important; }
        @keyframes fadeUp { from { opacity:0; transform: translateY(30px); } to { opacity:1; transform: translateY(0); } }
        @keyframes pulse-ring { 0%,100% { box-shadow: 0 0 0 0 rgba(0,212,255,0.4); } 50% { box-shadow: 0 0 0 12px rgba(0,212,255,0); } }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .hero-title { animation: fadeUp 0.8s ease both; }
        .hero-sub { animation: fadeUp 0.8s 0.2s ease both; }
        .hero-btns { animation: fadeUp 0.8s 0.4s ease both; }
        @media (max-width: 768px) {
          .hero-title { font-size: 2.4rem !important; }
          .services-grid { grid-template-columns: 1fr !important; }
          .shop-grid { grid-template-columns: 1fr 1fr !important; }
          .about-grid { grid-template-columns: 1fr !important; }
          .contact-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 500px) {
          .shop-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        padding: "0 2rem",
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled ? "rgba(6,6,8,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition: "all 0.3s"
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => scrollTo("Home")}>
          <svg width="32" height="32" viewBox="0 0 32 32">
            <polygon points="16,2 30,10 30,22 16,30 2,22 2,10" fill="none" stroke="#00d4ff" strokeWidth="1.5"/>
            <polygon points="16,7 25,12 25,20 16,25 7,20 7,12" fill="none" stroke="#7c3aed" strokeWidth="1"/>
            <circle cx="16" cy="16" r="3" fill="#00d4ff"/>
          </svg>
          <span style={{ fontFamily: "'Rajdhani',sans-serif", fontWeight: 700, fontSize: 22, letterSpacing: 2, color: "#fff" }}>
            FORGE<span style={{ color: "#00d4ff" }}>3D</span>
          </span>
        </div>

        {/* Desktop Links */}
        <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }} className="desktop-nav">
          {NAV_LINKS.map(l => (
            <button
              key={l}
              className="nav-link"
              onClick={() => scrollTo(l)}
              style={{
                background: "none", border: "none", color: activeNav === l ? "#00d4ff" : "rgba(255,255,255,0.6)",
                fontFamily: "'Rajdhani',sans-serif", fontWeight: 600, fontSize: 15,
                letterSpacing: 1, cursor: "pointer", padding: "0.4rem 0.85rem",
                borderRadius: 8, textTransform: "uppercase",
                background: activeNav === l ? "rgba(0,212,255,0.08)" : "transparent",
              }}
            >{l}</button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <CartIcon count={cartCount} />
          <button
            onClick={() => setMenuOpen(m => !m)}
            style={{ display: "flex", flexDirection: "column", gap: 5, background: "none", border: "none", cursor: "pointer", padding: 4 }}
          >
            {[0,1,2].map(i => (
              <span key={i} style={{ width: 22, height: 2, background: "rgba(255,255,255,0.7)", borderRadius: 2, display: "block",
                transform: menuOpen ? (i===0 ? "rotate(45deg) translate(5px,5px)" : i===2 ? "rotate(-45deg) translate(5px,-5px)" : "scaleX(0)") : "none",
                transition: "transform 0.2s, opacity 0.2s",
                opacity: menuOpen && i===1 ? 0 : 1
              }}/>
            ))}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: "fixed", top: 64, left: 0, right: 0, zIndex: 999,
          background: "rgba(6,6,8,0.98)", backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "1rem 2rem 2rem",
        }}>
          {NAV_LINKS.map(l => (
            <button key={l} onClick={() => scrollTo(l)} style={{
              display: "block", width: "100%", textAlign: "left",
              background: "none", border: "none", color: "rgba(255,255,255,0.8)",
              fontFamily: "'Rajdhani',sans-serif", fontWeight: 600, fontSize: 18,
              letterSpacing: 1, cursor: "pointer", padding: "0.9rem 0",
              borderBottom: "1px solid rgba(255,255,255,0.05)", textTransform: "uppercase"
            }}>{l}</button>
          ))}
        </div>
      )}

      {/* HERO */}
      <section ref={sectionRefs["Home"]} style={{
        position: "relative", minHeight: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden",
        background: "radial-gradient(ellipse at 50% 60%, #0a0a1a, #060608 70%)"
      }}>
        <WireframeCanvas />

        {/* Glow rings */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: 500, height: 500,
          border: "1px solid rgba(0,212,255,0.07)",
          borderRadius: "50%", pointerEvents: "none"
        }} />
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: 320, height: 320,
          border: "1px solid rgba(124,58,237,0.1)",
          borderRadius: "50%", pointerEvents: "none"
        }} />

        <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "8rem 2rem 6rem", maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 40, padding: "6px 16px", marginBottom: 32, fontSize: 13, color: "#00d4ff", fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00d4ff", display: "inline-block", animation: "pulse-ring 2s infinite" }}/>
            Engineering the Future
          </div>

          <h1 className="hero-title" style={{
            fontSize: "clamp(3rem, 8vw, 5.5rem)",
            fontWeight: 800,
            fontFamily: "'Rajdhani', sans-serif",
            letterSpacing: 2,
            lineHeight: 1.05,
            marginBottom: "1.5rem",
            background: "linear-gradient(135deg, #fff 0%, #00d4ff 50%, #7c3aed 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Turn Ideas Into Reality
          </h1>

          <p className="hero-sub" style={{
            fontSize: "clamp(1rem, 2.5vw, 1.25rem)",
            color: "rgba(255,255,255,0.55)",
            maxWidth: 640, margin: "0 auto 3rem",
            lineHeight: 1.7,
            fontWeight: 400,
          }}>
            Custom CAD design, precision 3D printing, downloadable files, and complete manufacturing solutions.
          </p>

          <div className="hero-btns" style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-primary" style={BTN_PRIMARY} onClick={() => scrollTo("Custom Quotes")}>
              Get a Quote
            </button>
            <button className="btn-outline" style={BTN_OUTLINE} onClick={() => scrollTo("Shop")}>
              Shop Files
            </button>
            <button className="btn-outline" style={BTN_OUTLINE} onClick={() => scrollTo("Shop")}>
              Browse Prints
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 48, justifyContent: "center", marginTop: 80, flexWrap: "wrap" }}>
            {[["500+","Projects Delivered"],["4.9★","Average Rating"],["48hr","Rush Turnaround"],["15+","Materials Available"]].map(([n,l]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", fontWeight: 800, color: "#00d4ff", fontFamily: "'Rajdhani',sans-serif", letterSpacing: 1 }}>{n}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", letterSpacing: 1, textTransform: "uppercase", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: 0.4 }}>
          <span style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>Scroll</span>
          <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, rgba(255,255,255,0.4), transparent)" }} />
        </div>
      </section>

      {/* SERVICES */}
      <section ref={sectionRefs["Services"]} style={{ padding: "6rem 2rem", maxWidth: 1200, margin: "0 auto" }}>
        <SectionHeader tag="What We Do" title="Services" accent="#00d4ff" />
        <div className="services-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20, marginTop: 48 }}>
          {SERVICES.map((s, i) => <ServiceCard key={i} s={s} idx={i} />)}
        </div>
      </section>

      {/* SHOP */}
      <section ref={sectionRefs["Shop"]} style={{ padding: "6rem 2rem", background: "rgba(255,255,255,0.015)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <SectionHeader tag="Store" title="Shop" accent="#7c3aed" />

          {/* Tabs */}
          <div style={{ display: "flex", gap: 8, marginTop: 40, marginBottom: 36, flexWrap: "wrap" }}>
            {[["files","📁 Downloadable Files"],["products","🖨️ Printed Products"]].map(([id, label]) => (
              <button key={id} onClick={() => setShopTab(id)} style={{
                background: shopTab === id ? "rgba(124,58,237,0.2)" : "transparent",
                border: `1px solid ${shopTab === id ? "#7c3aed" : "rgba(255,255,255,0.1)"}`,
                color: shopTab === id ? "#a78bfa" : "rgba(255,255,255,0.5)",
                borderRadius: 10, padding: "0.6rem 1.4rem", cursor: "pointer",
                fontFamily: "'Rajdhani',sans-serif", fontWeight: 600, fontSize: 15, letterSpacing: 0.5,
                transition: "all 0.2s"
              }}>{label}</button>
            ))}
          </div>

          {shopTab === "files" && (
            <>
              <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
                {["All","STL","F3D","CAD Pack"].map(f => (
                  <span key={f} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "4px 14px", fontSize: 13, color: "rgba(255,255,255,0.5)", cursor: "pointer" }}>{f}</span>
                ))}
              </div>
              <div className="shop-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
                {SHOP_FILES.map((item, i) => <ShopCard key={i} item={item} type="file" />)}
              </div>
            </>
          )}
          {shopTab === "products" && (
            <div className="shop-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
              {SHOP_PRODUCTS.map((item, i) => <ShopCard key={i} item={item} type="product" />)}
            </div>
          )}
        </div>
      </section>

      {/* QUOTE */}
      <section ref={sectionRefs["Custom Quotes"]} style={{ padding: "6rem 2rem", maxWidth: 900, margin: "0 auto" }}>
        <SectionHeader tag="Get Started" title="Custom Quote" accent="#10b981" />
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 16, marginTop: 16, marginBottom: 48, lineHeight: 1.7 }}>
          Have a sketch, napkin drawing, or just an idea? We can help turn it into a finished design.
        </p>

        {quoteSubmitted ? (
          <div style={{
            textAlign: "center", padding: "4rem 2rem",
            background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)",
            borderRadius: 20
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✓</div>
            <h3 style={{ color: "#10b981", fontFamily: "'Rajdhani',sans-serif", fontSize: 28, letterSpacing: 1 }}>Quote Submitted!</h3>
            <p style={{ color: "rgba(255,255,255,0.5)", marginTop: 12 }}>We'll review your project and respond within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleQuote} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <input required placeholder="Your Name" value={quoteForm.name} onChange={e => setQuoteForm(f=>({...f,name:e.target.value}))} style={INPUT} />
              <input required type="email" placeholder="Email Address" value={quoteForm.email} onChange={e => setQuoteForm(f=>({...f,email:e.target.value}))} style={INPUT} />
            </div>
            <input required placeholder="Project Title" value={quoteForm.title} onChange={e => setQuoteForm(f=>({...f,title:e.target.value}))} style={INPUT} />
            <textarea required rows={4} placeholder="Describe your idea or project in detail..." value={quoteForm.desc} onChange={e => setQuoteForm(f=>({...f,desc:e.target.value}))} style={{ ...INPUT, resize: "vertical" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <select value={quoteForm.budget} onChange={e => setQuoteForm(f=>({...f,budget:e.target.value}))} style={{ ...INPUT, appearance: "none" }}>
                <option value="">Budget Range</option>
                <option>Under $50</option>
                <option>$50 – $200</option>
                <option>$200 – $500</option>
                <option>$500 – $1,000</option>
                <option>$1,000+</option>
              </select>
              <input placeholder="Desired Deadline" type="date" value={quoteForm.deadline} onChange={e => setQuoteForm(f=>({...f,deadline:e.target.value}))} style={INPUT} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <select value={quoteForm.material} onChange={e => setQuoteForm(f=>({...f,material:e.target.value}))} style={{ ...INPUT, appearance: "none" }}>
                <option value="">Material Preference</option>
                <option>PLA</option>
                <option>PETG</option>
                <option>ABS / ASA</option>
                <option>TPU (Flexible)</option>
                <option>Resin</option>
                <option>Nylon</option>
                <option>Not Sure</option>
              </select>
              <input placeholder="Quantity Needed" type="number" min="1" value={quoteForm.qty} onChange={e => setQuoteForm(f=>({...f,qty:e.target.value}))} style={INPUT} />
            </div>
            <div style={{
              border: "2px dashed rgba(255,255,255,0.1)", borderRadius: 12,
              padding: "1.5rem", textAlign: "center", color: "rgba(255,255,255,0.3)",
              fontSize: 14, cursor: "pointer"
            }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>⬆</div>
              Upload files (STL, F3D, images, sketches) — drag & drop or click
              <input type="file" multiple style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
            </div>
            <textarea rows={3} placeholder="Additional notes, special requirements..." value={quoteForm.notes} onChange={e => setQuoteForm(f=>({...f,notes:e.target.value}))} style={{ ...INPUT, resize: "vertical" }} />
            <button type="submit" className="btn-primary" style={{ ...BTN_PRIMARY, marginTop: 8, alignSelf: "flex-start" }}>
              Submit Quote Request
            </button>
          </form>
        )}
      </section>

      {/* PORTFOLIO */}
      <section ref={sectionRefs["Portfolio"]} style={{ padding: "6rem 2rem", background: "rgba(255,255,255,0.015)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <SectionHeader tag="Our Work" title="Portfolio" accent="#f59e0b" />
          <p style={{ color: "rgba(255,255,255,0.4)", marginTop: 16, marginBottom: 48 }}>Click any project to see an interactive 3D preview</p>
          <PortfolioGrid />
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: "5rem 2rem", maxWidth: 1200, margin: "0 auto" }}>
        <SectionHeader tag="Reviews" title="What Clients Say" accent="#e11d48" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20, marginTop: 48 }}>
          {TESTIMONIALS.map((t, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 16, padding: "1.75rem"
            }}>
              <StarRating n={t.stars} />
              <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 15, lineHeight: 1.7, marginTop: 12, marginBottom: 20 }}>"{t.text}"</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: `hsl(${i * 80 + 180}, 60%, 30%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700, color: "#fff", fontSize: 16
                }}>{t.name[0]}</div>
                <div>
                  <p style={{ color: "#fff", fontWeight: 600, fontSize: 15 }}>{t.name}</p>
                  <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section ref={sectionRefs["About"]} style={{ padding: "6rem 2rem", background: "rgba(255,255,255,0.015)" }}>
        <div className="about-grid" style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
          <div>
            <div style={{ display: "inline-block", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 40, padding: "5px 14px", marginBottom: 24, fontSize: 12, color: "#00d4ff", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>
              About Forge3D
            </div>
            <h2 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 800, lineHeight: 1.15, marginBottom: 24 }}>
              Engineering, creativity, and manufacturing—<span style={{ color: "#00d4ff" }}>unified.</span>
            </h2>
            <p style={{ color: "rgba(255,255,255,0.55)", lineHeight: 1.8, fontSize: 15, marginBottom: 20 }}>
              We combine engineering discipline, creative design, and precision manufacturing to turn concepts into physical products. From hobbyists with a dream to enterprises with tight tolerances — we engineer solutions that work.
            </p>
            <p style={{ color: "rgba(255,255,255,0.4)", lineHeight: 1.8, fontSize: 15, marginBottom: 32 }}>
              Every project is treated as a unique engineering challenge. We obsess over layer adhesion, dimensional accuracy, surface finish, and design intent.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {["ISO Tolerances","Multi-Material","Rush Orders","NDA Available"].map(b => (
                <span key={b} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 16px", fontSize: 13, color: "rgba(255,255,255,0.6)", fontWeight: 600 }}>{b}</span>
              ))}
            </div>
          </div>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 300, height: 300, position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px solid rgba(0,212,255,0.15)", animation: "spin-slow 20s linear infinite" }} />
              <div style={{ position: "absolute", inset: 20, borderRadius: "50%", border: "1px dashed rgba(124,58,237,0.2)", animation: "spin-slow 14s linear infinite reverse" }} />
              <div style={{ position: "absolute", inset: 50, borderRadius: "50%", border: "1px solid rgba(16,185,129,0.15)", animation: "spin-slow 9s linear infinite" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <polygon points="40,5 75,25 75,55 40,75 5,55 5,25" fill="none" stroke="#00d4ff" strokeWidth="1.5" opacity="0.8"/>
                  <polygon points="40,15 65,30 65,50 40,65 15,50 15,30" fill="none" stroke="#7c3aed" strokeWidth="1" opacity="0.6"/>
                  <circle cx="40" cy="40" r="10" fill="none" stroke="#10b981" strokeWidth="1.5"/>
                  <circle cx="40" cy="40" r="4" fill="#00d4ff"/>
                </svg>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, letterSpacing: 2, marginTop: 12, textTransform: "uppercase" }}>Forge3D Systems</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "5rem 2rem", maxWidth: 800, margin: "0 auto" }}>
        <SectionHeader tag="Help" title="Frequently Asked Questions" accent="#00d4ff" />
        <div style={{ marginTop: 48 }}>
          {FAQ.map((f, i) => <FAQItem key={i} {...f} />)}
        </div>
      </section>

      {/* CONTACT */}
      <section ref={sectionRefs["Contact"]} style={{ padding: "6rem 2rem", background: "rgba(255,255,255,0.015)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <SectionHeader tag="Reach Out" title="Contact Us" accent="#7c3aed" />
          <div className="contact-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, marginTop: 56 }}>
            <div>
              <h3 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 22, marginBottom: 8, color: "#fff" }}>Send a Message</h3>
              {contactSent ? (
                <div style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 14, padding: "2rem", textAlign: "center" }}>
                  <p style={{ color: "#a78bfa", fontWeight: 600, fontSize: 18 }}>Message received!</p>
                  <p style={{ color: "rgba(255,255,255,0.4)", marginTop: 8, fontSize: 14 }}>We'll be in touch within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleContact} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <input required placeholder="Name" value={contactForm.name} onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))} style={INPUT} />
                  <input required type="email" placeholder="Email" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))} style={INPUT} />
                  <textarea required rows={5} placeholder="Your message..." value={contactForm.message} onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))} style={{ ...INPUT, resize: "vertical" }} />
                  <button type="submit" className="btn-primary" style={{ ...BTN_PRIMARY, alignSelf: "flex-start" }}>Send Message</button>
                </form>
              )}
            </div>
            <div>
              <h3 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 22, marginBottom: 24, color: "#fff" }}>Business Info</h3>
              {[
                { icon: "✉", label: "Email", val: "hello@forge3d.studio" },
                { icon: "🕐", label: "Turnaround", val: "2-5 business days" },
                { icon: "🌍", label: "Shipping", val: "Worldwide" },
                { icon: "🔒", label: "Secure Checkout", val: "SSL encrypted payments" },
              ].map(({ icon, label, val }) => (
                <div key={label} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 20 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{icon}</div>
                  <div>
                    <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", marginBottom: 2 }}>{label}</p>
                    <p style={{ color: "#fff", fontWeight: 500 }}>{val}</p>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 32 }}>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginBottom: 12, letterSpacing: 1, textTransform: "uppercase" }}>Follow Us</p>
                <div style={{ display: "flex", gap: 12 }}>
                  {["𝕏","in","◉","▶"].map((icon, i) => (
                    <button key={i} style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 16,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,212,255,0.1)"; e.currentTarget.style.borderColor = "rgba(0,212,255,0.3)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
                    >{icon}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section style={{ padding: "4rem 2rem", textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Newsletter</p>
          <h3 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 26, fontWeight: 700, marginBottom: 24 }}>New designs & exclusive files in your inbox</h3>
          {newsletterDone ? (
            <p style={{ color: "#10b981" }}>✓ You're on the list!</p>
          ) : (
            <div style={{ display: "flex", gap: 10, maxWidth: 440, margin: "0 auto" }}>
              <input placeholder="your@email.com" value={newsletter} onChange={e => setNewsletter(e.target.value)} style={{ ...INPUT, flex: 1 }} />
              <button className="btn-primary" onClick={() => { if (newsletter) setNewsletterDone(true); }} style={{ ...BTN_PRIMARY, whiteSpace: "nowrap", padding: "0.75rem 1.5rem" }}>Subscribe</button>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: "3rem 2rem", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="24" height="24" viewBox="0 0 32 32">
              <polygon points="16,2 30,10 30,22 16,30 2,22 2,10" fill="none" stroke="#00d4ff" strokeWidth="1.5"/>
              <circle cx="16" cy="16" r="3" fill="#00d4ff"/>
            </svg>
            <span style={{ fontFamily: "'Rajdhani',sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: 2 }}>FORGE<span style={{ color: "#00d4ff" }}>3D</span></span>
          </div>
          <p style={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>© 2024 Forge3D Studio. All rights reserved.</p>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy","Terms","Refunds"].map(l => (
              <span key={l} style={{ color: "rgba(255,255,255,0.3)", fontSize: 13, cursor: "pointer" }}>{l}</span>
            ))}
          </div>
        </div>
      </footer>

      {/* AI CHATBOT */}
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000 }}>
        {chatOpen && (
          <div style={{
            position: "absolute", bottom: 72, right: 0, width: 320,
            background: "#0d0d14", border: "1px solid rgba(0,212,255,0.2)",
            borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 64px rgba(0,0,0,0.6)"
          }}>
            <div style={{ padding: "1rem 1.2rem", background: "rgba(0,212,255,0.08)", borderBottom: "1px solid rgba(0,212,255,0.1)", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981", animation: "pulse-ring 2s infinite" }} />
              <span style={{ fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", letterSpacing: 1 }}>Forge3D Assistant</span>
            </div>
            <div style={{ height: 220, overflowY: "auto", padding: "1rem", display: "flex", flexDirection: "column", gap: 10 }}>
              {chatLog.map((m, i) => (
                <div key={i} style={{
                  alignSelf: m.from === "user" ? "flex-end" : "flex-start",
                  background: m.from === "user" ? "rgba(0,212,255,0.15)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${m.from === "user" ? "rgba(0,212,255,0.25)" : "rgba(255,255,255,0.07)"}`,
                  borderRadius: 12, padding: "8px 12px", maxWidth: "85%",
                  fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.6
                }}>{m.text}</div>
              ))}
            </div>
            <div style={{ padding: "0.75rem 1rem", borderTop: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 8 }}>
              <input
                value={chatMsg}
                onChange={e => setChatMsg(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendChat()}
                placeholder="Ask anything..."
                style={{ ...INPUT, flex: 1, fontSize: 13, padding: "0.55rem 0.9rem" }}
              />
              <button onClick={sendChat} style={{ ...BTN_PRIMARY, padding: "0.55rem 0.9rem", fontSize: 13 }}>→</button>
            </div>
          </div>
        )}
        <button
          onClick={() => setChatOpen(o => !o)}
          style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "linear-gradient(135deg, #00d4ff, #0070cc)",
            border: "none", cursor: "pointer", color: "#000",
            fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 8px 32px rgba(0,212,255,0.4)",
            animation: !chatOpen ? "pulse-ring 3s infinite" : "none",
          }}
        >{chatOpen ? "✕" : "💬"}</button>
      </div>
    </div>
  );
}

function SectionHeader({ tag, title, accent }) {
  return (
    <div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `rgba(${hexStrToRgb(accent)},0.08)`, border: `1px solid ${accent}30`, borderRadius: 40, padding: "5px 14px", marginBottom: 16, fontSize: 12, color: accent, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>
        {tag}
      </div>
      <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 800, fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: 1, lineHeight: 1.1 }}>
        {title}
      </h2>
    </div>
  );
}

function hexStrToRgb(hex) {
  if (!hex.startsWith("#")) return "0,212,255";
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}
