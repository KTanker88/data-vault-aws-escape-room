import { useEffect, useState } from 'react';
import SpaceBackdrop from './SpaceBackdrop.jsx';
import SpaceBattleArena, { FIGHTER_META, FighterJetSvg } from './SpaceBattleArena.jsx';
import gameAudio from './gameAudio.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:5006';
const QUESTION_SECONDS = 40;
const DAMAGE_PER_MISS = 25;

// Used if the Flask API has not been restarted yet, so the dropdown always works.
const FALLBACK_FIGHTERS = [
  {
    id: 'beginner',
    name: 'Viper Mk-I',
    class_name: 'Stealth Recon Interceptor',
    difficulty_label: 'Beginner',
    tier_tag: 'EASY • FOUNDATIONS',
    weapon: 'Cyan Plasma Railgun',
    accent: '#38bdf8',
    description: 'Core AWS CLF-C02 building blocks: Regions, AZs, IAM basics, S3, EC2, and pay-as-you-go fundamentals.',
    question_count: 20,
  },
  {
    id: 'intermediate',
    name: 'Striker X-7',
    class_name: 'Twin-Tail Strike Fighter',
    difficulty_label: 'Intermediate',
    tier_tag: 'MID • SCENARIOS',
    weapon: 'Twin Amber Pulse Cannons',
    accent: '#f59e0b',
    description: 'Real-world architecture scenarios: Multi-AZ failover, KMS, CloudFront, Savings Plans, and DR tradeoffs.',
    question_count: 20,
  },
  {
    id: 'legend',
    name: 'Titan Omega',
    class_name: 'Heavy Assault Starfighter',
    difficulty_label: 'Legend',
    tier_tag: 'HARD • EXAM TRAPS',
    weapon: 'Hyper-Violet Particle Lance',
    accent: '#c084fc',
    description: 'Exam-day tricky distinctions: WAF vs Shield, GuardDuty vs Macie, Gateway Endpoints, and RPO vs RTO.',
    question_count: 20,
  },
];

