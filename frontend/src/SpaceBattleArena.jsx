/**
 * High-detail metallic sci-fi Fighter Jet SVGs (exported for both the Hangar & Battle Arena)
 * + Live Space Battle Arena with 3 escalating metallic Alien Boss Warships.
 */

export const FIGHTER_META = {
  beginner: {
    name: 'Viper Mk-I',
    tier: 'Beginner • Easy',
    accent: '#38bdf8',
    beamClass: 'beam-beginner',
  },
  intermediate: {
    name: 'Striker X-7',
    tier: 'Intermediate • Mid',
    accent: '#f59e0b',
    beamClass: 'beam-intermediate',
  },
  legend: {
    name: 'Titan Omega',
    tier: 'Legend • Hard',
    accent: '#c084fc',
    beamClass: 'beam-legend',
  },
};

export function FighterJetSvg({ fighterId = 'beginner', width = 132, height = 74 }) {
  const uid = `jet-${fighterId}`;

  if (fighterId === 'intermediate') {
    // STRIKER X-7: Twin-Tail Gunmetal & Gold Tactical Strike Fighter
    return (
      <svg viewBox="0 0 160 90" width={width} height={height} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-hull`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="45%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id={`${uid}-flame`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="rgba(245,158,11,0)" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>

        {/* Twin afterburner plumes */}
        <polygon points="4,34 32,29 32,39" fill={`url(#${uid}-flame)`} />
        <polygon points="4,56 32,51 32,61" fill={`url(#${uid}-flame)`} />

        {/* Rear twin swept stabilizers */}
        <polygon points="28,16 62,31 36,36 22,22" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
        <polygon points="28,74 62,59 36,54 22,68" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />

        {/* Aggressive forward-swept heavy strike wings */}
        <polygon points="54,32 96,10 112,14 82,36" fill={`url(#${uid}-hull)`} stroke="#94a3b8" strokeWidth="1.3" />
        <polygon points="54,58 96,80 112,76 82,54" fill={`url(#${uid}-hull)`} stroke="#94a3b8" strokeWidth="1.3" />

        {/* Gold tactical wing stripes */}
        <polygon points="74,23 94,13 102,15 80,27" fill={`url(#${uid}-gold)`} />
        <polygon points="74,67 94,77 102,75 80,63" fill={`url(#${uid}-gold)`} />

        {/* Wingtip dual pulse cannons */}
        <rect x="96" y="9" width="26" height="4.2" rx="2" fill="#475569" stroke="#fbbf24" strokeWidth="1" />
        <rect x="96" y="76.8" width="26" height="4.2" rx="2" fill="#475569" stroke="#fbbf24" strokeWidth="1" />
        <circle cx="122" cy="11.1" r="2.2" fill="#fef08a" />
        <circle cx="122" cy="78.9" r="2.2" fill="#fef08a" />

        {/* Heavy armored twin-engine fuselage */}
        <polygon
          points="28,28 52,27 106,35 148,45 106,55 52,63 28,62 34,45"
          fill={`url(#${uid}-hull)`}
          stroke="#cbd5e1"
          strokeWidth="1.4"
        />

        {/* Engine thruster nozzles */}
        <rect x="26" y="29.5" width="9" height="9" rx="2" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.1" />
        <rect x="26" y="51.5" width="9" height="9" rx="2" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.1" />

        {/* Center armor ridge & amber energy conduit */}
        <line x1="42" y1="45" x2="140" y2="45" stroke="#fbbf24" strokeWidth="1.4" opacity="0.75" />
        <polygon points="74,39 112,42 112,48 74,51" fill="#0f172a" opacity="0.55" />

        {/* Armored gold-tinted cockpit canopy */}
        <ellipse cx="89" cy="45" rx="17" ry="6.2" fill={`url(#${uid}-glass)`} stroke="#fde68a" strokeWidth="1.2" />
        <ellipse cx="93" cy="43.5" rx="8" ry="2" fill="#ffffff" opacity="0.45" />
      </svg>
    );
  }

  if (fighterId === 'legend') {
    // TITAN OMEGA: Heavy Assault Star-Dreadnought Fighter (Obsidian / Crimson / Hyper-Violet)
    return (
      <svg viewBox="0 0 166 94" width={width} height={height} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-hull`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="40%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#090d1a" />
          </linearGradient>
          <linearGradient id={`${uid}-core`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="50%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <linearGradient id={`${uid}-flame`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="rgba(192,132,252,0)" />
            <stop offset="55%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        {/* Triple hyper-violet thruster plumes */}
        <polygon points="2,30 30,25 30,35" fill={`url(#${uid}-flame)`} />
        <polygon points="0,47 32,41 32,53" fill={`url(#${uid}-flame)`} />
        <polygon points="2,64 30,59 30,69" fill={`url(#${uid}-flame)`} />

        {/* Wide outer dreadnought wings with layered stealth fins */}
        <polygon points="34,26 56,4 88,8 102,28 52,35" fill={`url(#${uid}-hull)`} stroke="#a855f7" strokeWidth="1.4" />
        <polygon points="34,68 56,90 88,86 102,66 52,59" fill={`url(#${uid}-hull)`} stroke="#a855f7" strokeWidth="1.4" />

        {/* Glowing violet wing energy veins */}
        <polyline points="50,24 64,12 86,14" fill="none" stroke="#e879f9" strokeWidth="1.8" opacity="0.85" />
        <polyline points="50,70 64,82 86,80" fill="none" stroke="#e879f9" strokeWidth="1.8" opacity="0.85" />

        {/* Twin forward heavy lance pods */}
        <polygon points="78,24 148,33 142,38 78,34" fill="#1e293b" stroke="#c084fc" strokeWidth="1.3" />
        <polygon points="78,70 148,61 142,56 78,60" fill="#1e293b" stroke="#c084fc" strokeWidth="1.3" />
        <circle cx="147" cy="34.5" r="2.8" fill="#fde047" />
        <circle cx="147" cy="59.5" r="2.8" fill="#fde047" />

        {/* Central armored fuselage */}
        <polygon
          points="26,26 60,24 126,38 158,47 126,56 60,70 26,68 32,47"
          fill={`url(#${uid}-hull)`}
          stroke="#e2e8f0"
          strokeWidth="1.4"
        />

        {/* Triple rear thruster housings */}
        <rect x="24" y="26" width="9" height="8" rx="2" fill="#0f172a" stroke="#c084fc" strokeWidth="1.1" />
        <rect x="24" y="42" width="10" height="10" rx="2" fill="#0f172a" stroke="#e879f9" strokeWidth="1.2" />
        <rect x="24" y="60" width="9" height="8" rx="2" fill="#0f172a" stroke="#c084fc" strokeWidth="1.1" />

        {/* Central particle reactor core */}
        <ellipse cx="64" cy="47" rx="11" ry="4.5" fill={`url(#${uid}-core)`} />

        {/* Crimson-violet stealth canopy */}
        <polygon points="84,41 118,44 124,47 118,50 84,53 78,47" fill="#3b0764" stroke="#f0abfc" strokeWidth="1.3" />
        <line x1="88" y1="45" x2="114" y2="46.5" stroke="#ffffff" strokeWidth="1.4" opacity="0.55" />
      </svg>
    );
  }

  // VIPER MK-I (Beginner): Sleek Stealth Titanium Recon Interceptor (Steel / Cyan)
  return (
    <svg viewBox="0 0 160 90" width={width} height={height} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-hull`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="48%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id={`${uid}-wing`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`${uid}-flame`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="rgba(56,189,248,0)" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#082f49" />
        </linearGradient>
      </defs>

      {/* Twin cyan afterburners */}
      <polygon points="8,38 34,34 34,42" fill={`url(#${uid}-flame)`} />
      <polygon points="8,52 34,48 34,56" fill={`url(#${uid}-flame)`} />

      {/* Swept stealth delta wings */}
      <polygon points="36,34 52,10 68,12 96,36" fill={`url(#${uid}-wing)`} stroke="#38bdf8" strokeWidth="1.3" />
      <polygon points="36,56 52,80 68,78 96,54" fill={`url(#${uid}-wing)`} stroke="#38bdf8" strokeWidth="1.3" />

      {/* Wing leading-edge cyan trim */}
      <line x1="54" y1="12" x2="94" y2="36" stroke="#7dd3fc" strokeWidth="1.5" opacity="0.7" />
      <line x1="54" y1="78" x2="94" y2="54" stroke="#7dd3fc" strokeWidth="1.5" opacity="0.7" />

      {/* Forward stabilizer canards */}
      <polygon points="94,35 110,27 116,38" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
      <polygon points="94,55 110,63 116,52" fill="#475569" stroke="#94a3b8" strokeWidth="1" />

      {/* Main needle fuselage */}
      <polygon
        points="30,33 66,31 124,39 152,45 124,51 66,59 30,57 36,45"
        fill={`url(#${uid}-hull)`}
        stroke="#cbd5e1"
        strokeWidth="1.3"
      />

      {/* Engine exhaust housings */}
      <rect x="28" y="34.5" width="8" height="7" rx="1.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
      <rect x="28" y="48.5" width="8" height="7" rx="1.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />

      {/* Nose railgun tip */}
      <rect x="136" y="43.5" width="18" height="3" rx="1.5" fill="#38bdf8" />

      {/* Reflective glass cockpit */}
      <ellipse cx="86" cy="45" rx="18" ry="5.5" fill={`url(#${uid}-glass)`} stroke="#bae6fd" strokeWidth="1.2" />
      <ellipse cx="90" cy="43.5" rx="9" ry="1.8" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

function AlienBossSvg({ roomNumber = 1 }) {
  const uid = `alien-boss-${roomNumber}`;

  if (roomNumber === 2) {
    // WAVE 2: HEAVY ASSAULT CRUISER (Dark gunmetal + amber plasma reactor, facing left)
    return (
      <svg viewBox="0 0 176 104" width="148" height="88" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-armor`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="rgba(245,158,11,0)" />
          </radialGradient>
        </defs>

        {/* Rear plasma propulsion glow */}
        <ellipse cx="158" cy="52" rx="14" ry="22" fill="rgba(245,158,11,0.22)" />

        {/* Upper & lower heavy armored weapon nacelles */}
        <polygon points="24,26 74,10 144,16 156,30 110,34 52,32" fill={`url(#${uid}-armor)`} stroke="#f59e0b" strokeWidth="1.5" />
        <polygon points="24,78 74,94 144,88 156,74 110,70 52,72" fill={`url(#${uid}-armor)`} stroke="#f59e0b" strokeWidth="1.5" />

        {/* Forward twin plasma barrels */}
        <rect x="8" y="23" width="26" height="5.5" rx="2" fill="#334155" stroke="#fbbf24" strokeWidth="1.1" />
        <rect x="8" y="75.5" width="26" height="5.5" rx="2" fill="#334155" stroke="#fbbf24" strokeWidth="1.1" />
        <circle cx="9" cy="25.7" r="2.6" fill="#fef08a" />
        <circle cx="9" cy="78.2" r="2.6" fill="#fef08a" />

        {/* Central armored cruiser hull */}
        <polygon
          points="16,52 46,34 128,32 162,42 156,52 162,62 128,72 46,70"
          fill={`url(#${uid}-armor)`}
          stroke="#94a3b8"
          strokeWidth="1.5"
        />

        {/* Metallic hull rib seams */}
        <line x1="58" y1="36" x2="58" y2="68" stroke="#64748b" strokeWidth="1.1" opacity="0.6" />
        <line x1="116" y1="34" x2="116" y2="70" stroke="#64748b" strokeWidth="1.1" opacity="0.6" />

        {/* Glowing amber reactor core */}
        <circle cx="86" cy="52" r="15" fill={`url(#${uid}-core)`} />
        <ellipse cx="86" cy="52" rx="12" ry="5.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
        <circle cx="44" cy="52" r="3.5" fill="#f59e0b" />
        <circle cx="132" cy="52" r="3.5" fill="#f59e0b" />
      </svg>
    );
  }

  if (roomNumber >= 3) {
    // WAVE 3: DREADNOUGHT FLAGSHIP (Colossal Obsidian & Crimson Capital Warship, facing left)
    return (
      <svg viewBox="0 0 192 116" width="166" height="100" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-armor`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="45%" stopColor="#1e1b2e" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#fb7185" />
            <stop offset="70%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="rgba(225,29,72,0)" />
          </radialGradient>
        </defs>

        {/* Menacing crimson shield aura */}
        <ellipse cx="96" cy="58" rx="84" ry="44" fill="rgba(244,63,94,0.10)" stroke="rgba(244,63,94,0.32)" strokeWidth="1.4" strokeDasharray="8 6" />

        {/* Massive upper & lower swept dreadnought wings */}
        <polygon points="18,30 68,6 154,12 178,34 128,40 54,38" fill={`url(#${uid}-armor)`} stroke="#f43f5e" strokeWidth="1.7" />
        <polygon points="18,86 68,110 154,104 178,82 128,76 54,78" fill={`url(#${uid}-armor)`} stroke="#f43f5e" strokeWidth="1.7" />

        {/* Quadruple capital ship cannons */}
        <rect x="6" y="27" width="28" height="5" rx="2" fill="#1e293b" stroke="#fb7185" strokeWidth="1.1" />
        <rect x="14" y="42" width="24" height="4.5" rx="2" fill="#1e293b" stroke="#fb7185" strokeWidth="1.1" />
        <rect x="14" y="69.5" width="24" height="4.5" rx="2" fill="#1e293b" stroke="#fb7185" strokeWidth="1.1" />
        <rect x="6" y="84" width="28" height="5" rx="2" fill="#1e293b" stroke="#fb7185" strokeWidth="1.1" />

        {/* Central tiered capital flagship hull */}
        <polygon
          points="14,58 44,36 144,32 182,46 172,58 182,70 144,84 44,80"
          fill={`url(#${uid}-armor)`}
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />

        {/* Crimson energy conduits along armor plating */}
        <polyline points="42,46 78,42 136,42" fill="none" stroke="#f43f5e" strokeWidth="1.8" opacity="0.8" />
        <polyline points="42,70 78,74 136,74" fill="none" stroke="#f43f5e" strokeWidth="1.8" opacity="0.8" />

        {/* Colossal crimson singularity reactor core */}
        <circle cx="96" cy="58" r="22" fill={`url(#${uid}-core)`} />
        <polygon points="74,58 96,48 118,58 96,68" fill="#ffe4e6" stroke="#f43f5e" strokeWidth="1.8" />
        <circle cx="96" cy="58" r="4.5" fill="#e11d48" />

        {/* Armored command bridge lights */}
        <rect x="132" y="54" width="20" height="8" rx="3" fill="#0f172a" stroke="#fb7185" strokeWidth="1.2" />
        <circle cx="138" cy="58" r="2" fill="#fde047" />
        <circle cx="146" cy="58" r="2" fill="#fde047" />
      </svg>
    );
  }

  // WAVE 1: ALIEN RAIDER WING (Sleek obsidian & emerald-plasma forward-swept alien stealth raider, facing left)
  return (
    <svg viewBox="0 0 160 92" width="132" height="76" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-armor`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="55%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="rgba(34,197,94,0)" />
        </radialGradient>
      </defs>

      {/* Forward-swept razor alien pincer wings */}
      <polygon points="16,24 68,14 130,30 102,42 46,36" fill={`url(#${uid}-armor)`} stroke="#4ade80" strokeWidth="1.4" />
      <polygon points="16,68 68,78 130,62 102,50 46,56" fill={`url(#${uid}-armor)`} stroke="#4ade80" strokeWidth="1.4" />

      {/* Central stealth fuselage */}
      <polygon
        points="28,46 60,34 128,36 146,46 128,56 60,58"
        fill={`url(#${uid}-armor)`}
        stroke="#94a3b8"
        strokeWidth="1.4"
      />

      {/* Glowing plasma emitters on pincer tips */}
      <circle cx="17" cy="24.5" r="3" fill="#4ade80" />
      <circle cx="17" cy="67.5" r="3" fill="#4ade80" />

      {/* Emerald plasma reactor eye */}
      <circle cx="82" cy="46" r="13" fill={`url(#${uid}-core)`} />
      <ellipse cx="82" cy="46" rx="10" ry="4.5" fill="#bbf7d0" stroke="#22c55e" strokeWidth="1.4" />
      <line x1="100" y1="46" x2="136" y2="46" stroke="#4ade80" strokeWidth="1.5" opacity="0.7" />
    </svg>
  );
}

export default function SpaceBattleArena({
  roomNumber,
  fighterId = 'beginner',
  playerHealth,
  alienHealth,
  battleEvent,
  regenBanner,
  questionTimer,
}) {
  const fighter = FIGHTER_META[fighterId] || FIGHTER_META.beginner;
  const bosses = {
    1: { name: 'Wave 1: Alien Raider Wing', accent: '#4ade80' },
    2: { name: 'Wave 2: Heavy Assault Cruiser', accent: '#f59e0b' },
    3: { name: 'Wave 3: Dreadnought Flagship', accent: '#f43f5e' },
  };
  const boss = bosses[roomNumber] || bosses[1];

  const isPlayerFiring = battleEvent === 'player-fire';
  const isAlienFiring = battleEvent === 'alien-fire';
  const isBossDown = battleEvent === 'boss-down' || alienHealth <= 0;

  const timerDanger = questionTimer <= 10;
  const timerWarn = questionTimer > 10 && questionTimer <= 18;

  return (
    <section className={`battle-arena ${isAlienFiring ? 'arena-shake' : ''}`} aria-label="Space battle status">
      {/* Top Health & 40s Timer HUD */}
      <div className="battle-hud">
        {/* Player Fighter Shield Bar */}
        <div className="hp-col">
          <div className="hp-label">
            <span>
              ✈️ {fighter.name}{' '}
              <span className="fighter-mini-tier" style={{ color: fighter.accent }}>
                ({fighter.tier})
              </span>
            </span>
            <strong className={playerHealth <= 35 ? 'hp-low' : 'hp-good'}>{playerHealth}% HP</strong>
          </div>
          <div className="hp-track">
            <div
              className={`hp-fill player-fill ${playerHealth <= 35 ? 'danger' : ''}`}
              style={{ width: `${Math.max(0, Math.min(100, playerHealth))}%` }}
            />
          </div>
        </div>

        {/* 40-Second Question Countdown */}
        <div className={`countdown-badge ${timerDanger ? 't-danger' : timerWarn ? 't-warn' : ''}`}>
          <span className="cd-label">TARGET LOCK TIMER</span>
          <span className="cd-val">⏱️ {questionTimer}s</span>
        </div>

        {/* Alien Boss Shield Bar */}
        <div className="hp-col">
          <div className="hp-label">
            <span>🛸 {boss.name}</span>
            <strong style={{ color: boss.accent }}>{Math.max(0, alienHealth)}% HP</strong>
          </div>
          <div className="hp-track">
            <div
              className="hp-fill alien-fill"
              style={{
                width: `${Math.max(0, Math.min(100, alienHealth))}%`,
                background: boss.accent,
              }}
            />
          </div>
        </div>
      </div>

      {/* Regen / New Bigger Boss Banner */}
      {regenBanner && <div className="regen-banner">{regenBanner}</div>}

      {/* Visual Combat Stage */}
      <div className="battle-stage">
        {/* LEFT: SELECTED REALISTIC FIGHTER JET */}
        <div className={`ship-wrap player-ship ${isAlienFiring ? 'ship-hit' : ''}`}>
          <FighterJetSvg fighterId={fighterId} width={136} height={78} />
          {isAlienFiring && <div className="hit-pop pop-red">-25% HULL!</div>}
        </div>

        {/* CENTER: LASER BEAMS */}
        <div className="beam-lane">
          {isPlayerFiring && (
            <div className={`laser-beam player-beam ${fighter.beamClass}`}>
              <span className="beam-core" />
            </div>
          )}
          {isAlienFiring && (
            <div className="laser-beam alien-beam">
              <span className="beam-core" />
            </div>
          )}
          {!isPlayerFiring && !isAlienFiring && (
            <div className="lane-status">
              {isBossDown ? '💥 ALIEN WARSHIP DESTROYED!' : '🎯 WEAPONS HOT — ANSWER TO FIRE'}
            </div>
          )}
        </div>

        {/* RIGHT: ESCALATING METALLIC ALIEN BOSS SHIP */}
        <div
          className={`ship-wrap alien-ship ${isPlayerFiring ? 'ship-hit' : ''} ${
            isBossDown ? 'ship-exploded' : ''
          }`}
        >
          <AlienBossSvg roomNumber={roomNumber} />
          {isPlayerFiring && <div className="hit-pop pop-green">DIRECT HIT! 💥</div>}
          {isBossDown && <div className="boom-burst">💥</div>}
        </div>
      </div>
    </section>
  );
}
