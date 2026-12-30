"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import assets from "./assets.json";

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

export default function ThriioPitchHero() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setEntered(true), 1600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="hero" className={entered ? "entered" : ""}>
      <Background />
      <div className="top">
        <Slides />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bottom-glow" src={assets.images[0].local} alt="" />
        <div className="content">
          <h1 className="desktop-heading">
            {["Parts, repairs", "and rentals."].map((line, i) => (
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
            Parts,
            <br />
            repairs and
            <br />
            rentals.
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="left-glow" src={assets.images[1].local} alt="" />
          <div className="prompt-content">
            <h2>
              Buy car parts, compare repair quotes from verified garages, or rent a
              car. Three services for drivers and businesses, under one name.
            </h2>
            <div className="hero-paths">
              <div className="hero-path">
                <span className="hero-tag">Thriio Parts</span>
                <strong>Find the right part</strong>
                <span className="hero-text">Search by vehicle, number plate or OEM number.</span>
                <Link className="hero-button primary" href="/shop">
                  Shop parts <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="hero-path">
                <span className="hero-tag">Thriio Repairs</span>
                <strong>Get repair quotes</strong>
                <span className="hero-text">Post your damage and compare verified garages.</span>
                <a className="hero-button" href="#repairs">
                  See how it works <span aria-hidden="true">→</span>
                </a>
              </div>
              <div className="hero-path">
                <span className="hero-tag">Thriio Rentals</span>
                <strong>Rent a car</strong>
                <span className="hero-text">Choose your branch and dates, then pay online or at pickup.</span>
                <a className="hero-button" href="#rentals">
                  Explore rentals <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="logos">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fade" src={assets.images[21].local} alt="" />
      </div>
    </section>
  );
}
