"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import assets from "./assets.json";

const THRIO_PROMPTS = [
  "Find genuine Brembo GT 380mm drilled brake discs for 2024 BMW 420d G26",
  "Source OEM Varta Silver AGM 80Ah start-stop battery with 24h EU dispatch",
  "Match Bilstein B4 gas shock absorbers for Audi A4 B9 chassis",
  "Lookup Mann-Filter HU 7020 z oil & cabin filter service bundle",
  "Compare Magneti Marelli adaptive Matrix LED headlight OEM references",
  "Check heavy-duty Bosch 14V 150A alternator fitment for Peugeot 308 III",
];

const PARTNER_MARQUES = [
  "BMW GROUP",
  "BREMBO",
  "BOSCH",
  "VALEO",
  "BILSTEIN",
  "MANN-FILTER",
  "VARTA",
];

function Background() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("webgl");
    if (!g) return;

    const program = g.createProgram();
    const shader = (type, src) => {
      const s = g.createShader(type);
      g.shaderSource(s, src);
      g.compileShader(s);
      g.attachShader(program, s);
    };

    shader(
      g.VERTEX_SHADER,
      "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"
    );
    shader(
      g.FRAGMENT_SHADER,
      `precision mediump float;uniform vec2 size;void main(){vec2 uv=gl_FragCoord.xy/size;vec3 col=vec3(40.,15.,97.)/255.;for(int i=0;i<3;i++){vec2 center=i==0?vec2(.0260869565,.704761905):i==1?vec2(0.,.2714285714):vec2(.704347826,.0714285714);for(int x=-2;x<=2;x++){for(int y=-2;y<=2;y++){float d=distance(uv,center+vec2(float(x),float(y))*.005);float a=(1.-smoothstep(.001,.5,d))*.05;col=mix(col,vec3(98.,61.,179.)/255.,a);}}}gl_FragColor=vec4(col,1.);}`
    );

    g.linkProgram(program);
    g.useProgram(program);
    const b = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(
      g.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      g.STATIC_DRAW
    );
    const p = g.getAttribLocation(program, "p");
    g.enableVertexAttribArray(p);
    g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);

    const draw = () => {
      c.width = c.clientWidth;
      c.height = c.clientHeight;
      g.viewport(0, 0, c.width, c.height);
      g.uniform2f(g.getUniformLocation(program, "size"), c.width, c.height);
      g.drawArrays(g.TRIANGLES, 0, 6);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} className="mesh" />;
}

function Slides() {
  const ref = useRef(null);

  useEffect(() => {
    let raf;
    let last = performance.now();
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let target = [0, 0];

    const move = (e) => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      target = [
        (e.clientX - r.width / 2) / (r.width / 2),
        (e.clientY - r.top - r.height / 2) / (r.height / 2),
      ];
    };

    window.addEventListener("mousemove", move);
    const start = performance.now();

    const loop = (t) => {
      if (!ref.current) return;
      const dt = Math.min((t - last) / 1000, 0.032);
      last = t;
      vx += (60 * (target[0] - x) - 20 * vx) * dt;
      vy += (60 * (target[1] - y) - 20 * vy) * dt;
      x += vx * dt;
      y += vy * dt;

      [...ref.current.children].forEach((e, i) => {
        const tier = i < 5 ? 0.3 : i < 11 ? 0.55 : 0.8;
        const elapsed = (t - start) / 1000;
        const period = 10 + ((i * 1.71) % 10);
        const amp = 6 + ((i * 3.19) % 12);
        const dx = Math.sin((elapsed / period) * Math.PI * 2 + i) * amp;
        const dy =
          Math.sin((elapsed / (period * 1.4)) * Math.PI * 2 + i * 0.4) *
          amp *
          0.65;
        e.style.transform = `translate(-50%,-50%) translate(${x * tier * 60 + dx}px,${y * tier * 60 + dy}px)`;
      });
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
    };
  }, []);

  return (
    <div className="slides" ref={ref}>
      {assets.images.slice(2, 21).map((im, i) => {
        const p = im.pos.match(/left: ([^;]+); top: ([^;]+)/);
        const tier = i < 5 ? 0 : i < 11 ? 1 : 2;
        return (
          <div
            key={i}
            className={"slide tier" + tier}
            style={{ left: p ? p[1] : "50%", top: p ? p[2] : "50%", zIndex: 3 - tier }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={im.local} alt="" draggable="false" />
          </div>
        );
      })}
    </div>
  );
}

