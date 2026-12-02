// ============================================================
// RexCash — Sound & Haptic Feedback Helper (expo-audio)
// ============================================================
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

let playerInstance: AudioPlayer | null = null;

/**
 * Lazily creates or returns the AudioPlayer instance for click.mp3.
 */
function getPlayer(): AudioPlayer | null {
  if (playerInstance) return playerInstance;
  try {
    const player = createAudioPlayer(require('../../assets/sounds/click.mp3'));
    player.volume = 0.65; // Balanced comic click volume
    playerInstance = player;
    return player;
  } catch (_) {
    return null;
  }
}

// Pre-initialize at module load for instant response
try {
  playerInstance = createAudioPlayer(require('../../assets/sounds/click.mp3'));
  playerInstance.volume = 0.65;
} catch (_) {}

/**
 * Triggers light comic haptic feedback and plays click.mp3 using expo-audio.
 * Designed to handle rapid repeated taps gracefully without throwing errors.
 */
export async function playClickSound(): Promise<void> {
  // 1. Instant haptic feedback (zero latency)
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  } catch (_) {}

  // 2. Play audio via expo-audio
  try {
    const player = getPlayer();
    if (player) {
      player.seekTo(0).catch(() => {});
      player.play();
    }
  } catch (_) {
    // Graceful recovery on fast repeated taps
    try {
      if (playerInstance) {
        playerInstance.play();
      }
    } catch (__) {}
  }
}

/** Standalone haptic feedback if needed */
export function triggerHaptic(): void {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  } catch (_) {}
}
