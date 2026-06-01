import React from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius } from '../theme';

const { width } = Dimensions.get('window');

function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color || colors.accent }]}>
      <MaterialCommunityIcons name={icon} size={28} color={color || colors.accent} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function RecentMatchCard({ match }) {
  return (
    <View style={styles.recentCard}>
      <View style={styles.recentTeams}>
        <Text style={styles.teamName}>{match.teamAName}</Text>
        <Text style={styles.vsText}>vs</Text>
        <Text style={styles.teamName}>{match.teamBName}</Text>
      </View>
      <Text style={styles.matchDate}>{match.date}</Text>
      <Text style={styles.matchResult} numberOfLines={1}>{match.result}</Text>
    </View>
  );
}

function PlayerRankRow({ rank, player, type }) {
  const isBatsman = type === 'bat';
  const stat = isBatsman ? `${player.runs} runs` : `${player.wickets} wkts`;
  const secondaryStat = isBatsman ? `SR: ${player.strikeRate}` : `Econ: ${player.economy}`;

  return (
    <View style={styles.rankRow}>
      <View style={styles.rankBadge}>
        <Text style={[styles.rankText, rank <= 3 && styles.rankHighlight]}>{rank}</Text>
      </View>
      <View style={styles.rankInfo}>
        <Text style={styles.rankName}>{player.name}</Text>
        <Text style={styles.rankSecondary}>{secondaryStat}</Text>
      </View>
      <Text style={styles.rankStat}>{stat}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { getDashboardStats } = useApp();
  const navigation = useNavigation();
  const stats = getDashboardStats();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards Grid */}
        <View style={styles.statsGrid}>
          <StatCard icon="stadium" label="Matches" value={stats.totalMatches} color={colors.fourColor} />
          <StatCard icon="run" label="Total Runs" value={stats.totalRuns} color={colors.textPrimary} />
          <StatCard icon="fire" label="Sixes" value={stats.totalSixes} color={colors.sixColor} />
          <StatCard icon="target" label="Wickets" value={stats.totalWickets} color={colors.success} />
        </View>

        {/* Recent Matches */}
        {stats.recentMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="history" size={20} color={colors.accent} />
              <Text style={styles.sectionTitle}>  Recent Matches</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentScroll}
            >
              {stats.recentMatches.map((match) => (
                <RecentMatchCard key={match.id} match={match} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Top Batsmen */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="bat" size={20} color={colors.accent} />
            <Text style={styles.sectionTitle}>  Top Batsmen</Text>
          </View>
          <View style={styles.rankCard}>
            {stats.topBatsmen.map((player, i) => (
              <PlayerRankRow key={player.playerId} rank={i + 1} player={player} type="bat" />
            ))}
          </View>
        </View>

        {/* Top Bowlers */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="bowling" size={20} color={colors.accent} />
            <Text style={styles.sectionTitle}>  Top Bowlers</Text>
          </View>
          <View style={styles.rankCard}>
            {stats.topBowlers.map((player, i) => (
              <PlayerRankRow key={player.playerId} rank={i + 1} player={player} type="bowl" />
            ))}
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* FAB - New Match */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => navigation.navigate('MatchesTab', { screen: 'NewMatch' })}
      >
        <MaterialCommunityIcons name="plus" size={28} color={colors.background} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.sm,
  },
  statCard: {
    width: (width - spacing.sm * 3) / 2,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginHorizontal: spacing.xs,
    marginVertical: spacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  section: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  recentScroll: {
    paddingRight: spacing.md,
  },
  recentCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginRight: spacing.sm,
    width: width * 0.65,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recentTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  teamName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  vsText: {
    fontSize: 11,
    color: colors.textMuted,
    marginHorizontal: spacing.xs,
  },
  matchDate: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  matchResult: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
  rankCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  rankText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  rankHighlight: {
    color: colors.accent,
  },
  rankInfo: {
    flex: 1,
  },
  rankName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rankSecondary: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  rankStat: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
});
