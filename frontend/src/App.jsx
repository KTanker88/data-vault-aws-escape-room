import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5006';

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'playing' | 'results'
  const [topics, setTopics] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [history, setHistory] = useState([]);
  const [playerLabel, setPlayerLabel] = useState('Danny');
  const [errorMsg, setErrorMsg] = useState('');

  // Active run state
  const [topicMode, setTopicMode] = useState('mixed');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState(null);
  const [answers, setAnswers] = useState([]); // { topic, correct }
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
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

  // Simple 1-second timer while playing
  useEffect(() => {
    if (screen !== 'playing') return undefined;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [screen]);

  async function startRound(mode) {
    try {
      setErrorMsg('');
      const res = await fetch(`${API_BASE}/api/questions?topic=${encodeURIComponent(mode)}`);
      if (!res.ok) {
        throw new Error('Could not load questions.');
      }
      const data = await res.json();
      setTopicMode(mode);
      setQuestions(data.questions || []);
      setRooms(data.rooms || rooms);
      setCurrentIdx(0);
      setSelectedKey(null);
      setAnswers([]);
      setElapsedSeconds(0);
      setSavedRecord(null);
      setScreen('playing');
    } catch {
      setErrorMsg('Failed to load questions from Flask API. Check that backend/app.py is running.');
    }
  }

  function handleSelectChoice(choiceKey) {
    if (selectedKey !== null) return;
    const currentQ = questions[currentIdx];
    const isCorrect = choiceKey === currentQ.correct_key;
    setSelectedKey(choiceKey);
    setAnswers((prev) => [...prev, { topic: currentQ.topic, correct: isCorrect }]);
  }

  async function handleNext() {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedKey(null);
      return;
    }

    // Round finished -> calculate stats and save to PostgreSQL
    setScreen('results');
    const score = answers.filter((a) => a.correct).length;
    const topicStats = computeTopicBreakdown(answers);
    const weakTopics = topicStats
      .filter((t) => t.correct < t.total)
      .map((t) => t.slug);

    setSavingResult(true);
    try {
      const res = await fetch(`${API_BASE}/api/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_label: playerLabel.trim() || 'Vault Agent',
          topic_mode: topicMode,
          score,
          total_questions: questions.length,
          elapsed_seconds: elapsedSeconds,
          weak_topics: weakTopics,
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

  function topicTitleBySlug(slug) {
    if (slug === 'mixed') return 'Mixed Run (All 4 Topics)';
    const found = topics.find((t) => t.slug === slug);
    return found ? `${found.day}: ${found.short_title}` : slug;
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

  const currentQuestion = questions[currentIdx];
  const currentScore = answers.filter((a) => a.correct).length;

  return (
    <div className="shell">
      {/* TOP HEADER */}
      <header className="hero">
        <div>
          <div className="hero-badge">AWS CLF-C02 Study Game • Week 5</div>
          <h1>🔐 Data Vault: AWS Escape Room</h1>
          <p>
            Solve plain-English AWS control-room clues to unlock all 3 rooms. Every clue teaches
            you the core concept and explains why the other choices are wrong.
          </p>
        </div>
        {screen !== 'home' && (
          <button className="btn btn-ghost" onClick={() => setScreen('home')}>
            ← Control Room Home
          </button>
        )}
      </header>

      {errorMsg && <div className="error-banner">{errorMsg}</div>}

      {/* =================================================
          SCREEN 1: HOME SCREEN
          ================================================= */}
      {screen === 'home' && (
        <>
          <section className="panel">
            <div className="panel-title">Start Your Escape Mission</div>
            <div className="panel-sub">
              Pick one Week 5 topic to focus on (6 clues across 3 rooms) or launch a Mixed Escape
              Run across all 4 CLF-C02 topics (9 clues across 3 rooms). Score 70%+ to unlock the
              Data Vault!
            </div>

            <div className="launch-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <label htmlFor="agent-name" style={{ fontWeight: 800, fontSize: 14 }}>
                  Agent Name:
                </label>
                <input
                  id="agent-name"
                  className="name-input"
                  maxLength={60}
                  value={playerLabel}
                  onChange={(e) => setPlayerLabel(e.target.value)}
                  placeholder="Your name (no login needed)"
                />
              </div>
              <button className="btn btn-primary" onClick={() => startRound('mixed')}>
                🚀 Start Mixed Escape Run (All 4 Topics)
              </button>
            </div>

            <div className="topic-grid">
              {topics.map((t) => (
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
                      Play {t.day} ({t.question_count} Clues)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SAVED POSTGRESQL RUN HISTORY */}
          <section className="panel">
            <div className="panel-title">🗄️ Recent Vault Runs (Saved in PostgreSQL)</div>
            <div className="panel-sub">
              Every completed game is stored locally in your PostgreSQL <code>game_results</code>{' '}
              table so you can track improvement over time.
            </div>
            {history.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: 14 }}>
                No completed runs saved yet — finish a round above to record your first escape!
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Agent</th>
                      <th>Mode</th>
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
                            {run.escaped ? '🔓 Escaped' : '🔒 Review Needed'}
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
          SCREEN 2: ACTIVE ESCAPE ROOM
          ================================================= */}
      {screen === 'playing' && currentQuestion && (
        <>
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
                <div className="stat-chip">
                  Clue {currentIdx + 1} / {questions.length}
                </div>
                <div className="stat-chip">
                  Score: {currentScore} / {answers.length}
                </div>
                <div className="stat-chip">⏱️ {formatTime(elapsedSeconds)}</div>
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
                    {isCleared ? '🔓 ' : isCurrent ? '🔑 ' : '🔒 '}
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

            {/* INSTANT TEACHING FEEDBACK AFTER ANSWERING */}
            {selectedKey !== null && (
              <div
                className={`teach-box ${
                  selectedKey === currentQuestion.correct_key ? 'is-right' : 'is-wrong'
                }`}
              >
                <div className="teach-banner">
                  {selectedKey === currentQuestion.correct_key
                    ? '✅ Lock Disarmed! You got it right.'
                    : `💡 Not quite — the right answer is ${currentQuestion.correct_key}. Here is how it works:`}
                </div>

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
                    {currentIdx + 1 < questions.length
                      ? 'Next Clue →'
                      : 'Finish & Unlock Vault →'}
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* =================================================
          SCREEN 3: FINAL VAULT DEBRIEF (RESULTS)
          ================================================= */}
      {screen === 'results' && (
        <>
          <section className="panel">
            {(() => {
              const total = questions.length || 1;
              const pct = Math.round((currentScore / total) * 100);
              const didEscape = pct >= 70;
              const breakdown = computeTopicBreakdown(answers);
              const weakList = breakdown.filter((b) => b.correct < b.total);

              return (
                <>
                  <div className={`results-hero ${didEscape ? 'escaped' : 'locked'}`}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: didEscape ? '#4ade80' : '#fbbf24' }}>
                      {didEscape
                        ? '🔓 VAULT UNLOCKED — YOU ESCAPED!'
                        : '🔒 VAULT STILL LOCKED — REVIEW & TRY AGAIN!'}
                    </div>
                    <div className="results-score">
                      {currentScore} / {total} ({pct}%)
                    </div>
                    <div style={{ color: '#94a3b8', fontSize: 14.5 }}>
                      Time: <strong>{formatTime(elapsedSeconds)}</strong> • Mode:{' '}
                      <strong>{topicTitleBySlug(topicMode)}</strong> •{' '}
                      {savingResult
                        ? 'Saving to PostgreSQL...'
                        : savedRecord
                        ? `Saved to PostgreSQL (Run #${savedRecord.id})`
                        : 'Local run complete'}
                    </div>
                  </div>

                  <div className="panel-title">Topic Breakdown & Study Plan</div>
                  <div className="panel-sub">
                    {weakList.length === 0
                      ? 'Awesome job — you nailed 100% of every topic in this round!'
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
                      🔁 Play Again
                    </button>
                    <button className="btn btn-success" onClick={() => startRound('mixed')}>
                      🚀 Try Mixed Run
                    </button>
                    <button className="btn btn-ghost" onClick={() => setScreen('home')}>
                      ← Back to Home
                    </button>
                  </div>
                </>
              );
            })()}
          </section>
        </>
      )}
    </div>
  );
}
