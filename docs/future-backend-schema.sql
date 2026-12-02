-- WaiWai: proposed backend schema (NOT in use yet)
-- Today all data lives on the device via src/data/localStore.ts.
-- When accounts are added, an ApiStore implementing the DataStore interface
-- (src/data/types.ts) talks to an API backed by these tables.
-- Written for PostgreSQL (e.g. Supabase), but it's plain enough for any SQL engine.

CREATE TABLE users (
    user_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           TEXT UNIQUE,                 -- NULL for guest accounts
    display_name    TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    timezone        TEXT NOT NULL DEFAULT 'UTC'  -- streaks are counted in the user's local day
);

-- Mirrors the Settings type
CREATE TABLE user_settings (
    user_id         UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    theme           TEXT NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark', 'light', 'system')),
    show_characters BOOLEAN NOT NULL DEFAULT TRUE,
    show_jyutping   BOOLEAN NOT NULL DEFAULT TRUE,
    auto_play_audio BOOLEAN NOT NULL DEFAULT TRUE,
    speech_rate     NUMERIC(3,2) NOT NULL DEFAULT 0.85,
    voice_id        TEXT,                        -- device-specific; may move to a per-device table
    unlock_all      BOOLEAN NOT NULL DEFAULT FALSE,
    unlocked_units  TEXT[] NOT NULL DEFAULT '{}', -- tester mode: unit ids unlocked individually
    -- "About you" (optional, for practising your own introduction; NULL = the app's default)
    about_name      TEXT CHECK (char_length(about_name) <= 30),
    about_country   TEXT,                        -- option id from src/content/aboutYou.ts, e.g. 'australia'
    about_place     TEXT,
    about_job       TEXT,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (show_characters OR show_jyutping)
);

-- One row per finished lesson (mirrors LessonAttempt). The source of truth;
-- everything below can be rebuilt from it.
CREATE TABLE lesson_attempts (
    attempt_id        BIGSERIAL PRIMARY KEY,
    user_id           UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    lesson_id         TEXT NOT NULL,             -- e.g. 'u1-l2' (content ids live in the app bundle)
    started_at        TIMESTAMPTZ NOT NULL,
    finished_at       TIMESTAMPTZ NOT NULL,
    xp_earned         INT NOT NULL,
    correct_first_try INT NOT NULL,
    total_graded      INT NOT NULL,
    client_attempt_id TEXT,                      -- lets offline devices retry uploads safely
    UNIQUE (user_id, client_attempt_id)
);
CREATE INDEX ix_attempts_user_time ON lesson_attempts (user_id, finished_at DESC);

CREATE TABLE attempt_word_results (
    attempt_id  BIGINT NOT NULL REFERENCES lesson_attempts(attempt_id) ON DELETE CASCADE,
    word_id     TEXT NOT NULL,
    correct     INT NOT NULL DEFAULT 0,
    wrong       INT NOT NULL DEFAULT 0,
    PRIMARY KEY (attempt_id, word_id)
);

-- Rolled-up state for fast reads (mirrors Progress). Maintain in the API
-- transaction that inserts the attempt, or rebuild with views if preferred.
CREATE TABLE user_progress (
    user_id          UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    xp               INT NOT NULL DEFAULT 0,
    streak_current   INT NOT NULL DEFAULT 0,
    streak_longest   INT NOT NULL DEFAULT 0,
    last_active_date DATE
);

CREATE TABLE user_lesson_progress (
    user_id           UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    lesson_id         TEXT NOT NULL,
    completions       INT NOT NULL DEFAULT 0,
    best_accuracy     NUMERIC(4,3) NOT NULL DEFAULT 0,
    last_completed_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, lesson_id)
);

-- Per-word strength; drives a future "practise weak words" mode / spaced repetition
CREATE TABLE user_word_stats (
    user_id      UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    word_id      TEXT NOT NULL,
    seen         INT NOT NULL DEFAULT 0,
    correct      INT NOT NULL DEFAULT 0,
    wrong        INT NOT NULL DEFAULT 0,
    last_seen_at TIMESTAMPTZ,
    review_due   SMALLINT NOT NULL DEFAULT 0,   -- mistakes review: clean sessions still needed (a mistake sets 2)
    next_due_at  TIMESTAMPTZ,                   -- for spaced repetition later
    PRIMARY KEY (user_id, word_id)
);

-- Optional later: friends / leaderboards
-- CREATE TABLE friendships (user_id UUID, friend_id UUID, created_at TIMESTAMPTZ, PRIMARY KEY (user_id, friend_id));

