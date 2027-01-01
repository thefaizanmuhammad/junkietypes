export const presets = {
  time: [15, 30, 60, 90],
  words: [10, 25, 50, 100],
  passage: ['short', 'medium', 'long'],
};

export const defaults = {
  mode: 'time',
  time: 30,
  words: 25,
  passage: 'short',
  difficulty: 'easy',
  punctuation: false,
  numbers: false,
  strict: false,
  sound: false,
  smooth: true,
  size: 'medium',
  caret: 'line',
  animation: true,
};

export function preferences(saved) {
  const result = { ...defaults };
  const choices = {
    ...presets,
    mode: Object.keys(presets),
    difficulty: ['easy', 'hard'],
    size: ['small', 'medium', 'large'],
    caret: ['line', 'block', 'underline'],
  };
  for (const key of Object.keys(result)) {
    if (
      choices[key]?.includes(saved?.[key]) ||
      (typeof result[key] === 'boolean' && typeof saved?.[key] === 'boolean')
    ) {
      result[key] = saved[key];
    }
  }
  return result;
}

export function metrics(typed, targets, elapsed, attempts, mistakes) {
  let correct = 0;
  let raw = 0;
  for (let i = 0; i < typed.length; i++) {
    const word = typed[i];
    raw += word.length;
    for (let j = 0; j < word.length; j++) {
      if (word[j] === targets[i][j]) correct++;
    }
    if (i < typed.length - 1) {
      raw++;
      if (word.length === targets[i].length) correct++;
    }
  }
  const rate = elapsed > 0 ? 12000 / elapsed : 0;
  return {
    wpm: Math.round(correct * rate),
    raw: Math.round(raw * rate),
    accuracy: attempts ? Math.round((1000 * (attempts - mistakes)) / attempts) / 10 : null,
    mistakes,
    correct,
    characters: raw,
    elapsed,
  };
}

// All times are monotonic milliseconds. The DOM never owns the test clock.
export class Session {
  constructor(settings, targets) {
    this.settings = { ...settings };
    this.targets = [...targets];
    this.typed = [''];
    this.attempts = 0;
    this.mistakes = 0;
    this.start = null;
    this.end = null;
    this.duration = settings.mode === 'time' ? settings.time * 1000 : Infinity;
  }

  get index() {
    return this.typed.length - 1;
  }
  get word() {
    return this.typed[this.index];
  }
  get target() {
    return this.targets[this.index];
  }
  get state() {
    return this.end !== null ? 'finished' : this.start === null ? 'ready' : 'running';
  }

  elapsed(now) {
    return this.start === null
      ? 0
      : Math.min(this.duration, Math.max(0, (this.end ?? now) - this.start));
  }

  expire(now) {
    if (this.elapsed(now) >= this.duration) this.end = this.start + this.duration;
    return this.end !== null;
  }

  stats(now) {
    return metrics(this.typed, this.targets, this.elapsed(now), this.attempts, this.mistakes);
  }

  backspace(now) {
    if (this.expire(now)) return false;
    if (this.word.length) this.typed[this.index] = this.word.slice(0, -1);
    else if (this.index) this.typed.pop();
    else return false;
    return true;
  }

  input(key, now) {
    if (this.expire(now) || !/^[ -~]$/.test(key)) return false;
    const space = key === ' ';
    if (space && !this.word.length) return false;
    if (!space && this.word.length >= this.target.length + 8) return false;
    this.start ??= now;
    const match = space
      ? this.word.length === this.target.length
      : key === this.target[this.word.length];
    this.attempts++;
    if (!match) this.mistakes++;
    if (this.settings.strict && !match) return false;
    const last = this.index === this.targets.length - 1;
    if (space) {
      if (last) {
        if (this.duration === Infinity) this.end = now;
        return false;
      }
      this.typed.push('');
    } else {
      this.typed[this.index] += key;
      if (last && this.duration === Infinity && this.word.length >= this.target.length) this.end = now;
    }
    return true;
  }
}
