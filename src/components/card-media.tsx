/**
 * CardMedia
 *
 * Renders a video preview, image, or placeholder inside a Wrapped card.
 * - videoUrl present  → expo-av Video (muted, looping, auto-play)
 * - imageUrl present  → Image
 * - neither           → tinted placeholder box
 */

import { useEffect, useRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

// expo-av Video — import lazily so the component degrades gracefully on
// platforms where the native module isn't linked yet.
let VideoComponent: React.ComponentType<{
  source: { uri: string };
  style: object;
  isMuted: boolean;
  isLooping: boolean;
  shouldPlay: boolean;
  resizeMode: string;
  useNativeControls?: boolean;
}> | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const av = require('expo-av');
  VideoComponent = av.Video ?? null;
} catch {
  VideoComponent = null;
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface CardMediaProps {
  videoUrl?: string;
  imageUrl?: string;
  accentColor: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CardMedia({ videoUrl, imageUrl, accentColor }: CardMediaProps) {
  const hasVideo = Boolean(videoUrl);
  const hasImage = Boolean(imageUrl);

  // ── Video ──
  if (hasVideo && VideoComponent) {
    return (
      <View style={styles.mediaContainer}>
        <VideoComponent
          source={{ uri: videoUrl! }}
          style={styles.media}
          isMuted
          isLooping
          shouldPlay
          resizeMode="cover"
          useNativeControls={false}
        />
        {/* Subtle bottom gradient overlay so card text below stays readable */}
        <View style={styles.videoOverlay} pointerEvents="none" />
      </View>
    );
  }

  // ── Image ──
  if (hasImage) {
    return (
      <View style={styles.mediaContainer}>
        <Image
          source={{ uri: imageUrl! }}
          style={styles.media}
          resizeMode="cover"
        />
      </View>
    );
  }

  // ── Placeholder ──
  return (
    <View style={[styles.mediaContainer, styles.placeholder, { borderColor: accentColor + '30' }]}>
      <Text style={[styles.placeholderIcon, { color: accentColor + '60' }]}>▶</Text>
      <Text style={[styles.placeholderText, { color: accentColor + '50' }]}>No preview</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  mediaContainer: {
    width: '100%',
    height: 200,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 4,
    marginBottom: 4,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    // A simple dark-to-transparent gradient effect using opacity
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  placeholder: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeholderIcon: {
    fontSize: 24,
  },
  placeholderText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
});
