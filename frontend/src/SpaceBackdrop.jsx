import { useEffect, useRef } from 'react';

/**
 * Realistic cinematic deep-space battle canvas:
 * - Multi-layer parallax starfield + Hubble-style dust nebula + rim-lit ringed planet
 * - Rocky shaded asteroids & flaming meteors with drifting ember particles
 * - Live background dogfight: sleek metallic fighter jets banking & firing laser bursts
 *   at dark angular alien warships, complete with return plasma fire & impact explosions
 */
export default function SpaceBackdrop({ enabled = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    function handleResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', handleResize);

    // ---------------------------------------------------------
    // 1. MULTI-LAYER PARALLAX STARFIELD (Realistic pinpoint stars)
    // ---------------------------------------------------------
    const stars = Array.from({ length: 240 }, (_, i) => {
      const depth = i < 140 ? 0.3 : i < 210 ? 0.65 : 1.0;
      const tints = ['#f8fafc', '#e2e8f0', '#bae6fd', '#fde68a', '#fed7aa'];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: depth === 0.3 ? Math.random() * 0.8 + 0.3 : depth === 0.65 ? Math.random() * 1.1 + 0.5 : Math.random() * 1.5 + 0.8,
        depth,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        tint: tints[Math.floor(Math.random() * tints.length)],
        flare: i > 230, // Subtle 4-point diffraction spikes on a few bright stars
      };
    });

    // ---------------------------------------------------------
    // 2. ROCKY TUMBLING ASTEROIDS & STREAKING METEORS
    // ---------------------------------------------------------
    function makeAsteroid(randomPos = false) {
      const isMeteor = Math.random() < 0.45;
      const size = isMeteor ? Math.random() * 4.5 + 3.5 : Math.random() * 9 + 5;
      const speed = isMeteor ? Math.random() * 3.8 + 3.2 : Math.random() * 0.75 + 0.35;
      const angle = isMeteor ? Math.PI * 0.62 + (Math.random() - 0.5) * 0.2 : Math.PI * 0.68 + (Math.random() - 0.5) * 0.5;
      const verts = 9;
      return {
        isMeteor,
        x: randomPos ? Math.random() * width : Math.random() * (width + 320) - 60,
        y: randomPos ? Math.random() * height : -40 - Math.random() * 200,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        vertices: Array.from({ length: verts }, (_, idx) => {
          const a = (idx / verts) * Math.PI * 2;
          const jitter = 0.68 + Math.random() * 0.42;
          return { x: Math.cos(a) * size * jitter, y: Math.sin(a) * size * jitter };
        }),
      };
    }

    const asteroids = Array.from({ length: 10 }, (_, idx) => makeAsteroid(idx < 5));

    // ---------------------------------------------------------
    // 3. LIVE DOGFIGHT: REALISTIC FIGHTER JETS VS ALIEN WARSHIPS
    // ---------------------------------------------------------
    const lasers = [];
    const explosions = [];
    const sparks = [];

    function spawnExplosion(x, y, color = '#fb923c', scale = 1) {
      explosions.push({
        x,
        y,
        r: 2,
        maxR: (18 + Math.random() * 14) * scale,
        alpha: 0.92,
        color,
      });
      const count = Math.floor((8 + Math.random() * 7) * scale);
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.8 + Math.random() * 2.8) * scale;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.022 + Math.random() * 0.025,
          size: Math.random() * 1.8 + 0.8,
          color: Math.random() > 0.4 ? '#fde68a' : color,
        });
      }
    }

    function makeAlienShip(idx) {
      const fromRight = idx % 2 === 0;
      const tier = idx === 0 ? 'cruiser' : 'raider';
      const scale = tier === 'cruiser' ? 1.15 : 0.72 + Math.random() * 0.22;
      return {
        tier,
        x: fromRight ? width * (0.62 + Math.random() * 0.35) : width * (0.1 + Math.random() * 0.3),
        y: height * (0.16 + idx * 0.22) + (Math.random() - 0.5) * 40,
        vx: (fromRight ? -1 : 1) * (tier === 'cruiser' ? 0.38 : 0.78 + Math.random() * 0.35),
        vy: (Math.random() - 0.5) * 0.18,
        angle: fromRight ? Math.PI : 0,
        scale,
        hp: tier === 'cruiser' ? 7 : 3,
        fireCooldown: 70 + Math.floor(Math.random() * 110),
        hitFlash: 0,
      };
    }

    function makeFighterJet(idx) {
      const fromLeft = idx % 2 === 0;
      const speed = 1.65 + Math.random() * 0.75;
      const angle = fromLeft ? (Math.random() - 0.5) * 0.35 : Math.PI + (Math.random() - 0.5) * 0.35;
      const accent = idx % 3 === 0 ? '#38bdf8' : idx % 3 === 1 ? '#f59e0b' : '#c084fc';
      return {
        x: Math.random() * width,
        y: height * (0.14 + (idx % 4) * 0.22),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        speed,
        angle,
        scale: 0.65 + Math.random() * 0.25,
        accent,
        trail: [],
        fireCooldown: 30 + Math.floor(Math.random() * 75),
        burstLeft: 0,
        burstDelay: 0,
      };
    }

    const alienShips = Array.from({ length: 4 }, (_, i) => makeAlienShip(i));
    const fighterJets = Array.from({ length: 5 }, (_, i) => makeFighterJet(i));

    // ---------------------------------------------------------
    // DRAWING HELPERS (Sleek Metallic Sci-Fi Silhouettes)
    // ---------------------------------------------------------
    function drawRingedPlanet() {
      const px = width * 0.86;
      const py = height * 0.17;
      const radius = Math.min(width, height) * 0.068;

      ctx.save();
      ctx.translate(px, py);

      // Back half of planetary rings (drawn behind sphere)
      ctx.save();
      ctx.rotate(-0.28);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 2.05, radius * 0.44, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = radius * 0.16;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.68, radius * 0.35, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.14)';
      ctx.lineWidth = radius * 0.07;
      ctx.stroke();
      ctx.restore();

      // Shaded gas giant sphere with directional sunlight from upper-left
      const planetGrad = ctx.createRadialGradient(
        -radius * 0.42,
        -radius * 0.38,
        radius * 0.08,
        0,
        0,
        radius
      );
      planetGrad.addColorStop(0, '#64748b');
      planetGrad.addColorStop(0.35, '#334155');
      planetGrad.addColorStop(0.72, '#0f172a');
      planetGrad.addColorStop(1, '#020617');
      ctx.fillStyle = planetGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle atmospheric cloud bands clipped inside the sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.rotate(-0.28);
      const bands = [
        { y: -0.45, h: 0.14, col: 'rgba(148, 163, 184, 0.14)' },
        { y: -0.1, h: 0.18, col: 'rgba(56, 189, 248, 0.09)' },
        { y: 0.25, h: 0.12, col: 'rgba(203, 213, 225, 0.10)' },
      ];
      for (const b of bands) {
        ctx.fillStyle = b.col;
        ctx.fillRect(-radius * 1.2, b.y * radius, radius * 2.4, b.h * radius);
      }
      // Dark night-side shadow mask
      const shadowGrad = ctx.createLinearGradient(-radius, -radius * 0.5, radius * 0.75, radius * 0.75);
      shadowGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
      shadowGrad.addColorStop(0.55, 'rgba(2, 6, 23, 0.35)');
      shadowGrad.addColorStop(1, 'rgba(2, 6, 23, 0.94)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
      ctx.restore();

      // Atmospheric crescent rim glow
      ctx.beginPath();
      ctx.arc(0, 0, radius, Math.PI * 0.85, Math.PI * 1.72);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Front half of rings (drawn over planet)
      ctx.save();
      ctx.rotate(-0.28);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 2.05, radius * 0.44, 0, 0, Math.PI);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = radius * 0.16;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.68, radius * 0.35, 0, 0, Math.PI);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
      ctx.lineWidth = radius * 0.07;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    function drawFighterJet(jet) {
      // Subtle ion engine contrail
      if (jet.trail.length > 1) {
        ctx.save();
        for (let i = 1; i < jet.trail.length; i++) {
          const p0 = jet.trail[i - 1];
          const p1 = jet.trail[i];
          const ratio = i / jet.trail.length;
          ctx.strokeStyle = jet.accent;
          ctx.globalAlpha = ratio * 0.26;
          ctx.lineWidth = 1.6 * jet.scale * ratio;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(jet.x, jet.y);
      ctx.rotate(jet.angle);
      ctx.scale(jet.scale, jet.scale);

      // Twin afterburner plumes
      const flicker = 0.85 + Math.random() * 0.35;
      const flameGrad = ctx.createLinearGradient(-32 * flicker, 0, -14, 0);
      flameGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      flameGrad.addColorStop(0.6, jet.accent);
      flameGrad.addColorStop(1, '#ffffff');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-14, -5);
      ctx.lineTo(-30 * flicker, -3.5);
      ctx.lineTo(-14, -2);
      ctx.moveTo(-14, 2);
      ctx.lineTo(-30 * flicker, 3.5);
      ctx.lineTo(-14, 5);
      ctx.fill();

      // Main swept delta wings (dark gunmetal titanium)
      const hullGrad = ctx.createLinearGradient(-16, -18, 22, 18);
      hullGrad.addColorStop(0, '#1e293b');
      hullGrad.addColorStop(0.5, '#64748b');
      hullGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.5)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(24, 0);        // Sharp nose cone
      ctx.lineTo(7, -4.5);      // Forward intake
      ctx.lineTo(-8, -19);      // Swept left wingtip
      ctx.lineTo(-15, -16);
      ctx.lineTo(-11, -6);      // Twin tail stabilizer
      ctx.lineTo(-17, -7);
      ctx.lineTo(-15, 0);
      ctx.lineTo(-17, 7);
      ctx.lineTo(-11, 6);
      ctx.lineTo(-15, 16);
      ctx.lineTo(-8, 19);       // Swept right wingtip
      ctx.lineTo(7, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Specular metallic spine highlight
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();

      // Tinted glass canopy
      ctx.fillStyle = jet.accent;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(6, 0, 5.5, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawAlienWarship(ship) {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      ctx.scale(ship.scale, ship.scale);

      const isCruiser = ship.tier === 'cruiser';

      // Subtle crimson reactor engine glow
      const engGrad = ctx.createRadialGradient(-26, 0, 1, -26, 0, isCruiser ? 20 : 12);
      engGrad.addColorStop(0, 'rgba(244, 63, 94, 0.85)');
      engGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.25)');
      engGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = engGrad;
      ctx.beginPath();
      ctx.arc(-24, 0, isCruiser ? 20 : 12, 0, Math.PI * 2);
      ctx.fill();

      // Angular dark-obsidian stealth alien warship silhouette (NO cartoon dome!)
      const armorGrad = ctx.createLinearGradient(-28, -22, 34, 22);
      armorGrad.addColorStop(0, ship.hitFlash > 0 ? '#fca5a5' : '#0f172a');
      armorGrad.addColorStop(0.5, ship.hitFlash > 0 ? '#f87171' : '#334155');
      armorGrad.addColorStop(1, '#020617');
      ctx.fillStyle = armorGrad;
      ctx.strokeStyle = ship.hitFlash > 0 ? '#fef08a' : 'rgba(244, 63, 94, 0.55)';
      ctx.lineWidth = 1.1;

      ctx.beginPath();
      if (isCruiser) {
        // Heavy Twin-Prow Alien Dreadnought Cruiser
        ctx.moveTo(34, -5);
        ctx.lineTo(18, -3);
        ctx.lineTo(14, -14);
        ctx.lineTo(-10, -24);
        ctx.lineTo(-26, -15);
        ctx.lineTo(-20, -6);
        ctx.lineTo(-28, 0);
        ctx.lineTo(-20, 6);
        ctx.lineTo(-26, 15);
        ctx.lineTo(-10, 24);
        ctx.lineTo(14, 14);
        ctx.lineTo(18, 3);
        ctx.lineTo(34, 5);
        ctx.lineTo(24, 0);
      } else {
        // Sharp Forward-Swept Alien Interceptor Raider
        ctx.moveTo(24, -10);
        ctx.lineTo(6, -4);
        ctx.lineTo(-14, -15);
        ctx.lineTo(-20, -5);
        ctx.lineTo(-14, 0);
        ctx.lineTo(-20, 5);
        ctx.lineTo(-14, 15);
        ctx.lineTo(6, 4);
        ctx.lineTo(24, 10);
        ctx.lineTo(12, 0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing reactor core slit
      ctx.fillStyle = '#fb7185';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(0, 0, isCruiser ? 8 : 5, isCruiser ? 2.6 : 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawAsteroid(a) {
      if (a.isMeteor) {
        // Realistic white-hot to amber plasma entry wake
        const tailX = a.x - a.vx * 18;
        const tailY = a.y - a.vy * 18;
        const trailGrad = ctx.createLinearGradient(a.x, a.y, tailX, tailY);
        trailGrad.addColorStop(0, 'rgba(255, 247, 237, 0.85)');
        trailGrad.addColorStop(0.25, 'rgba(251, 146, 60, 0.55)');
        trailGrad.addColorStop(0.6, 'rgba(239, 68, 68, 0.18)');
        trailGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.save();
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = a.size * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();

        // Occasional trailing ember spark
        if (Math.random() < 0.35) {
          sparks.push({
            x: a.x,
            y: a.y,
            vx: -a.vx * 0.25 + (Math.random() - 0.5) * 0.6,
            vy: -a.vy * 0.25 + (Math.random() - 0.5) * 0.6,
            life: 0.75,
            decay: 0.035,
            size: 1.2,
            color: '#fb923c',
          });
        }
      }

      // Shaded rocky body
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      const rockGrad = ctx.createLinearGradient(-a.size, -a.size, a.size, a.size);
      rockGrad.addColorStop(0, a.isMeteor ? '#fdba74' : '#64748b');
      rockGrad.addColorStop(0.45, '#334155');
      rockGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = rockGrad;
      ctx.strokeStyle = a.isMeteor ? 'rgba(251, 146, 60, 0.65)' : 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      a.vertices.forEach((v, idx) => {
        if (idx === 0) ctx.moveTo(v.x, v.y);
        else ctx.lineTo(v.x, v.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // ---------------------------------------------------------
    // 4. DRIFTING BODIES: dead aliens + lost pilots floating in the wreckage.
    //    Spaceships, lasers' targets and asteroids bounce them away on contact.
    // ---------------------------------------------------------
    const bodies = [];
    let bodyTimer = 0;

    function makeBody(kind, x, y, burst = false) {
      const driftAng = Math.random() * Math.PI * 2;
      const driftSpeed = 0.12 + Math.random() * 0.22;
      const dx = Math.cos(driftAng) * driftSpeed;
      const dy = Math.sin(driftAng) * driftSpeed;
      const kickAng = Math.random() * Math.PI * 2;
      const kick = burst ? 1.2 + Math.random() * 1.8 : 0;
      const scale = 0.95 + Math.random() * 0.5;
      return {
        kind,
        x,
        y,
        dx,
        dy,
        vx: dx + Math.cos(kickAng) * kick,
        vy: dy + Math.sin(kickAng) * kick,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        scale,
        r: 13 * scale,
        phase: Math.random() * Math.PI * 2,
      };
    }

    function addBody(body) {
      bodies.push(body);
      if (bodies.length > 16) bodies.shift(); // keep the oldest from piling up
    }

    for (let i = 0; i < 9; i++) {
      addBody(makeBody(i % 2 === 0 ? 'pilot' : 'alien', Math.random() * width, Math.random() * height));
    }

    function drawBody(b) {
      b.phase += 0.025;
      const sway = Math.sin(b.phase) * 0.35;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.scale(b.scale, b.scale);
      ctx.globalAlpha = 0.9;
      ctx.lineCap = 'round';

      if (b.kind === 'pilot') {
        // Limp arms and legs drifting in zero gravity
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(5, -3);
        ctx.lineTo(1 + sway * 3, -11 - sway * 4);
        ctx.moveTo(5, 3);
        ctx.lineTo(3 - sway * 3, 11 + sway * 4);
        ctx.moveTo(-6, -2);
        ctx.lineTo(-16 - sway * 2, -6 - sway * 4);
        ctx.moveTo(-6, 2);
        ctx.lineTo(-15 + sway * 2, 7 + sway * 4);
        ctx.stroke();
        // Suit torso + life-support backpack + orange stripe
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.fillRect(-7, -3.5, 5, 7);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(1, -4.6, 2.4, 9.2);
        // Helmet with dark gold visor
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(11.5, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(13, 0, 3, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.beginPath();
        ctx.ellipse(13.6, -1.2, 1.3, 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
        // Slow blinking rescue beacon
        if (Math.sin(b.phase * 3) > 0.75) {
          ctx.fillStyle = '#ef4444';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(-5, 0, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Fallen alien crew: slim grey-green body, long limp limbs, big head
        ctx.strokeStyle = '#4b6358';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.lineTo(-1 + sway * 3, -12 - sway * 4);
        ctx.moveTo(4, 2);
        ctx.lineTo(2 - sway * 3, 12 + sway * 4);
        ctx.moveTo(-6, -1.5);
        ctx.lineTo(-17 - sway * 2, -5 - sway * 4);
        ctx.moveTo(-6, 1.5);
        ctx.lineTo(-16 + sway * 2, 6 + sway * 4);
        ctx.stroke();
        ctx.fillStyle = '#3f554b';
        ctx.strokeStyle = '#1f2d27';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 8, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Large elongated head with dark almond eyes
        ctx.fillStyle = '#6a8a78';
        ctx.beginPath();
        ctx.ellipse(10, 0, 6.8, 4.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#05080a';
        ctx.beginPath();
        ctx.ellipse(12, -2, 2.4, 1.2, 0.5, 0, Math.PI * 2);
        ctx.ellipse(12, 2, 2.4, 1.2, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Push a body away when a ship, jet or asteroid touches it
    function bounceBody(b, hx, hy, hvx, hvy, hr) {
      const dx = b.x - hx;
      const dy = b.y - hy;
      const dist = Math.hypot(dx, dy) || 0.001;
      const minD = b.r + hr;
      if (dist >= minD) return;
      const nx = dx / dist;
      const ny = dy / dist;
      b.x = hx + nx * minD;
      b.y = hy + ny * minD;
      const rel = Math.hypot(hvx - b.vx, hvy - b.vy);
      const push = Math.min(5, 1.4 + rel * 0.9);
      b.vx = hvx * 0.5 + nx * push;
      b.vy = hvy * 0.5 + ny * push;
      b.rotSpeed = (Math.random() < 0.5 ? -1 : 1) * (0.05 + Math.random() * 0.07);
      for (let k = 0; k < 4; k++) {
        const a = Math.random() * Math.PI * 2;
        sparks.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(a) * 0.9,
          vy: Math.sin(a) * 0.9,
          life: 0.7,
          decay: 0.05,
          size: 1.1,
          color: '#e2e8f0',
        });
      }
    }

    function updateAndDrawBodies() {
      // Every ~25 seconds a new drifting casualty wanders in from a screen edge
      bodyTimer += 1;
      if (bodyTimer > 1500) {
        bodyTimer = 0;
        const fromLeft = Math.random() < 0.5;
        addBody(
          makeBody(
            Math.random() < 0.5 ? 'pilot' : 'alien',
            fromLeft ? -30 : width + 30,
            Math.random() * height
          )
        );
      }

      for (const b of bodies) {
        // Slowly settle back to a lazy drift after being knocked
        b.vx += (b.dx - b.vx) * 0.012;
        b.vy += (b.dy - b.vy) * 0.012;
        b.rotSpeed *= 0.996;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.rotSpeed;

        if (b.x < -50) b.x = width + 45;
        if (b.x > width + 50) b.x = -45;
        if (b.y < -50) b.y = height + 45;
        if (b.y > height + 50) b.y = -45;

        for (const jet of fighterJets) {
          bounceBody(b, jet.x, jet.y, jet.vx, jet.vy, 14 * jet.scale);
        }
        for (const ship of alienShips) {
          bounceBody(b, ship.x, ship.y, ship.vx, ship.vy, (ship.tier === 'cruiser' ? 24 : 15) * ship.scale);
        }
        for (const a of asteroids) {
          bounceBody(b, a.x, a.y, a.vx, a.vy, a.size);
        }
        drawBody(b);
      }
    }

    // ---------------------------------------------------------
    // MAIN 60FPS RENDER LOOP
    // ---------------------------------------------------------
    function tick() {
      ctx.clearRect(0, 0, width, height);

      // 1. Deep void gradient
      const bgGrad = ctx.createRadialGradient(
        width * 0.25,
        height * 0.15,
        20,
        width * 0.5,
        height * 0.55,
        Math.max(width, height) * 0.95
      );
      bgGrad.addColorStop(0, '#0a1226');
      bgGrad.addColorStop(0.45, '#050914');
      bgGrad.addColorStop(1, '#020308');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric galactic dust clouds (realistic muted contrast)
      const dust1 = ctx.createRadialGradient(width * 0.18, height * 0.28, 10, width * 0.18, height * 0.28, width * 0.42);
      dust1.addColorStop(0, 'rgba(30, 58, 138, 0.15)');
      dust1.addColorStop(0.55, 'rgba(15, 23, 42, 0.06)');
      dust1.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = dust1;
      ctx.fillRect(0, 0, width, height);

      const dust2 = ctx.createRadialGradient(width * 0.78, height * 0.76, 10, width * 0.78, height * 0.76, width * 0.38);
      dust2.addColorStop(0, 'rgba(88, 28, 135, 0.11)');
      dust2.addColorStop(0.5, 'rgba(153, 27, 27, 0.05)');
      dust2.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = dust2;
      ctx.fillRect(0, 0, width, height);

      // 2. Parallax stars
      for (const s of stars) {
        s.phase += s.twinkleSpeed;
        s.x -= 0.05 * s.depth;
        if (s.x < 0) s.x = width;
        const alpha = 0.35 + (Math.sin(s.phase) + 1) * 0.32;
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Subtle star diffraction cross on a few bright stars
        if (s.flare) {
          ctx.strokeStyle = s.tint;
          ctx.globalAlpha = alpha * 0.35;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - 6, s.y);
          ctx.lineTo(s.x + 6, s.y);
          ctx.moveTo(s.x, s.y - 6);
          ctx.lineTo(s.x, s.y + 6);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // 3. Distant realistic ringed planet
      drawRingedPlanet();

      // 4. Rocky asteroids & flaming meteors
      for (let i = 0; i < asteroids.length; i++) {
        const a = asteroids[i];
        a.x += a.vx;
        a.y += a.vy;
        a.rot += a.rotSpeed;
        drawAsteroid(a);
        if (a.y > height + 80 || a.x < -120 || a.x > width + 160) {
          asteroids[i] = makeAsteroid(false);
        }
      }

      // 4b. Floating dead aliens & lost pilots (bounce off anything that hits them)
      updateAndDrawBodies();

      // 5. Update & draw Alien Warships
      for (let i = 0; i < alienShips.length; i++) {
        const ship = alienShips[i];
        ship.x += ship.vx;
        ship.y += ship.vy + Math.sin(Date.now() * 0.001 + i) * 0.08;
        ship.angle = Math.atan2(ship.vy, ship.vx);
        if (ship.hitFlash > 0) ship.hitFlash -= 1;

        // Wrap smoothly around screen edges
        if (ship.x < -90) ship.x = width + 80;
        if (ship.x > width + 90) ship.x = -80;
        if (ship.y < 60) ship.vy = Math.abs(ship.vy) + 0.05;
        if (ship.y > height - 60) ship.vy = -Math.abs(ship.vy) - 0.05;

        // Alien return fire toward nearest fighter jet
        ship.fireCooldown -= 1;
        if (ship.fireCooldown <= 0 && fighterJets.length > 0) {
          const target = fighterJets[Math.floor(Math.random() * fighterJets.length)];
          const dx = target.x - ship.x;
          const dy = target.y - ship.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 620) {
            const aim = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.14;
            lasers.push({
              from: 'alien',
              x: ship.x + Math.cos(aim) * 18,
              y: ship.y + Math.sin(aim) * 18,
              vx: Math.cos(aim) * 7.2,
              vy: Math.sin(aim) * 7.2,
              color: '#f43f5e',
              life: 95,
            });
          }
          ship.fireCooldown = 110 + Math.floor(Math.random() * 130);
        }

        drawAlienWarship(ship);
      }

      // 6. Update & draw Dogfighting Fighter Jets
      for (let i = 0; i < fighterJets.length; i++) {
        const jet = fighterJets[i];

        // Pick closest alien warship to gently bank toward
        let nearest = null;
        let minDist = Infinity;
        for (const ship of alienShips) {
          const d = Math.hypot(ship.x - jet.x, ship.y - jet.y);
          if (d < minDist) {
            minDist = d;
            nearest = ship;
          }
        }

        if (nearest && minDist > 150) {
          const desired = Math.atan2(nearest.y - jet.y, nearest.x - jet.x);
          let diff = desired - jet.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          jet.angle += Math.max(-0.022, Math.min(0.022, diff));
        } else {
          // Bank smoothly away after a close flyby
          jet.angle += 0.018;
        }

        jet.vx = Math.cos(jet.angle) * jet.speed;
        jet.vy = Math.sin(jet.angle) * jet.speed;
        jet.x += jet.vx;
        jet.y += jet.vy;

        // Soft screen wrap
        if (jet.x < -70) { jet.x = width + 60; jet.trail = []; }
        if (jet.x > width + 70) { jet.x = -60; jet.trail = []; }
        if (jet.y < -70) { jet.y = height + 60; jet.trail = []; }
        if (jet.y > height + 70) { jet.y = -60; jet.trail = []; }

        jet.trail.push({ x: jet.x - Math.cos(jet.angle) * 12, y: jet.y - Math.sin(jet.angle) * 12 });
        if (jet.trail.length > 22) jet.trail.shift();

        // Fire rapid 3-shot laser burst when aimed near an alien warship
        jet.fireCooldown -= 1;
        if (nearest && jet.fireCooldown <= 0 && minDist < 540) {
          const toTarget = Math.atan2(nearest.y - jet.y, nearest.x - jet.x);
          let aimErr = Math.abs(toTarget - jet.angle);
          if (aimErr > Math.PI) aimErr = Math.PI * 2 - aimErr;
          if (aimErr < 0.42) {
            jet.burstLeft = 3;
            jet.burstDelay = 0;
            jet.fireCooldown = 75 + Math.floor(Math.random() * 75);
          }
        }

        if (jet.burstLeft > 0) {
          jet.burstDelay -= 1;
          if (jet.burstDelay <= 0) {
            const spread = (Math.random() - 0.5) * 0.06;
            const shotAngle = jet.angle + spread;
            lasers.push({
              from: 'jet',
              x: jet.x + Math.cos(shotAngle) * 16,
              y: jet.y + Math.sin(shotAngle) * 16,
              vx: Math.cos(shotAngle) * 10.5,
              vy: Math.sin(shotAngle) * 10.5,
              color: jet.accent,
              life: 80,
            });
            jet.burstLeft -= 1;
            jet.burstDelay = 6;
          }
        }

        drawFighterJet(jet);
      }

      // 7. Update & draw Laser Bolts + Collision Sparks
      for (let i = lasers.length - 1; i >= 0; i--) {
        const b = lasers[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 1;

        // Crisp glowing tracer bolt
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = b.from === 'jet' ? 2.1 : 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 2.1, b.y - b.vy * 2.1);
        ctx.stroke();

        // Bright white plasma core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 1.1, b.y - b.vy * 1.1);
        ctx.stroke();
        ctx.restore();

        let hit = false;
        if (b.from === 'jet') {
          for (let sIdx = 0; sIdx < alienShips.length; sIdx++) {
            const ship = alienShips[sIdx];
            const hitR = (ship.tier === 'cruiser' ? 26 : 16) * ship.scale;
            if (Math.hypot(b.x - ship.x, b.y - ship.y) < hitR) {
              hit = true;
              ship.hitFlash = 5;
              ship.hp -= 1;
              if (ship.hp <= 0) {
                spawnExplosion(ship.x, ship.y, '#f97316', ship.tier === 'cruiser' ? 1.55 : 1.05);
                // The wreck leaves fallen alien crew drifting in space
                const crewCount = ship.tier === 'cruiser' ? 3 : 2;
                for (let c = 0; c < crewCount; c++) {
                  addBody(
                    makeBody('alien', ship.x + (Math.random() - 0.5) * 24, ship.y + (Math.random() - 0.5) * 24, true)
                  );
                }
                // Respawn a fresh alien warship from the edge of space
                const fresh = makeAlienShip(sIdx);
                fresh.x = fresh.vx < 0 ? width + 60 : -60;
                alienShips[sIdx] = fresh;
              } else {
                spawnExplosion(b.x, b.y, b.color, 0.55);
              }
              break;
            }
          }
        } else {
          for (const jet of fighterJets) {
            if (Math.hypot(b.x - jet.x, b.y - jet.y) < 12 * jet.scale) {
              hit = true;
              spawnExplosion(b.x, b.y, '#f43f5e', 0.45);
              break;
            }
          }
        }

        if (hit || b.life <= 0 || b.x < -50 || b.x > width + 50 || b.y < -50 || b.y > height + 50) {
          lasers.splice(i, 1);
        }
      }

      // 8. Expanding shockwave rings & impact flashes
      for (let i = explosions.length - 1; i >= 0; i--) {
        const ex = explosions[i];
        ex.r += (ex.maxR - ex.r) * 0.16 + 0.8;
        ex.alpha -= 0.036;
        if (ex.alpha <= 0) {
          explosions.splice(i, 1);
          continue;
        }
        ctx.save();
        // Soft flash core
        const core = ctx.createRadialGradient(ex.x, ex.y, 0, ex.x, ex.y, ex.r);
        core.addColorStop(0, `rgba(255, 255, 255, ${ex.alpha * 0.8})`);
        core.addColorStop(0.4, `rgba(251, 146, 60, ${ex.alpha * 0.45})`);
        core.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
        ctx.fill();

        // Thin shockwave ring
        ctx.strokeStyle = ex.color;
        ctx.globalAlpha = ex.alpha * 0.65;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 9. Sparks & ember particles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.97;
        sp.vy *= 0.97;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = window.requestAnimationFrame(tick);
    }

    tick();

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="space-canvas" aria-hidden="true" />;
}
