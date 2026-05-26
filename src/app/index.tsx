import { useCallback, useEffect, useState } from 'react';
import {
  Easing,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardMedia } from '@/components/card-media';
import { Spacing } from '@/constants/theme';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { generateWrapped } = require('../generator/manualGenerateWrapped');

// ─── Constants ────────────────────────────────────────────────────────────────

const BG = '#0a0a0f';
const SURFACE = '#13131a';
const ACCENT_RED = '#E2001A';
const TEXT_PRIMARY = '#ffffff';
const TEXT_MUTED = 'rgba(255,255,255,0.5)';
const CARD_MAX_WIDTH = 420;
const CARD_APPROX_HEIGHT = 420; // used for scroll-position tracking

const USER_IDS = ['user-001', 'user-002'] as const;
type UserId = (typeof USER_IDS)[number];

// ─── Types ────────────────────────────────────────────────────────────────────

interface WrappedStat {
  label: string;
  value: string;
}

interface WrappedCard {
  id: string;
  type: string;
  title: string;
  headline: string;
  description: string;
  videoUrl?: string;
  imageUrl?: string;
  stats: WrappedStat[];
  shareCaption: string;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
  };
}

interface WrappedResult {
  userId: string;
  season: string;
  cards: WrappedCard[];
  error?: boolean;
  message?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function darkenHex(hex: string, amount = 0.3): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount));
  const g = Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount));
  const b = Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount));
  return `rgb(${r},${g},${b})`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ─── Animated stat pill ───────────────────────────────────────────────────────

function AnimatedStatPill({
  label,
  value,
  delay,
}: WrappedStat & { delay: number }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.quad) }),
    );
  }, [delay, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.statPill, animStyle]}>
      <Text style={styles.statPillValue}>{value}</Text>
      <Text style={styles.statPillLabel}>{label}</Text>
    </Animated.View>
  );
}

// ─── Pulsing glow (Fan Aura card) ─────────────────────────────────────────────

function PulsingGlow({ color }: { color: string }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.18);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.32, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.12, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [opacity, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.glowCircle,
        { backgroundColor: color },
        animStyle,
      ]}
      pointerEvents="none"
    />
  );
}

// ─── Jersey number reveal (card-2) ────────────────────────────────────────────

function JerseyNumberReveal({
  number,
  color,
  visible,
}: {
  number: string;
  color: string;
  visible: boolean;
}) {
  const scale = useSharedValue(2.4);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withDelay(
        200,
        withTiming(1, { duration: 600, easing: Easing.out(Easing.elastic(1.2)) }),
      );
      opacity.value = withDelay(200, withTiming(0.18, { duration: 500 }));
    }
  }, [visible, scale, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text
      style={[styles.jerseyBg, { color }, animStyle]}
      pointerEvents="none">
      {number}
    </Animated.Text>
  );
}

// ─── Slide-in section (Player Twin card-3) ────────────────────────────────────

function SlideInSection({
  children,
  delay = 0,
  fromRight = false,
  visible,
}: {
  children: React.ReactNode;
  delay?: number;
  fromRight?: boolean;
  visible: boolean;
}) {
  const translateX = useSharedValue(fromRight ? 60 : -60);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateX.value = withDelay(
        delay,
        withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) }),
      );
      opacity.value = withDelay(delay, withTiming(1, { duration: 500 }));
    }
  }, [visible, delay, translateX, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

// ─── Card entrance wrapper ────────────────────────────────────────────────────

function CardEntrance({
  children,
  delay,
  visible,
  slow,
}: {
  children: React.ReactNode;
  delay: number;
  visible: boolean;
  slow?: boolean;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(40);

  useEffect(() => {
    if (visible) {
      const dur = slow ? 900 : 500;
      opacity.value = withDelay(delay, withTiming(1, { duration: dur }));
      translateY.value = withDelay(
        delay,
        withTiming(0, { duration: dur, easing: Easing.out(Easing.quad) }),
      );
    }
  }, [visible, delay, slow, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

// ─── Progress dots ────────────────────────────────────────────────────────────

function ProgressDots({
  total,
  active,
  accentColor,
}: {
  total: number;
  active: number;
  accentColor: string;
}) {
  return (
    <View style={styles.dotsRow}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === active
              ? { backgroundColor: accentColor, width: 20 }
              : { backgroundColor: 'rgba(255,255,255,0.25)', width: 8 },
          ]}
        />
      ))}
    </View>
  );
}

