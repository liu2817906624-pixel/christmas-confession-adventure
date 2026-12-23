import {SOUNDTRACK} from './soundtrack.mjs?v=66';

const GUIDE_TRACKS = {
  greeting: {
    title: 'Jingle Bells',
    caption: 'PIANO MUSIC BOX · LOOP',
    step: 430,
    notes: [3, 3, 3, 3, 3, 3, 3, 5, 1, 2, 3, 4, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 3, 2, 5]
  },
  night: {
    title: 'Snowfall at Midnight',
    caption: 'ORIGINAL CHRISTMAS NOCTURNE · LOOP',
    step: 630,
    notes: [5, 3, 2, 1, 2, 3, 5, 4, 3, 1, 2, 3, 2, 1, 5, 5, 6, 5, 3, 2, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1, 1, 5],
    bass: [1, 4, 6, 5]
  },
  horror: {
    title: 'Christmas Horror',
    caption: 'ORIGINAL DARK CHRISTMAS MUSIC BOX · LOOP',
    step: 460,
    notes: [1, 5, 3, 2, 1, 7, 5, 3, 2, 6, 4, 3, 2, 1, 7, 5, 1, 3, 5, 8, 7, 5, 4, 2, 1, 2, 3, 5, 4, 3, 2, 1],
    bass: [1, 6, 4, 5],
    frequencies: [261.63, 293.66, 311.13, 349.23, 392, 415.3, 466.16, 523.25]
  },
  walk: {
    title: 'A Walk With You',
    caption: 'ORIGINAL SNOW-TOWN WALTZ · LOOP',
    step: 690,
    notes: [1, 3, 5, 6, 5, 3, 2, 4, 5, 7, 5, 4, 3, 5, 6, 8, 7, 5, 4, 3, 2, 3, 5, 6, 5, 3, 2, 1, 2, 3, 2, 1],
    bass: [1, 6, 4, 5]
  }
};

export const MUSIC_TRACKS = Object.fromEntries(
  Object.entries(SOUNDTRACK).map(([key, [title, file, guide, start = 0, customCaption = '']]) => {
    const safeGuide = guide && Object.hasOwn(GUIDE_TRACKS, guide) ? guide : 'greeting';
    return [
      key,
      {
        ...GUIDE_TRACKS[safeGuide],
        title: title || GUIDE_TRACKS[safeGuide].title,
        file: file ? String(file) : null,
        start,
        guide: safeGuide,
        caption: customCaption || (file ? 'PUBLIC DOMAIN CAROL · LOOP' : GUIDE_TRACKS[safeGuide].caption)
      }
    ];
  })
);