const DIFFICULTY_LABELS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  legend: 'Legend',
};

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'playing' | 'results'
  const [topics, setTopics] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [fighters, setFighters] = useState([]);
  const [totalBankCount, setTotalBankCount] = useState(60);
  const [history, setHistory] = useState([]);

  const [playerLabel, setPlayerLabel] = useState('Danny');
  const [difficulty, setDifficulty] = useState('beginner'); // 'beginner' | 'intermediate' | 'legend'
  const [roundSize, setRoundSize] = useState(9); // 6 = Quick, 9 = Standard, 12 = Exam Sprint
  const [spaceFx, setSpaceFx] = useState(true);
  const [soundOn, setSoundOn] = useState(false); // browsers need a click before sound can play
  const [errorMsg, setErrorMsg] = useState('');

  // Active game + space battle state
  const [topicMode, setTopicMode] = useState('mixed');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState(null); // 'A'|'B'|'C'|'D'|'TIMEOUT'|null
  const [answers, setAnswers] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Space combat mechanics
  const [questionTimer, setQuestionTimer] = useState(QUESTION_SECONDS);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [alienHealth, setAlienHealth] = useState(100);
  const [battleEvent, setBattleEvent] = useState('idle'); // 'idle' | 'player-fire' | 'alien-fire' | 'boss-down'
  const [regenBanner, setRegenBanner] = useState('');
  const [hullBreached, setHullBreached] = useState(false);

  const [savingResult, setSavingResult] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);

  async function loadHomeData() {
    try {
      setErrorMsg('');
      const [topicsRes, resultsRes] = await Promise.all([
        fetch(`${API_BASE}/api/topics`),
        fetch(`${API_BASE}/api/results`),
      ]);
      if (topicsRes.ok) {
        const data = await topicsRes.json();
        setTopics(data.topics || []);
        setRooms(data.rooms || []);
        setFighters(data.fighters || []);
        if (data.total_questions) setTotalBankCount(data.total_questions);
      }
      if (resultsRes.ok) {
        setHistory(await resultsRes.json());
      }
    } catch {
      setErrorMsg(
        'Cannot reach Flask API at http://127.0.0.1:5006. Start the backend first (see README.md).'
      );
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  // Switch music mood: calm on the Flight Deck, fast during battle
  useEffect(() => {
    gameAudio.setMode(screen === 'playing' ? 'battle' : 'home');
  }, [screen]);

  // Beep each second when the question timer is almost out
  useEffect(() => {
    if (screen === 'playing' && selectedKey === null && questionTimer > 0 && questionTimer <= 5) {
      gameAudio.tick();
    }
  }, [questionTimer, screen, selectedKey]);

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    gameAudio.setEnabled(next); // runs inside the click, so the browser allows audio
    gameAudio.setMode(screen === 'playing' ? 'battle' : 'home');
    if (next) gameAudio.correct();
  }

  // Total elapsed run timer while playing
  useEffect(() => {
    if (screen !== 'playing') return undefined;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [screen]);

  // 40-second countdown timer per question (pauses once answered so you can read the lesson!)
  useEffect(() => {
    if (screen !== 'playing' || selectedKey !== null || !questions[currentIdx]) {
      return undefined;
    }
    const id = setInterval(() => {
      setQuestionTimer((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, currentIdx, selectedKey, questions]);

  async function startRound(mode) {
    try {
      setErrorMsg('');
      const limitParam = mode === 'mixed' ? roundSize : 5;
      const res = await fetch(
        `${API_BASE}/api/questions?topic=${encodeURIComponent(mode)}&difficulty=${encodeURIComponent(
          difficulty
        )}&limit=${limitParam}`
      );
      if (!res.ok) throw new Error('Could not load questions.');
      const data = await res.json();
      setTopicMode(mode);
      setQuestions(data.questions || []);
      setRooms(data.rooms || rooms);
      setCurrentIdx(0);
      setSelectedKey(null);
      setAnswers([]);
      setElapsedSeconds(0);
      setQuestionTimer(QUESTION_SECONDS);
      setPlayerHealth(100);
      setAlienHealth(100);
      setBattleEvent('idle');
      setRegenBanner('');
      setHullBreached(false);
      setSavedRecord(null);
      setScreen('playing');
    } catch {
      setErrorMsg('Failed to load questions from Flask API. Check that backend/app.py is running.');
    }
  }

  function countQuestionsInRoom(roomNum) {
    return questions.filter((q) => q.room_number === roomNum).length || 1;
  }

  function triggerBattleShot(type) {
    setBattleEvent(type);
    setTimeout(() => {
      setBattleEvent((curr) => (curr === type ? 'idle' : curr));
    }, 950);
  }

  function handleTimeout() {
    if (selectedKey !== null) return;
    const currentQ = questions[currentIdx];
    if (!currentQ) return;
    setSelectedKey('TIMEOUT');
    gameAudio.alienFire();
    gameAudio.wrong();
    setAnswers((prev) => [...prev, { topic: currentQ.topic, correct: false }]);
    triggerBattleShot('alien-fire');
    setPlayerHealth((hp) => {
      const next = Math.max(0, hp - DAMAGE_PER_MISS);
      if (next === 0) setHullBreached(true);
      return next;
    });
  }

  function handleSelectChoice(choiceKey) {
    if (selectedKey !== null) return;
    const currentQ = questions[currentIdx];
    const isCorrect = choiceKey === currentQ.correct_key;
    setSelectedKey(choiceKey);
    setAnswers((prev) => [...prev, { topic: currentQ.topic, correct: isCorrect }]);

    if (isCorrect) {
      const roomCount = countQuestionsInRoom(currentQ.room_number);
      const hitDamage = Math.ceil(100 / roomCount);
      gameAudio.laser(difficulty);
      gameAudio.correct();
      if (alienHealth - hitDamage <= 0) gameAudio.explosion();
      setAlienHealth((hp) => {
        const next = Math.max(0, hp - hitDamage);
        triggerBattleShot(next === 0 ? 'boss-down' : 'player-fire');
        return next;
      });
    } else {
      gameAudio.alienFire();
      gameAudio.wrong();
      triggerBattleShot('alien-fire');
      setPlayerHealth((hp) => {
        const next = Math.max(0, hp - DAMAGE_PER_MISS);
        if (next === 0) setHullBreached(true);
        return next;
      });
    }
  }

  async function finishAndSave(finalAnswers, breached = false) {
    setScreen('results');
    const score = finalAnswers.filter((a) => a.correct).length;
    if (!breached && score / (questions.length || 1) >= 0.7) gameAudio.victory();
    else gameAudio.defeat();
    const topicStats = computeTopicBreakdown(finalAnswers);
    const weakTopics = topicStats
      .filter((t) => t.correct < t.total)
      .map((t) => t.slug);

    setSavingResult(true);
    try {
      const res = await fetch(`${API_BASE}/api/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_label: playerLabel.trim() || 'Star Pilot',
          topic_mode: topicMode,
          difficulty,
          score,
          total_questions: questions.length,
          elapsed_seconds: elapsedSeconds,
          weak_topics: breached ? Array.from(new Set([...weakTopics])) : weakTopics,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setSavedRecord(created);
        setHistory((prev) => [created, ...prev].slice(0, 15));
      }
    } catch {
      setErrorMsg('Round finished, but could not save to PostgreSQL.');
    } finally {
      setSavingResult(false);
    }
  }

  async function handleNext() {
    if (hullBreached || currentIdx + 1 >= questions.length) {
      await finishAndSave(answers, hullBreached);
      return;
    }

    const prevRoom = questions[currentIdx].room_number;
    const nextIdx = currentIdx + 1;
    const nextRoom = questions[nextIdx].room_number;

    setCurrentIdx(nextIdx);
    setSelectedKey(null);
    setQuestionTimer(QUESTION_SECONDS);
    setBattleEvent('idle');

    // New Wave / Bigger Alien Warship -> Regenerate player shields to 100%!
    if (nextRoom > prevRoom) {
      setPlayerHealth(100);
      setAlienHealth(100);
      gameAudio.powerUp();
      const bossNames = {
        2: 'Heavy Assault Cruiser',
        3: 'Dreadnought Flagship',
      };
      setRegenBanner(
        `💥 Wave ${prevRoom} Destroyed! 🛡️ Fighter Shields Regenerated to 100% — Incoming Warship: ${
          bossNames[nextRoom] || 'Boss Warship'
        }!`
      );
      setTimeout(() => setRegenBanner(''), 4500);
    }
  }

  function topicTitleBySlug(rawMode) {
    if (!rawMode) return '';
    const [slug, diffTag] = String(rawMode).split(':');
    let baseLabel = slug;
    if (slug === 'mixed') {
      baseLabel = 'Mixed Run (All 4 Topics)';
    } else {
      const found = topics.find((t) => t.slug === slug);
      baseLabel = found ? `${found.day}: ${found.short_title}` : slug;
    }
    if (diffTag && DIFFICULTY_LABELS[diffTag]) {
      return `${baseLabel} • ${DIFFICULTY_LABELS[diffTag]}`;
    }
    return baseLabel;
  }

  function computeTopicBreakdown(answerList) {
    const map = new Map();
    for (const a of answerList) {
      if (!map.has(a.topic)) {
        map.set(a.topic, { slug: a.topic, correct: 0, total: 0 });
      }
      const entry = map.get(a.topic);
      entry.total += 1;
      if (a.correct) entry.correct += 1;
    }
    return Array.from(map.values());
  }

  const fighterList = fighters.length > 0 ? fighters : FALLBACK_FIGHTERS;
  const activeFighter =
    fighterList.find((f) => f.id === difficulty) || FALLBACK_FIGHTERS[0];

  const currentQuestion = questions[currentIdx];
  const currentScore = answers.filter((a) => a.correct).length;

  return (
    <>
      <SpaceBackdrop enabled={spaceFx} />
      <div className="shell">
        {/* TOP HEADER */}
        <header className="hero">
          <div>
            <div className="hero-badge">🛸 AWS CLF-C02 Space Combat Exam Trainer • {totalBankCount} Questions</div>
            <h1>🚀 Cloud Defender: Alien Fleet</h1>
            <p>
              Pick your fighter jet to lock in your exam difficulty—<strong>Beginner</strong> (Easy),{' '}
              <strong>Intermediate</strong> (Mid Scenarios), or <strong>Legend</strong> (Hard Exam Traps).
              Your mission: <strong>save Planet Nimbus</strong> from the alien invasion. Answer in 40 seconds to fire
              lasers at escalating alien warships; clear a wave to regenerate shields back to 100%!
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" onClick={toggleSound}>
              {soundOn ? '🔊 Sound: ON' : '🔇 Sound: OFF (click for music)'}
            </button>
            <button className="btn btn-ghost" onClick={() => setSpaceFx((v) => !v)}>
              {spaceFx ? '🌌 Battle FX: ON' : '🌌 Battle FX: OFF'}
            </button>
            {screen !== 'home' && (
              <button className="btn btn-ghost" onClick={() => setScreen('home')}>
                ← Flight Deck
              </button>
            )}
          </div>
        </header>

        {errorMsg && <div className="error-banner">{errorMsg}</div>}

        {/* =================================================
            SCREEN 1: FLIGHT DECK + FIGHTER HANGAR
            ================================================= */}
        {screen === 'home' && (
          <>
            {/* FIGHTER JET HANGAR = DIFFICULTY SELECTOR */}
            <section className="panel">
              <div className="panel-title">✈️ Step 1: Choose Your Fighter Jet &amp; Exam Difficulty</div>
              <div className="panel-sub">
                Your fighter jet controls the CLF-C02 question tier you face. Start on{' '}
                <strong>Beginner</strong> to build foundations, step up to <strong>Intermediate</strong>{' '}
                for architecture scenarios, or fly <strong>Legend</strong> to master hard exam-day traps.
              </div>

              <div className="fighter-picker" style={{ '--fighter-accent': activeFighter.accent }}>
                <div className="fighter-select-col">
                  <label htmlFor="fighter-select" className="fighter-select-label">
                    Fighter jet (this sets your difficulty):
                  </label>
                  <select
                    id="fighter-select"
                    className="fighter-select"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    {fighterList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} — {f.difficulty_label}
                      </option>
                    ))}
                  </select>

                  <div className="fighter-info" style={{ marginTop: 14 }}>
                    <span
                      className="fighter-tier-pill"
                      style={{ color: activeFighter.accent, borderColor: activeFighter.accent }}
                    >
                      {activeFighter.tier_tag}
                    </span>
                    <h3 style={{ marginTop: 10 }}>
                      {activeFighter.name} —{' '}
                      <span style={{ color: activeFighter.accent }}>{activeFighter.difficulty_label}</span>
                    </h3>
                    <div className="fighter-class">
                      {activeFighter.class_name} • {activeFighter.weapon}
                    </div>
                    <p>{activeFighter.description}</p>
                    <p style={{ marginTop: 6, fontWeight: 800 }}>
                      {activeFighter.question_count} questions in this tier
                    </p>
                  </div>
                </div>

                <div className="fighter-bay fighter-preview">
                  <FighterJetSvg fighterId={activeFighter.id} width={230} height={128} />
                </div>
              </div>
            </section>

            {/* STEP 2: LAUNCH MIXED OR TOPIC MISSION */}
            <section className="panel">
              <div className="panel-title">🌍 Step 2: Launch Your Mission — Save Planet Nimbus</div>
              <div className="panel-sub">
                Selected Jet:{' '}
                <strong style={{ color: activeFighter.accent }}>
                  {activeFighter.name} ({activeFighter.difficulty_label} Questions)
                </strong>{' '}
                • 100% starting hull • 40s per target • Shields regenerate to 100% after each boss wave!
              </div>

              <div className="launch-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <label htmlFor="agent-name" style={{ fontWeight: 800, fontSize: 14 }}>
                    Pilot:
                  </label>
                  <input
                    id="agent-name"
                    className="name-input"
                    maxLength={60}
                    value={playerLabel}
                    onChange={(e) => setPlayerLabel(e.target.value)}
                    placeholder="Your callsign"
                  />
                  <div className="length-pills" role="group" aria-label="Round length">
                    {[
                      { size: 6, label: 'Quick (6)' },
                      { size: 9, label: 'Standard (9)' },
                      { size: 12, label: 'Exam Sprint (12)' },
                    ].map((opt) => (
                      <button
                        key={opt.size}
                        type="button"
                        className={`len-pill ${roundSize === opt.size ? 'active' : ''}`}
                        onClick={() => setRoundSize(opt.size)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="btn btn-primary" onClick={() => startRound('mixed')}>
                  🚀 Launch {activeFighter.difficulty_label} Mixed Run ({roundSize} Targets)
                </button>
              </div>

              <div className="topic-grid">
                {topics.map((t) => {
                  const tierCount = t.counts_by_difficulty?.[difficulty] ?? 5;
                  return (
                    <div key={t.slug} className="topic-card">
                      <div>
                        <span className="day-pill">{t.day}</span>
                        <h3>{t.title}</h3>
                        <p>{t.description}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <a
                          className="source-link"
                          href={t.source_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          📖 {t.source_label} ↗
                        </a>
                        <button className="btn btn-ghost" onClick={() => startRound(t.slug)}>
                          Fly {t.day} ({tierCount} {activeFighter.difficulty_label} Targets)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SAVED POSTGRESQL RUN HISTORY */}
            <section className="panel">
              <div className="panel-title">🗄️ Recent Battle Logs (Saved in PostgreSQL)</div>
              <div className="panel-sub">
                Every completed mission is saved locally in your PostgreSQL <code>game_results</code>{' '}
                table so you can track your CLF-C02 readiness across Beginner, Intermediate, and Legend tiers.
              </div>
              {history.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: 14 }}>
                  No battles saved yet — pick a fighter jet and launch your first mission above!
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Pilot</th>
                        <th>Mission &amp; Tier</th>
                        <th>Score</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>Topics to Review</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((run) => (
                        <tr key={run.id}>
                          <td><strong>{run.player_label}</strong></td>
                          <td>{topicTitleBySlug(run.topic_mode)}</td>
                          <td>
                            {run.score} / {run.total_questions} (
                            {Math.round((run.score / run.total_questions) * 100)}%)
                          </td>
                          <td>{formatTime(run.elapsed_seconds)}</td>
                          <td>
                            <span className={`status-tag ${run.escaped ? 'tag-ok' : 'tag-warn'}`}>
                              {run.escaped ? '🌍 Planet Saved' : '🛡️ Review Needed'}
                            </span>
                          </td>
                          <td>
                            {run.weak_topics && run.weak_topics.length > 0
                              ? run.weak_topics.map(topicTitleBySlug).join(', ')
                              : 'All mastered!'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* =================================================
            SCREEN 2: LIVE SPACE BATTLE
            ================================================= */}
        {screen === 'playing' && currentQuestion && (
          <>
            <SpaceBattleArena
              roomNumber={currentQuestion.room_number}
              fighterId={difficulty}
              playerHealth={playerHealth}
              alienHealth={alienHealth}
              battleEvent={battleEvent}
              regenBanner={regenBanner}
              questionTimer={questionTimer}
            />

            <section className="panel">
              <div className="hud-bar">
                <div>
                  <div style={{ fontSize: 13, color: '#38bdf8', fontWeight: 800 }}>
                    {currentQuestion.room_name}
                  </div>
                  <div style={{ fontSize: 13.5, color: '#94a3b8' }}>
                    {currentQuestion.room_subtitle}
                  </div>
                </div>
                <div className="hud-stats">
                  <div className="stat-chip" style={{ borderColor: activeFighter.accent, color: activeFighter.accent }}>
                    ✈️ {activeFighter.difficulty_label}
                  </div>
                  <div className="stat-chip">
                    Target {currentIdx + 1} / {questions.length}
                  </div>
                  <div className="stat-chip">
                    Score: {currentScore} / {answers.length}
                  </div>
                  <div className="stat-chip">Total: {formatTime(elapsedSeconds)}</div>
                </div>
              </div>

              <div className="rooms-rail">
                {rooms.map((rm) => {
                  const isCleared = currentQuestion.room_number > rm.number;
                  const isCurrent = currentQuestion.room_number === rm.number;
                  return (
                    <div
                      key={rm.number}
                      className={`room-step ${isCleared ? 'cleared' : ''} ${isCurrent ? 'current' : ''}`}
                    >
                      {isCleared ? '💥 ' : isCurrent ? '🎯 ' : '🔒 '}
                      {rm.name}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel">
              <div className="clue-meta">
                <span>{topicTitleBySlug(currentQuestion.topic)}</span>
                <span>{currentQuestion.clue_title}</span>
              </div>

              <div className="clue-prompt">{currentQuestion.prompt}</div>

              <div className="choices-list">
                {currentQuestion.choices.map((ch) => {
                  const isPicked = selectedKey === ch.key;
                  const isRight = ch.key === currentQuestion.correct_key;
                  let stateClass = '';
                  if (selectedKey !== null) {
                    if (isRight) stateClass = 'correct';
                    else if (isPicked) stateClass = 'wrong';
                  }
                  return (
                    <button
                      key={ch.key}
                      className={`choice-btn ${stateClass}`}
                      disabled={selectedKey !== null}
                      onClick={() => handleSelectChoice(ch.key)}
                    >
                      <span className="choice-key">{ch.key}</span>
                      <span>{ch.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* INSTANT TEACHING FEEDBACK AFTER ANSWERING OR TIMEOUT */}
              {selectedKey !== null && (
                <div
                  className={`teach-box ${
                    selectedKey === currentQuestion.correct_key ? 'is-right' : 'is-wrong'
                  }`}
                >
                  <div className="teach-banner">
                    {selectedKey === currentQuestion.correct_key
                      ? '⚡ Direct Laser Hit! You nailed it.'
                      : selectedKey === 'TIMEOUT'
                      ? `⏱️ Time's up (40s)! The alien warship fired (-25% hull). Correct answer: ${currentQuestion.correct_key}.`
                      : `💥 Alien warship returned fire (-25% hull)! The right answer is ${currentQuestion.correct_key}.`}
                  </div>

                  {hullBreached && (
                    <div className="error-banner">
                      🚨 Your fighter hit 0% hull! Read the lesson below, then review your debrief and relaunch.
                    </div>
                  )}

                  <div className="teach-plain">
                    <strong>Plain-English Lesson:</strong> {currentQuestion.plain_explanation}
                  </div>

                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 6, color: '#94a3b8' }}>
                      Why every choice is right or wrong:
                    </div>
                    <ul className="reasons-list">
                      {currentQuestion.choices.map((ch) => {
                        const isCorrectChoice = ch.key === currentQuestion.correct_key;
                        return (
                          <li
                            key={ch.key}
                            className={isCorrectChoice ? 'reason-correct' : ''}
                          >
                            <strong>
                              {ch.key} ({ch.text}):
                            </strong>{' '}
                            {currentQuestion.choice_reasons[ch.key]}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      marginTop: 4,
                    }}
                  >
                    <a
                      className="source-link"
                      href={currentQuestion.source_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      📖 Official AWS Reference: {currentQuestion.source_label} ↗
                    </a>

                    <button className="btn btn-primary" onClick={handleNext}>
                      {hullBreached
                        ? 'View Battle Debrief →'
                        : currentIdx + 1 < questions.length
                        ? questions[currentIdx + 1].room_number > currentQuestion.room_number
                          ? '🚀 Face Bigger Warship (Regen 100% HP) →'
                          : 'Next Target (40s) →'
                        : 'Finish Battle & View Debrief →'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {/* =================================================
            SCREEN 3: FINAL BATTLE DEBRIEF
            ================================================= */}
        {screen === 'results' && (
          <section className="panel">
            {(() => {
              const total = questions.length || 1;
              const pct = Math.round((currentScore / total) * 100);
              const didEscape = !hullBreached && pct >= 70;
              const breakdown = computeTopicBreakdown(answers);
              const weakList = breakdown.filter((b) => b.correct < b.total);

              return (
                <>
                  <div className={`results-hero ${didEscape ? 'escaped' : 'locked'}`}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: didEscape ? '#4ade80' : '#fbbf24' }}>
                      {hullBreached
                        ? '💥 HULL BREACHED — REGROUP & RELAUNCH!'
                        : didEscape
                        ? '🌍 PLANET NIMBUS SAVED — THE ALIEN FLEET IS DEFEATED!'
                        : '🛡️ PLANET NIMBUS STILL UNDER ATTACK — REVIEW & RELAUNCH!'}
                    </div>
                    <div className="results-score">
                      {currentScore} / {total} ({pct}%)
                    </div>
                    <div style={{ color: '#94a3b8', fontSize: 14.5 }}>
                      Fighter: <strong style={{ color: activeFighter.accent }}>{activeFighter.name} ({activeFighter.difficulty_label})</strong>{' '}
                      • Final Hull: <strong>{playerHealth}%</strong> • Time:{' '}
                      <strong>{formatTime(elapsedSeconds)}</strong> • Mode:{' '}
                      <strong>{topicTitleBySlug(topicMode)}</strong> •{' '}
                      {savingResult
                        ? 'Saving to PostgreSQL...'
                        : savedRecord
                        ? `Saved to PostgreSQL (Run #${savedRecord.id})`
                        : 'Local run complete'}
                    </div>
                  </div>

                  <div className="panel-title">Topic Breakdown &amp; Study Plan</div>
                  <div className="panel-sub">
                    {weakList.length === 0
                      ? `Awesome flying! You nailed 100% of every topic on ${activeFighter.difficulty_label} difficulty.`
                      : 'Focus your next review on the highlighted topics below:'}
                  </div>

                  <div className="breakdown-grid">
                    {breakdown.map((b) => {
                      const needsReview = b.correct < b.total;
                      return (
                        <div
                          key={b.slug}
                          className={`breakdown-card ${needsReview ? 'needs-review' : ''}`}
                        >
                          <div style={{ fontWeight: 800 }}>{topicTitleBySlug(b.slug)}</div>
                          <div style={{ fontSize: 20, fontWeight: 900 }}>
                            {b.correct} / {b.total}
                          </div>
                          <span className={`status-tag ${needsReview ? 'tag-warn' : 'tag-ok'}`}>
                            {needsReview ? '📌 Review This Topic' : '✅ Mastered'}
                          </span>
                          {needsReview && (
                            <button
                              className="btn btn-ghost"
                              onClick={() => startRound(b.slug)}
                            >
                              Practice This Topic →
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
                    <button className="btn btn-primary" onClick={() => startRound(topicMode)}>
                      🔁 Fly Again ({activeFighter.difficulty_label})
                    </button>
                    <button className="btn btn-success" onClick={() => startRound('mixed')}>
                      🚀 Mixed Run ({activeFighter.difficulty_label})
                    </button>
                    <button className="btn btn-ghost" onClick={() => setScreen('home')}>
                      ← Back to Hangar
                    </button>
                  </div>
                </>
              );
            })()}
          </section>
        )}
      </div>
    </>
  );
}
