import { computed, ref } from "vue";
import { LOFI_TRACKS } from "./lofiTracks";
import { sharedLofiEngine } from "./lofiSynthEngine";
import {
  formatTimerClock,
  getNextTrackIndex,
  getPrevTrackIndex,
} from "./lofiQueue";
import type { AmbientMix } from "../types";

const DEFAULT_POMODORO_SECONDS = 25 * 60;

const currentTrackIndex = ref(0);
const isPlaying = ref(false);
const isShuffle = ref(false);
const isLoop = ref(true);
const mix = ref<AmbientMix>({
  masterVolume: 0.65,
  rainLevel: 0.25,
  vinylLevel: 0.2,
});

const timerMinutes = ref<15 | 25>(25);
const timerSeconds = ref(DEFAULT_POMODORO_SECONDS);
const timerRunning = ref(false);
const timerFinished = ref(false);
let timerInterval: ReturnType<typeof setInterval> | null = null;
let htmlAudio: HTMLAudioElement | null = null;

function stopHtmlAudio() {
  if (htmlAudio) {
    htmlAudio.pause();
    htmlAudio.currentTime = 0;
  }
}

export function useLofiPlayer() {
  const tracks = computed(() => LOFI_TRACKS);
  const currentTrack = computed(
    () => LOFI_TRACKS[currentTrackIndex.value] ?? LOFI_TRACKS[0]
  );
  const formattedTimer = computed(() => formatTimerClock(timerSeconds.value));

  async function startPlayback() {
    const track = currentTrack.value;
    if (!track) return;

    if (track.audioUrl && typeof Audio !== "undefined") {
      sharedLofiEngine.stop();
      if (!htmlAudio || htmlAudio.src !== track.audioUrl) {
        stopHtmlAudio();
        htmlAudio = new Audio(track.audioUrl);
        htmlAudio.loop = !isShuffle.value && isLoop.value;
        htmlAudio.onended = () => {
          if (isLoop.value) void nextTrack();
          else pause();
        };
      }
      htmlAudio.volume = mix.value.masterVolume;
      await htmlAudio.play();
      isPlaying.value = true;
      return;
    }

    stopHtmlAudio();
    await sharedLofiEngine.start(track.mood, mix.value);
    isPlaying.value = true;
  }

  function pause() {
    sharedLofiEngine.stop();
    htmlAudio?.pause();
    isPlaying.value = false;
  }

  function togglePlay() {
    if (isPlaying.value) {
      pause();
    } else {
      void startPlayback();
    }
  }

  function selectTrack(index: number) {
    if (index < 0 || index >= LOFI_TRACKS.length) return;
    currentTrackIndex.value = index;
    if (isPlaying.value) {
      void startPlayback();
    }
  }

  function nextTrack() {
    currentTrackIndex.value = getNextTrackIndex(
      currentTrackIndex.value,
      LOFI_TRACKS.length,
      isShuffle.value
    );
    if (isPlaying.value) {
      return startPlayback();
    }
    return Promise.resolve();
  }

  function prevTrack() {
    currentTrackIndex.value = getPrevTrackIndex(
      currentTrackIndex.value,
      LOFI_TRACKS.length
    );
    if (isPlaying.value) {
      return startPlayback();
    }
    return Promise.resolve();
  }

  function updateMix(patch: Partial<AmbientMix>) {
    mix.value = { ...mix.value, ...patch };
    if (htmlAudio) {
      htmlAudio.volume = mix.value.masterVolume;
    }
    sharedLofiEngine.updateMix(mix.value);
  }

  function toggleShuffle() {
    isShuffle.value = !isShuffle.value;
  }

  function toggleLoop() {
    isLoop.value = !isLoop.value;
  }

  function startTimer() {
    if (timerRunning.value || typeof window === "undefined") return;
    timerFinished.value = false;
    if (timerSeconds.value <= 0) {
      timerSeconds.value = timerMinutes.value * 60;
    }
    timerRunning.value = true;
    timerInterval = setInterval(() => {
      if (timerSeconds.value > 0) {
        timerSeconds.value -= 1;
      } else {
        pauseTimer();
        timerFinished.value = true;
        void sharedLofiEngine.playGentleChime();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning.value = false;
  }

  function resetTimer() {
    pauseTimer();
    timerFinished.value = false;
    timerSeconds.value = timerMinutes.value * 60;
  }

  function selectTimerMinutes(minutes: 15 | 25) {
    pauseTimer();
    timerFinished.value = false;
    timerMinutes.value = minutes;
    timerSeconds.value = minutes * 60;
  }

  function dismissBreakNotice() {
    timerFinished.value = false;
  }

  return {
    tracks,
    currentTrackIndex,
    currentTrack,
    isPlaying,
    isShuffle,
    isLoop,
    mix,
    timerMinutes,
    timerSeconds,
    timerRunning,
    timerFinished,
    formattedTimer,
    togglePlay,
    pause,
    selectTrack,
    nextTrack,
    prevTrack,
    updateMix,
    toggleShuffle,
    toggleLoop,
    startTimer,
    pauseTimer,
    resetTimer,
    selectTimerMinutes,
    dismissBreakNotice,
  };
}