export function createMusicPlayer(onChange = () => {}) {
  const positions = new Map();
  const storageKey = (trackId) => 'magi-christmas-music:' + trackId;
  function remembered(trackId) {
    if (positions.has(trackId)) return positions.get(trackId);
    try {
      return Number(localStorage.getItem(storageKey(trackId))) || 0;
    } catch {
      return 0;
    }
  }
  function remember(trackId, seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return;
    positions.set(trackId, seconds);
    try {
      localStorage.setItem(storageKey(trackId), String(seconds));
    } catch {}
  }
  let saveCurrent = () => {};
  globalThis.addEventListener?.('pagehide', () => saveCurrent());

  const active = new Set();
  const stopNotes = () => {
    for (const osc of active) {
      try { osc.stop(); } catch {}
    }
    active.clear();
  };

  let context = null;
  let timer = null;
  let elapsedTimer = null;
  let media = null;
  let guidePlaying = false;
  let autoplayBlocked = false;
  let track = 'greeting';
  let playing = false;
  let index = 0;
  let guideElapsed = 0;

  const freqs = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];

  function note(n, duration = 0.6, volume = 0.12, octave = 1) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      context ??= new AudioCtx();
      if (context.state === 'suspended') context.resume().catch(() => {});
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = octave < 1 ? 'sine' : 'triangle';
      const scale = MUSIC_TRACKS[track].frequencies || freqs;
      osc.frequency.value = scale[(n - 1) % scale.length] * octave;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
      osc.connect(gain);
      gain.connect(context.destination);
      active.add(osc);
      osc.onended = () => active.delete(osc);
      osc.start();
      osc.stop(context.currentTime + duration + 0.02);
    } catch {}
  }

  function tick() {
    const song = MUSIC_TRACKS[track];
    note(song.notes[index % song.notes.length], track === 'greeting' ? 0.28 : 0.8, track === 'greeting' ? 0.1 : 0.085);
    if (song.bass && index % 4 === 0) note(song.bass[Math.floor(index / 8) % song.bass.length], 1.7, 0.075, 0.5);
    if (song.bass && index % 4 === 2) note(song.bass[Math.floor(index / 8) % song.bass.length], 1.1, 0.025, 1);
    index++;
  }

  function stop() {
    clearInterval(timer);
    clearInterval(elapsedTimer);
    timer = null;
    elapsedTimer = null;
    stopNotes();
    guidePlaying = false;
    saveCurrent();
    saveCurrent = () => {};
    const previous = media;
    media = null;
    previous?.pause();
  }

  function startGuide(song, { fromGesture = false } = {}) {
    if (!playing || guidePlaying) return;
    if (!song.guide) {
      playing = false;
      onChange();
      return;
    }
    const userActivated =
      fromGesture ||
      !(typeof navigator !== 'undefined' && navigator.userActivation && !navigator.userActivation.hasBeenActive);
    if (!context && !userActivated) {
      autoplayBlocked = true;
      onChange();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        context ??= new AudioCtx();
        if (context.state === 'suspended') context.resume().catch(() => {});
      }
    } catch {}
    autoplayBlocked = false;
    guidePlaying = true;
    const selectedTrack = track;
    guideElapsed = remembered(selectedTrack) || 0;
    const loopDuration = Math.max(1, (song.notes.length * song.step) / 1000);
    saveCurrent = () => remember(selectedTrack, guideElapsed);
    tick();
    timer = setInterval(tick, song.step);
    elapsedTimer = setInterval(() => {
      guideElapsed += 1;
      if (guideElapsed >= loopDuration) guideElapsed = 0;
      onChange();
    }, 1000);
    onChange();
  }

  return {
    get autoplayBlocked() { return autoplayBlocked; },
    get track() { return track; },
    get audible() { return playing && (guidePlaying ? context?.state === 'running' : !!media && !media.paused); },
    get playing() { return playing; },
    get elapsed() {
      if (media) return media.currentTime || remembered(track) || MUSIC_TRACKS[track].start;
      return guideElapsed;
    },
    get duration() {
      if (media && Number.isFinite(media.duration) && media.duration > 0) return media.duration;
      const song = MUSIC_TRACKS[track];
      return Math.max(1, Math.round((song.notes.length * song.step) / 1000));
    },
    get displayTrack() {
      return MUSIC_TRACKS[track] || GUIDE_TRACKS.greeting;
    },
    set(next, autoplay = true, options = {}) {
      const nextKey = Object.hasOwn(MUSIC_TRACKS, next) ? next : 'greeting';
      const nextSong = MUSIC_TRACKS[nextKey];
      if (media && autoplay && playing && nextSong.file && MUSIC_TRACKS[track]?.file === nextSong.file) {
        track = nextKey;
        onChange();
        if (media.paused) this.resume();
        return;
      }
      stop();
      autoplayBlocked = false;
      track = nextKey;
      index = 0;
      guideElapsed = remembered(track) || 0;
      playing = autoplay;
      if (!playing) {
        onChange();
        return;
      }
      const song = MUSIC_TRACKS[track];
      if (!song.file || typeof Audio !== 'function') {
        playing = false;
        onChange();
        return;
      }
      const audio = new Audio(song.file);
      media = audio;
      audio.preload = 'auto';
      audio.autoplay = true;
      audio.volume = 0.45;
      audio.loop = !song.start;
      const selectedTrack = track;
      let ready = false;
      let lastSaved = -1;
      saveCurrent = () => { if (ready) remember(selectedTrack, audio.currentTime); };
      const fallback = () => {
        if (media === audio) {
          audio.pause();
          media = null;
          saveCurrent = () => {};
          playing = false;
          autoplayBlocked = true;
          onChange();
        }
      };
      audio.addEventListener('error', fallback, { once: true });
      audio.addEventListener('loadedmetadata', () => {
        if (media !== audio) return;
        if (audio.duration <= song.start) { fallback(); return; }
        const saved = remembered(selectedTrack);
        audio.currentTime = saved >= song.start && saved < audio.duration - 0.1 ? saved : song.start;
        ready = true;
        onChange();
      }, { once: true });
      if (song.start) {
        audio.addEventListener('ended', () => {
          if (media !== audio) return;
          audio.currentTime = song.start;
          saveCurrent();
          audio.play().catch(fallback);
        });
      }
      audio.addEventListener('timeupdate', () => {
        if (media !== audio || !ready) return;
        if (audio.currentTime < song.start) { audio.currentTime = song.start; return; }
        const second = Math.floor(audio.currentTime);
        if (second !== lastSaved) { lastSaved = second; saveCurrent(); onChange(); }
      });
      audio.play().catch((error) => {
        if (media !== audio) return;
        if (error?.name === 'NotAllowedError') { autoplayBlocked = true; onChange(); return; }
        fallback();
      });
    },
    resume() {
      if (!playing) return;
      const song = MUSIC_TRACKS[track];
      if (!song.file) {
        if (!guidePlaying) {
          autoplayBlocked = false;
          startGuide(song, { fromGesture: true });
        } else {
          context?.resume?.().catch(() => {});
          autoplayBlocked = false;
          onChange();
        }
        return;
      }
      if (!media) {
        this.set(track, true, { fromGesture: true });
        return;
      }
      const audio = media;
      audio.play().then(() => {
        if (media !== audio) return;
        autoplayBlocked = false;
        onChange();
      }).catch((error) => {
        if (media !== audio) return;
        autoplayBlocked = error?.name === 'NotAllowedError';
        onChange();
      });
    },
    pause() {
      stop();
      autoplayBlocked = false;
      playing = false;
      onChange();
    },
    toggle() {
      if (playing && !autoplayBlocked) this.pause();
      else this.set(track, true, { fromGesture: true });
    },
    restart() {
      stop();
      guideElapsed = 0;
      remember(track, MUSIC_TRACKS[track].start || 0);
      this.set(track, true, { fromGesture: true });
    }
  };
}