function PromptBox() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(false);
  const text = useRef(null);
  const last = useRef(-1);

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    const e = text.current;
    if (!e) return;
    e.style.height = "auto";
    e.style.height = Math.min(200, e.scrollHeight) + "px";
  }, [value]);

  const explore = () => {
    const q = value.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <div className="prompt-wrap">
      <div className={"prompt-box " + (focus ? "focused" : "")}>
        <div className="textarea-wrap">
          {!value && (
            <span className="prompt-placeholder" aria-hidden="true">
              Search genuine OEM parts, VIN fitment, or workshop supplies...
            </span>
          )}
          <textarea
            id="thriio-hero-prompt"
            name="prompt"
            ref={text}
            value={value}
            placeholder="Search genuine OEM parts, VIN fitment, or workshop supplies..."
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                explore();
              }
            }}
          />
        </div>
        <div className="toolbar">
          <div className="tools">
            <div className="plus-wrap">
              <button
                type="button"
                className="plus"
                aria-label="VIN and OEM tools"
                aria-expanded={open}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(!open);
                }}
              >
                +
              </button>
              {open && (
                <div className="tooltip" onClick={(e) => e.stopPropagation()}>
                  <strong>VIN &amp; SIV Precision Lookup</strong>
                  <span>
                    Verify exact chassis fitment, request workshop quotes, and access
                    certified OEM cross-references in Thriio Parts.
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              className="prompts"
              onClick={() => {
                let i = Math.floor(Math.random() * THRIO_PROMPTS.length);
                if (i === last.current) i = (i + 1) % THRIO_PROMPTS.length;
                last.current = i;
                setValue(THRIO_PROMPTS[i]);
                setTimeout(() => text.current?.focus(), 0);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 22 22" fill="none">
                <path
                  d="m15.2 12.4 2.8 2.8-2.8 2.8m0-14L18 6.8l-2.8 2.8M4 15.2h1.4c1 0 1.8-.5 2.3-1.2l3.8-6c.5-.8 1.4-1.2 2.3-1.2H18M4 6.8h1.4c1.1 0 2.1.6 2.5 1.5m10.1 6.9h-4.2c-1 0-1.9-.5-2.6-1.6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Sample Queries
            </button>
          </div>
          <button type="button" className="generate" onClick={explore}>
            {value.trim() ? "Find Parts" : "Open Marketplace"}
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M4 10h12m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

const MENUS = [
  {
    title: "Thriio Platform",
    sub: "One unified automotive ecosystem for OEM parts, fitment, and European logistics.",
    href: "#products",
    groups: [
      [
        "PRODUCTS",
        { label: "Thriio Parts Marketplace", href: "/shop" },
        { label: "Seller & Workshop Cloud", href: "/seller" },
        { label: "Buyer Orders & Tracking", href: "/orders" },
        { label: "Account & Sourcing Inbox", href: "/account" },
      ],
    ],
  },
  {
    title: "Thriio Services",
    sub: "Built for drivers, independent garages, and European commercial fleets.",
    href: "#services",
    groups: [
      [
        "CAPABILITIES",
        { label: "VIN & SIV Fitment Verification", href: "#services" },
        { label: "24/48h European Express", href: "#services" },
        { label: "AI Part Identification", href: "#services" },
        { label: "Workshop Maintenance Kits", href: "/shop#deals" },
      ],
    ],
  },
];

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [banner, setBanner] = useState(true);
  const [menu, setMenu] = useState(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") {
        setMenu(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return (
    <header className={scrolled ? "scrolled" : ""}>
      {banner && (
        <div className="banner">
          <div>
            <strong>Thriio Parts Marketplace is live:</strong> Certified OEM parts,
            VIN fitment &amp; 24h European dispatch{" "}
            <Link href="/shop">
              <b>Explore Thriio Parts</b> →
            </Link>
          </div>
          <button
            type="button"
            aria-label="Close banner"
            onClick={() => setBanner(false)}
          >
            ×
          </button>
        </div>
      )}

      <nav onMouseLeave={() => setMenu(null)}>
        <Link className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/triio-logo-dark.svg" alt="Thriio" />
        </Link>

        <div className="navlinks">
          <div className="navitem">
            <a href="#products" onMouseEnter={() => setMenu(0)}>
              Products
            </a>
            <button
              type="button"
              aria-expanded={menu === 0}
              aria-label="Open Products menu"
              onMouseEnter={() => setMenu(0)}
              onClick={() => setMenu(menu === 0 ? null : 0)}
              className={"chevron " + (menu === 0 ? "up" : "")}
            >
              ⌄
            </button>
          </div>
          <div className="navitem">
            <a href="#services" onMouseEnter={() => setMenu(1)}>
              Services
            </a>
            <button
              type="button"
              aria-expanded={menu === 1}
              aria-label="Open Services menu"
              onMouseEnter={() => setMenu(1)}
              onClick={() => setMenu(menu === 1 ? null : 1)}
              className={"chevron " + (menu === 1 ? "up" : "")}
            >
              ⌄
            </button>
          </div>
          <div className="navitem">
            <a href="#about">About Thriio</a>
          </div>
          <div className="navitem">
            <Link href="/shop">Marketplace</Link>
          </div>
        </div>

        <div className="account">
          <Link className="login" href="/seller">
            Seller Portal <span>→</span>
          </Link>
          <Link className="signup" href="/shop">
            Shop Parts
          </Link>
        </div>

        <button
          type="button"
          className="mobile-toggle"
          aria-label="Toggle navigation"
          aria-expanded={mobile}
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? "×" : "☰"}
        </button>

        {mobile && (
          <div className="mobile-nav">
            <a href="#products" onClick={() => setMobile(false)}>
              Products →
            </a>
            <a href="#services" onClick={() => setMobile(false)}>
              Services →
            </a>
            <a href="#about" onClick={() => setMobile(false)}>
              About Thriio →
            </a>
            <Link href="/shop" onClick={() => setMobile(false)}>
              Thriio Parts Marketplace →
            </Link>
            <Link href="/seller" onClick={() => setMobile(false)}>
              Seller Portal →
            </Link>
          </div>
        )}

        {menu !== null && (
          <div className="navmenu" style={{ left: "50%", transform: "translateX(-50%)" }}>
            <div className="menu-feature">
              <a href={MENUS[menu].href} onClick={() => setMenu(null)}>
                <strong>{MENUS[menu].title}</strong>
                <small>{MENUS[menu].sub}</small>
              </a>
            </div>
            {MENUS[menu].groups.map((group, idx) => (
              <div className="menu-group" key={idx}>
                <small>{group[0]}</small>
                {group.slice(1).map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenu(null)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}

export default function ThriioPitchHero() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setEntered(true), 1600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="hero" className={entered ? "entered" : ""}>
      <Background />
      <Header />
      <div className="top">
        <Slides />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bottom-glow" src={assets.images[0].local} alt="" />
        <div className="content">
          <h1 className="desktop-heading">
            {["Auto parts", "reimagined."].map((line, i) => (
              <React.Fragment key={line}>
                {i > 0 && <br />}
                {line.split("").map((c, j) => (
                  <span
                    key={j}
                    style={{ animationDelay: (i * 12 + j) * 0.026 + "s" }}
                  >
                    {c === " " ? "\u00a0" : c}
                  </span>
                ))}
              </React.Fragment>
            ))}
          </h1>
          <h1 className="mobile-heading">
            Auto parts
            <br />
            reimagined.
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="left-glow" src={assets.images[1].local} alt="" />
          <div className="prompt-content">
            <div className="desktop-prompt">
              <PromptBox />
            </div>
            <h2>
              From VIN lookup to 24h European dispatch, Thriio unites drivers,
              certified workshops, and OEM suppliers on one precision platform.
            </h2>
            <div className="mobile-cta">
              <Link className="login" href="/shop">
                Explore Marketplace →
              </Link>
              <Link className="signup" href="/seller">
                Seller Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="logos">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fade" src={assets.images[21].local} alt="" />
        <div className="logo-row">
          {PARTNER_MARQUES.map((marque) => (
            <span key={marque} className="brand-wordmark">
              {marque}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