// ─── Card components ──────────────────────────────────────────────────────────

function FanAuraCard({ card, visible }: { card: WrappedCard; visible: boolean }) {
  const bg = darkenHex(card.theme.primaryColor, 0.3);
  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
      <PulsingGlow color={card.theme.primaryColor} />
      <Text style={styles.cardNumber}>01</Text>
      <Text style={styles.cardTypeLabel}>{card.title}</Text>
      <CardEntrance delay={100} visible={visible}>
        <Text style={styles.cardHeadline}>{card.headline}</Text>
      </CardEntrance>
      <CardEntrance delay={220} visible={visible}>
        <Text style={styles.cardDescription}>{card.description}</Text>
      </CardEntrance>
      <CardMedia
        videoUrl={card.videoUrl}
        imageUrl={card.imageUrl}
        accentColor={card.theme.primaryColor}
      />
      <View style={styles.statsRow}>
        {card.stats.map((s, i) => (
          <AnimatedStatPill key={i} {...s} delay={300 + i * 120} />
        ))}
      </View>
      <CardEntrance delay={600} visible={visible}>
        <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
          <Text style={styles.captionEyebrow}>Share caption</Text>
          <Text style={styles.captionText}>"{card.shareCaption}"</Text>
        </View>
      </CardEntrance>
    </View>
  );
}

function JerseyStoryCard({ card, visible }: { card: WrappedCard; visible: boolean }) {
  const bg = darkenHex(card.theme.primaryColor, 0.3);
  const jerseyNumber = card.stats.find(s => s.label === 'Shirt number')?.value ?? '10';
  return (
    <View style={[styles.card, { backgroundColor: bg, overflow: 'hidden' }]}>
      <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
      <JerseyNumberReveal number={jerseyNumber} color={card.theme.primaryColor} visible={visible} />
      <Text style={styles.cardNumber}>02</Text>
      <Text style={styles.cardTypeLabel}>{card.title}</Text>
      <CardEntrance delay={150} visible={visible}>
        <Text style={styles.cardHeadline}>{card.headline}</Text>
      </CardEntrance>
      <CardEntrance delay={280} visible={visible}>
        <Text style={styles.cardDescription}>{card.description}</Text>
      </CardEntrance>
      <CardMedia
        videoUrl={card.videoUrl}
        imageUrl={card.imageUrl}
        accentColor={card.theme.primaryColor}
      />
      <View style={styles.statsRow}>
        {card.stats.map((s, i) => (
          <AnimatedStatPill key={i} {...s} delay={350 + i * 100} />
        ))}
      </View>
      <CardEntrance delay={650} visible={visible}>
        <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
          <Text style={styles.captionEyebrow}>Share caption</Text>
          <Text style={styles.captionText}>"{card.shareCaption}"</Text>
        </View>
      </CardEntrance>
    </View>
  );
}

function PlayerTwinCard({ card, visible }: { card: WrappedCard; visible: boolean }) {
  const bg = darkenHex(card.theme.primaryColor, 0.3);
  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
      <Text style={styles.cardNumber}>03</Text>
      <Text style={styles.cardTypeLabel}>{card.title}</Text>
      <SlideInSection delay={100} visible={visible}>
        <Text style={styles.cardHeadline}>{card.headline}</Text>
      </SlideInSection>
      <SlideInSection delay={220} fromRight visible={visible}>
        <Text style={styles.cardDescription}>{card.description}</Text>
      </SlideInSection>
      <CardMedia
        videoUrl={card.videoUrl}
        imageUrl={card.imageUrl}
        accentColor={card.theme.primaryColor}
      />
      <SlideInSection delay={340} visible={visible}>
        <View style={styles.statsRow}>
          {card.stats.map((s, i) => (
            <AnimatedStatPill key={i} {...s} delay={400 + i * 120} />
          ))}
        </View>
      </SlideInSection>
      <CardEntrance delay={650} visible={visible}>
        <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
          <Text style={styles.captionEyebrow}>Share caption</Text>
          <Text style={styles.captionText}>"{card.shareCaption}"</Text>
        </View>
      </CardEntrance>
    </View>
  );
}