-- ── WaiWai World ────────────────────────────────────────────────────
-- Mirrors MissionAttempt / WorldProgress in src/data/types.ts.
-- Kept separate from lesson_attempts so World practice never inflates lesson stats.
CREATE TABLE mission_attempts (
    attempt_id            BIGSERIAL PRIMARY KEY,
    user_id               UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    mission_id            TEXT NOT NULL,           -- e.g. 'cafe-say-hello'
    mode                  TEXT CHECK (mode IN ('guided', 'practice', 'speakPractice', 'speak')),  -- most help used; NULL on old rows
    started_at            TIMESTAMPTZ NOT NULL,
    completed_at          TIMESTAMPTZ,
    completed             BOOLEAN NOT NULL,
    first_attempt_correct INT NOT NULL,
    total_questions       INT NOT NULL,
    hints_used            INT NOT NULL DEFAULT 0,
    client_attempt_id     TEXT,
    UNIQUE (user_id, client_attempt_id)
);

-- Words that were part of an unsuitable response in a mission (for weak-word review later)
CREATE TABLE mission_attempt_mistakes (
    attempt_id BIGINT NOT NULL REFERENCES mission_attempts(attempt_id) ON DELETE CASCADE,
    word_id    TEXT NOT NULL,
    times      INT NOT NULL DEFAULT 1,
    PRIMARY KEY (attempt_id, word_id)
);

CREATE TABLE user_mission_progress (
    user_id            UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    mission_id         TEXT NOT NULL,
    completions        INT NOT NULL DEFAULT 0,
    best_accuracy      NUMERIC(4,3) NOT NULL DEFAULT 0,
    first_completed_at TIMESTAMPTZ,              -- XP is awarded only when this is first set
    last_completed_at  TIMESTAMPTZ,
    PRIMARY KEY (user_id, mission_id)
);

-- Each way of playing a mission, finished: the mission card's ring of four. last_completed_at is kept so
-- the app can suggest doing a mode again once it's been a while (practising that skill again).
CREATE TABLE user_mission_mode_progress (
    user_id            UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    mission_id         TEXT NOT NULL,
    mode               TEXT NOT NULL CHECK (mode IN ('guided', 'practice', 'speakPractice', 'speak')),
    completions        INT NOT NULL DEFAULT 0,
    best_accuracy      NUMERIC(4,3) NOT NULL DEFAULT 0,
    first_completed_at TIMESTAMPTZ NOT NULL,
    last_completed_at  TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, mission_id, mode)
);

-- ── WaiWai Chat ─────────────────────────────────────────────────────
-- Mirrors ChatSession / ChatProgress in src/data/types.ts and src/features/chat/types.ts.
-- Conversation content stays in the app bundle; content_version records which version was played.
CREATE TABLE chat_sessions (
    session_id       BIGSERIAL PRIMARY KEY,
    user_id          UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    conversation_id  TEXT NOT NULL,              -- e.g. 'weekend-plans'
    mode             TEXT NOT NULL CHECK (mode IN ('guided', 'challenge')),
    content_version  INT NOT NULL,
    current_node_id  TEXT NOT NULL,
    status           TEXT NOT NULL CHECK (status IN ('awaiting', 'completed', 'abandoned')),
    graded           INT NOT NULL DEFAULT 0,
    first_try        INT NOT NULL DEFAULT 0,
    hints_used       INT NOT NULL DEFAULT 0,
    started_at       TIMESTAMPTZ NOT NULL,
    last_activity_at TIMESTAMPTZ NOT NULL,
    completed_at     TIMESTAMPTZ,
    client_session_id TEXT,
    UNIQUE (user_id, client_session_id)
);
-- at most one unfinished session per conversation (the one "Continue" picks up)
CREATE UNIQUE INDEX one_open_chat_session ON chat_sessions (user_id, conversation_id) WHERE status = 'awaiting';

-- Every bubble as it was shown, so transcripts still make sense after the content changes
CREATE TABLE chat_turns (
    session_id  BIGINT NOT NULL REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    seq         INT NOT NULL,
    node_id     TEXT NOT NULL,
    speaker     TEXT NOT NULL CHECK (speaker IN ('them', 'me')),
    cantonese   TEXT NOT NULL,
    jyutping    TEXT NOT NULL,
    english     TEXT NOT NULL,
    reply_id    TEXT,                            -- learner turns only
    wrong_tries INT,                             -- wrong replies tried first (graded questions only)
    hinted      BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (session_id, seq)
);

CREATE TABLE user_chat_progress (
    user_id            UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    conversation_id    TEXT NOT NULL,
    mode               TEXT NOT NULL,
    best_stars         SMALLINT NOT NULL CHECK (best_stars BETWEEN 1 AND 3),
    best_accuracy      NUMERIC(4,3) NOT NULL,
    best_hints_used    INT NOT NULL,
    completions        INT NOT NULL DEFAULT 0,
    first_completed_at TIMESTAMPTZ NOT NULL,     -- XP is awarded only when this row is first created
    last_completed_at  TIMESTAMPTZ NOT NULL,
    last_session_id    BIGINT REFERENCES chat_sessions(session_id),
    PRIMARY KEY (user_id, conversation_id, mode)
);
