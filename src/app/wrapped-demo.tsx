import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { generateWrapped } = require('../generator/manualGenerateWrapped');

const USER_IDS = ['user-001', 'user-002'] as const;
type UserId = (typeof USER_IDS)[number];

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

function StatRow({ label, value }: WrappedStat) {
  return (
    <View style={styles.statRow}>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
    </View>
  );
}

function WrappedCardView({ card }: { card: WrappedCard }) {
  return (
    <View style={[styles.card, { backgroundColor: card.theme.primaryColor }]}>
      <ThemedText style={[styles.cardTitle, { color: card.theme.secondaryColor }]}>
        {card.title}
      </ThemedText>
      <ThemedText style={[styles.cardHeadline, { color: card.theme.secondaryColor }]}>
        {card.headline}
      </ThemedText>
      <ThemedText style={[styles.cardDescription, { color: card.theme.secondaryColor }]}>
        {card.description}
      </ThemedText>

      {card.stats.length > 0 && (
        <View style={[styles.statsContainer, { borderColor: card.theme.secondaryColor + '40' }]}>
          {card.stats.map((stat, i) => (
            <StatRow key={i} label={stat.label} value={stat.value} />
          ))}
        </View>
      )}

      <View style={[styles.captionContainer, { backgroundColor: card.theme.accentColor + '30' }]}>
        <ThemedText style={[styles.captionLabel, { color: card.theme.secondaryColor + 'AA' }]}>
          Share caption
        </ThemedText>
        <ThemedText style={[styles.captionText, { color: card.theme.secondaryColor }]}>
          {card.shareCaption}
        </ThemedText>
      </View>
    </View>
  );
}

export default function WrappedDemoScreen() {
  const [activeUser, setActiveUser] = useState<UserId>('user-001');

  const result: WrappedResult = generateWrapped(activeUser);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>
            Bundesliga Wrapped
          </ThemedText>
          <ThemedText type="small" style={styles.headerSeason}>
            {result.season ?? '2024/2025'}
          </ThemedText>
        </View>

        {/* User switcher */}
        <View style={styles.switcher}>
          {USER_IDS.map((uid) => (
            <TouchableOpacity
              key={uid}
              style={[styles.switcherBtn, activeUser === uid && styles.switcherBtnActive]}
              onPress={() => setActiveUser(uid)}
              activeOpacity={0.7}>
              <ThemedText
                style={[
                  styles.switcherLabel,
                  activeUser === uid && styles.switcherLabelActive,
                ]}>
                {uid}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>

        {/* Cards */}
        {result.error ? (
          <View style={styles.errorContainer}>
            <ThemedText>{result.message}</ThemedText>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: BottomTabInset + Spacing.four },
            ]}
            showsVerticalScrollIndicator={false}>
            {result.cards.map((card) => (
              <WrappedCardView key={card.id} card={card} />
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.half,
  },
  headerTitle: {
    textAlign: 'center',
  },
  headerSeason: {
    opacity: 0.6,
  },
  switcher: {
    flexDirection: 'row',
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.three,
    borderRadius: Spacing.two,
    overflow: 'hidden',
    gap: Spacing.two,
  },
  switcherBtn: {
    flex: 1,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
    backgroundColor: '#E0E1E6',
  },
  switcherBtnActive: {
    backgroundColor: '#E2001A',
  },
  switcherLabel: {
    fontWeight: '600',
    color: '#333',
  },
  switcherLabelActive: {
    color: '#fff',
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    opacity: 0.8,
  },
  cardHeadline: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 26,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.85,
  },
  statsContainer: {
    borderTopWidth: 1,
    paddingTop: Spacing.two,
    gap: Spacing.two,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 13,
    opacity: 0.7,
    color: '#fff',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  captionContainer: {
    borderRadius: Spacing.two,
    padding: Spacing.two,
    gap: Spacing.half,
  },
  captionLabel: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  captionText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
});