function ClubDnaCard({ card, visible }: { card: WrappedCard; visible: boolean }) {
  const bg = darkenHex(card.theme.primaryColor, 0.3);
  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
      <Text style={styles.cardNumber}>04</Text>
      <Text style={styles.cardTypeLabel}>{card.title}</Text>
      <CardEntrance delay={100} visible={visible}>
        <Text style={styles.cardHeadline}>{card.headline}</Text>
      </CardEntrance>
      <CardEntrance delay={240} visible={visible}>
        <Text style={styles.cardDescription}>{card.description}</Text>
      </CardEntrance>
      <CardMedia
        videoUrl={card.videoUrl}
        imageUrl={card.imageUrl}
        accentColor={card.theme.primaryColor}
      />
      {/* Staggered stat badges */}
      <View style={styles.statsRow}>
        {card.stats.map((s, i) => (
          <AnimatedStatPill key={i} {...s} delay={320 + i * 160} />
        ))}
      </View>
      <CardEntrance delay={700} visible={visible}>
        <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
          <Text style={styles.captionEyebrow}>Share caption</Text>
          <Text style={styles.captionText}>"{card.shareCaption}"</Text>
        </View>
      </CardEntrance>
    </View>
  );
}

function StadiumCard({ card, visible }: { card: WrappedCard; visible: boolean }) {
  const bg = darkenHex(card.theme.primaryColor, 0.3);
  // Find attendance stat for emphasis
  const attendanceStat = card.stats.find(s => s.label === 'Attendance');
  const otherStats = card.stats.filter(s => s.label !== 'Attendance');

  const emphasisScale = useSharedValue(0.6);
  const emphasisOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      emphasisScale.value = withDelay(
        400,
        withTiming(1, { duration: 600, easing: Easing.out(Easing.elastic(1.1)) }),
      );
      emphasisOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    }
  }, [visible, emphasisScale, emphasisOpacity]);

  const emphasisStyle = useAnimatedStyle(() => ({
    transform: [{ scale: emphasisScale.value }],
    opacity: emphasisOpacity.value,
  }));

  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
      <Text style={styles.cardNumber}>05</Text>
      <Text style={styles.cardTypeLabel}>{card.title}</Text>
      <CardEntrance delay={100} visible={visible}>
        <Text style={styles.cardHeadline}>{card.headline}</Text>
      </CardEntrance>
      <CardEntrance delay={240} visible={visible}>
        <Text style={styles.cardDescription}>{card.description}</Text>
      </CardEntrance>
      <CardMedia
        videoUrl={card.videoUrl}
        imageUrl={card.imageUrl}
        accentColor={card.theme.primaryColor}
      />
      {/* Attendance emphasis */}
      {attendanceStat && (
        <Animated.View style={[styles.emphasisStat, { borderColor: hexToRgba(card.theme.primaryColor, 0.6) }, emphasisStyle]}>
          <Text style={styles.emphasisValue}>{attendanceStat.value}</Text>
          <Text style={styles.emphasisLabel}>{attendanceStat.label}</Text>
        </Animated.View>
      )}
      <View style={styles.statsRow}>
        {otherStats.map((s, i) => (
          <AnimatedStatPill key={i} {...s} delay={600 + i * 120} />
        ))}
      </View>
      <CardEntrance delay={800} visible={visible}>
        <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
          <Text style={styles.captionEyebrow}>Share caption</Text>
          <Text style={styles.captionText}>"{card.shareCaption}"</Text>
        </View>
      </CardEntrance>
    </View>
  );
}

function OneLastDanceCard({ card, visible }: { card: WrappedCard; visible: boolean }) {
  const bg = darkenHex(card.theme.primaryColor, 0.3);
  // Slow emotional fade
  const opacity = useSharedValue(0);
  useEffect(() => {
    if (visible) {
      opacity.value = withDelay(0, withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }));
    }
  }, [visible, opacity]);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.card, { backgroundColor: bg }, fadeStyle]}>
      <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
      <Text style={styles.cardNumber}>06</Text>
      <Text style={styles.cardTypeLabel}>{card.title}</Text>
      <CardEntrance delay={400} visible={visible} slow>
        <Text style={[styles.cardHeadline, styles.farewellHeadline]}>{card.headline}</Text>
      </CardEntrance>
      <CardEntrance delay={700} visible={visible} slow>
        <Text style={styles.cardDescription}>{card.description}</Text>
      </CardEntrance>
      <CardMedia
        videoUrl={card.videoUrl}
        imageUrl={card.imageUrl}
        accentColor={card.theme.primaryColor}
      />
      <View style={styles.statsRow}>
        {card.stats.map((s, i) => (
          <AnimatedStatPill key={i} {...s} delay={900 + i * 200} />
        ))}
      </View>
      <CardEntrance delay={1200} visible={visible} slow>
        <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
          <Text style={styles.captionEyebrow}>Share caption</Text>
          <Text style={styles.captionText}>"{card.shareCaption}"</Text>
        </View>
      </CardEntrance>
    </Animated.View>
  );
}

// ─── Card dispatcher ──────────────────────────────────────────────────────────

function WrappedCardView({
  card,
  index,
  visible,
}: {
  card: WrappedCard;
  index: number;
  visible: boolean;
}) {
  switch (card.type) {
    case 'fan-aura':
      return <FanAuraCard card={card} visible={visible} />;
    case 'jersey-number-story':
      return <JerseyStoryCard card={card} visible={visible} />;
    case 'player-twin':
      return <PlayerTwinCard card={card} visible={visible} />;
    case 'club-dna':
      return <ClubDnaCard card={card} visible={visible} />;
    case 'stadium-atmosphere':
      return <StadiumCard card={card} visible={visible} />;
    case 'one-last-dance':
      return <OneLastDanceCard card={card} visible={visible} />;
    default: {
      // Generic fallback
      const bg = darkenHex(card.theme.primaryColor, 0.3);
      return (
        <View style={[styles.card, { backgroundColor: bg }]}>
          <View style={[styles.cardAccentBar, { backgroundColor: card.theme.primaryColor }]} />
          <Text style={styles.cardNumber}>{String(index + 1).padStart(2, '0')}</Text>
          <Text style={styles.cardTypeLabel}>{card.title}</Text>
          <CardEntrance delay={100} visible={visible}>
            <Text style={styles.cardHeadline}>{card.headline}</Text>
          </CardEntrance>
          <CardEntrance delay={240} visible={visible}>
            <Text style={styles.cardDescription}>{card.description}</Text>
          </CardEntrance>
          <CardMedia
            videoUrl={card.videoUrl}
            imageUrl={card.imageUrl}
            accentColor={card.theme.primaryColor}
          />
          <View style={styles.statsRow}>
            {card.stats.map((s, i) => (
              <AnimatedStatPill key={i} {...s} delay={320 + i * 120} />
            ))}
          </View>
          <CardEntrance delay={600} visible={visible}>
            <View style={[styles.captionBox, { borderColor: hexToRgba(card.theme.primaryColor, 0.5) }]}>
              <Text style={styles.captionEyebrow}>Share caption</Text>
              <Text style={styles.captionText}>"{card.shareCaption}"</Text>
            </View>
          </CardEntrance>
        </View>
      );
    }
  }
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const [activeUser, setActiveUser] = useState<UserId>('user-001');
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  // Track which cards have been scrolled into view
  const [visibleCards, setVisibleCards] = useState<boolean[]>([true, false, false, false, false, false]);

  const result: WrappedResult = generateWrapped(activeUser);
  const cards = result.cards ?? [];

  // Reset visibility when user switches
  const handleUserSwitch = useCallback((uid: UserId) => {
    setActiveUser(uid);
    setVisibleCards([true, false, false, false, false, false]);
    setActiveCardIndex(0);
  }, []);

  // Approximate which card is in view based on scroll offset
  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      // header (~200) + switcher (~60) + card gaps
      const HEADER_OFFSET = 260;
      const idx = Math.max(0, Math.min(cards.length - 1, Math.floor((y - HEADER_OFFSET + CARD_APPROX_HEIGHT / 2) / (CARD_APPROX_HEIGHT + Spacing.three))));
      setActiveCardIndex(idx);
      // Mark all cards up to idx+1 as visible
      setVisibleCards(prev => {
        const next = [...prev];
        for (let i = 0; i <= idx + 1 && i < cards.length; i++) next[i] = true;
        return next;
      });
    },
    [cards.length],
  );

  // Header entrance
  const headerOpacity = useSharedValue(0);
  const headerY = useSharedValue(-20);
  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 700 });
    headerY.value = withTiming(0, { duration: 700, easing: Easing.out(Easing.quad) });
  }, [headerOpacity, headerY]);
  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerY.value }],
  }));

  const accentColor = cards[activeCardIndex]?.theme?.primaryColor ?? ACCENT_RED;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}>

          {/* ── Page header ── */}
          <Animated.View style={[styles.pageHeader, headerStyle]}>
            <Text style={styles.pageTitle}>Bundesliga</Text>
            <Text style={styles.pageTitleBold}>Wrapped</Text>
            <Text style={styles.pageSeason}>{result.season ?? '2024/2025'}</Text>
          </Animated.View>

          {/* ── User switcher ── */}
          <View style={styles.switcher}>
            {USER_IDS.map((uid) => (
              <TouchableOpacity
                key={uid}
                style={[styles.switcherBtn, activeUser === uid && styles.switcherBtnActive]}
                onPress={() => handleUserSwitch(uid)}
                activeOpacity={0.75}>
                <Text style={[styles.switcherLabel, activeUser === uid && styles.switcherLabelActive]}>
                  {uid}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Progress dots ── */}
          {cards.length > 0 && (
            <ProgressDots total={cards.length} active={activeCardIndex} accentColor={accentColor} />
          )}

          {/* ── Cards ── */}
          {result.error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{result.message}</Text>
            </View>
          ) : (
            <View style={styles.cardList}>
              {cards.map((card, i) => (
                <WrappedCardView
                  key={card.id + activeUser}
                  card={card}
                  index={i}
                  visible={visibleCards[i] ?? false}
                />
              ))}
            </View>
          )}

          <View style={{ height: Spacing.six }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const isWeb = Platform.OS === 'web';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    ...(isWeb && { alignItems: 'center' }),
  },
  safeArea: {
    flex: 1,
    width: '100%',
    ...(isWeb && { maxWidth: CARD_MAX_WIDTH + Spacing.four * 2 }),
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
  },

  // ── Page header ──
  pageHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.five,
    gap: 2,
  },
  pageTitle: {
    fontSize: 15,
    fontWeight: '400',
    color: TEXT_MUTED,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  pageTitleBold: {
    fontSize: 42,
    fontWeight: '900',
    color: TEXT_PRIMARY,
    letterSpacing: -1,
    lineHeight: 46,
  },
  pageSeason: {
    marginTop: 6,
    fontSize: 13,
    color: ACCENT_RED,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },

  // ── User switcher ──
  switcher: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.three,
    backgroundColor: SURFACE,
    borderRadius: 14,
    padding: 4,
  },
  switcherBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  switcherBtnActive: {
    backgroundColor: ACCENT_RED,
  },
  switcherLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT_MUTED,
  },
  switcherLabelActive: {
    color: TEXT_PRIMARY,
  },

  // ── Progress dots ──
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.three,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },

  // ── Card list ──
  cardList: {
    gap: Spacing.three,
  },

  // ── Card base ──
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    paddingHorizontal: Spacing.four,
    paddingTop: 0,
    paddingBottom: Spacing.four,
    gap: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
  },
  cardAccentBar: {
    height: 4,
    marginHorizontal: -Spacing.four,
    marginBottom: Spacing.three,
  },
  cardNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 2,
  },
  cardTypeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.55)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  cardHeadline: {
    fontSize: 26,
    fontWeight: '900',
    color: TEXT_PRIMARY,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  farewellHeadline: {
    fontSize: 30,
    letterSpacing: -0.8,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.72)',
    fontWeight: '400',
  },

  // ── Pulsing glow ──
  glowCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -40,
    right: -40,
  },

  // ── Jersey bg number ──
  jerseyBg: {
    position: 'absolute',
    fontSize: 180,
    fontWeight: '900',
    right: -10,
    top: -20,
    lineHeight: 200,
  },

  // ── Stat pills ──
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  statPill: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  statPillValue: {
    fontSize: 15,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    lineHeight: 19,
  },
  statPillLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 1,
  },

  // ── Stadium emphasis stat ──
  emphasisStat: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  emphasisValue: {
    fontSize: 36,
    fontWeight: '900',
    color: TEXT_PRIMARY,
    lineHeight: 40,
  },
  emphasisLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 2,
  },

  // ── Share caption ──
  captionBox: {
    marginTop: Spacing.two,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
    gap: 4,
  },
  captionEyebrow: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  captionText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 19,
  },

  // ── Error ──
  errorBox: {
    padding: Spacing.four,
    alignItems: 'center',
  },
  errorText: {
    color: TEXT_MUTED,
    fontSize: 14,
  },
});
