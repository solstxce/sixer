import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius } from '../theme';
import { oversToDecimal, calcEconomy } from '../data/models';

function StatBox({ icon, label, value, color }) {
  return (
    <View style={styles.statBox}>
      <MaterialCommunityIcons name={icon} size={22} color={color || colors.accent} />
      <Text style={styles.statBoxValue}>{value}</Text>
      <Text style={styles.statBoxLabel}>{label}</Text>
    </View>
  );
}

function BattingEntryRow({ entry }) {
  const sr = entry.balls > 0 ? ((entry.runs / entry.balls) * 100).toFixed(1) : '0.0';
  return (
    <View style={styles.entryRow}>
      <Text style={styles.entryRuns}>{entry.runs}{entry.dismissal === 'not out' ? '*' : ''}</Text>
      <Text style={styles.entryBalls}>({entry.balls})</Text>
      <Text style={styles.entryDismissal}>{entry.dismissal}</Text>
      <Text style={styles.entryFours}>{entry.fours}</Text>
      <Text style={styles.entrySixes}>{entry.sixes}</Text>
      <Text style={styles.entrySR}>{sr}</Text>
    </View>
  );
}

function BowlingEntryRow({ entry }) {
  const econ = entry.overs > 0 ? calcEconomy(entry.runsConceded, entry.overs) : '0.0';
  return (
    <View style={styles.entryRow}>
      <Text style={styles.entryWickets}>{entry.wickets}</Text>
      <Text style={styles.entryOvers}>{entry.overs}-{entry.maidens}</Text>
      <Text style={styles.entryRunsConceded}>{entry.runsConceded}</Text>
      <Text style={styles.entryEcon}>{econ}</Text>
    </View>
  );
}

export default function PlayerDetailScreen() {
  const route = useRoute();
  const playerId = route.params?.playerId;
  const { players, getPlayerStats } = useApp();

  const player = players.find(p => p.id === playerId);
  const stats = getPlayerStats(playerId);

  if (!player || !stats) {
    return (
      <View style={styles.container}>
        <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 40 }}>Player not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Player Header */}
      <View style={styles.playerHeader}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {player.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.playerNameLarge}>{player.name}</Text>
        <Text style={styles.playerMetaLarge}>
          {player.battingStyle} {player.bowlingStyle ? `• ${player.bowlingStyle} bowler` : ''}
        </Text>
      </View>

      {/* Career Stats Grid */}
      <View style={styles.statsGrid}>
        <StatBox icon="stadium" label="Matches" value={stats.matchesPlayed} color={colors.fourColor} />
        <StatBox icon="run" label="Total Runs" value={stats.totalRuns} color={colors.textPrimary} />
        <StatBox icon="fire" label="Sixes" value={stats.totalSixes} color={colors.sixColor} />
        <StatBox icon="target" label="Wickets" value={stats.totalWickets} color={colors.success} />
      </View>

      {/* Batting Averages */}
      <View style={styles.detailSection}>
        <Text style={styles.sectionTitle}>Batting Averages</Text>
        <View style={styles.avgRow}>
          <View style={styles.avgItem}>
            <Text style={styles.avgValue}>{stats.average}</Text>
            <Text style={styles.avgLabel}>Average</Text>
          </View>
          <View style={styles.avgDivider} />
          <View style={styles.avgItem}>
            <Text style={styles.avgValue}>{stats.strikeRate}</Text>
            <Text style={styles.avgLabel}>Strike Rate</Text>
          </View>
          <View style={styles.avgDivider} />
          <View style={styles.avgItem}>
            <Text style={styles.avgValue}>{stats.highestScore}</Text>
            <Text style={styles.avgLabel}>Highest</Text>
          </View>
          <View style={styles.avgDivider} />
          <View style={styles.avgItem}>
            <Text style={styles.avgValue}>{(stats.totalFours ?? 0) + (stats.totalSixes ?? 0)}</Text>
            <Text style={styles.avgLabel}>Boundaries</Text>
          </View>
        </View>
      </View>

      {/* Bowling Figures */}
      {stats.totalOversBowled > 0 && (
        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Bowling Figures</Text>
          <View style={styles.avgRow}>
            <View style={styles.avgItem}>
              <Text style={styles.avgValue}>{stats.totalWickets}</Text>
              <Text style={styles.avgLabel}>Wickets</Text>
            </View>
            <View style={styles.avgDivider} />
            <View style={styles.avgItem}>
              <Text style={styles.avgValue}>{stats.economy}</Text>
              <Text style={styles.avgLabel}>Economy</Text>
            </View>
            <View style={styles.avgDivider} />
            <View style={styles.avgItem}>
              <Text style={styles.avgValue}>{stats.bestBowling}</Text>
              <Text style={styles.avgLabel}>Best</Text>
            </View>
          </View>
        </View>
      )}

      {/* Batting Innings Breakdown */}
      {stats.battingEntries.length > 0 && (
        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Batting Innings</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 1.5 }]}>R(B)</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>Dismissal</Text>
              <Text style={styles.th}>4s</Text>
              <Text style={styles.th}>6s</Text>
              <Text style={styles.th}>SR</Text>
            </View>
            {stats.battingEntries.map(entry => (
              <BattingEntryRow key={entry.id} entry={entry} />
            ))}
          </View>
        </View>
      )}

      {/* Bowling Innings Breakdown */}
      {stats.bowlingEntries.length > 0 && (
        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Bowling Innings</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.th}>W</Text>
              <Text style={styles.th}>O-M</Text>
              <Text style={styles.th}>R</Text>
              <Text style={styles.th}>Econ</Text>
            </View>
            {stats.bowlingEntries.map(entry => (
              <BowlingEntryRow key={entry.id} entry={entry} />
            ))}
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  playerHeader: { alignItems: 'center', padding: spacing.lg, backgroundColor: colors.surface, margin: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border },
  avatarLarge: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: colors.accent, marginBottom: spacing.sm },
  avatarLargeText: { fontSize: 24, fontWeight: '800', color: colors.accent },
  playerNameLarge: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  playerMetaLarge: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: spacing.sm },
  statBox: {
    width: '46%', backgroundColor: colors.surface, borderRadius: borderRadius.md,
    padding: spacing.md, margin: '2%', alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  statBoxValue: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginTop: spacing.xs },
  statBoxLabel: { fontSize: 10, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', marginTop: 2 },
  detailSection: { margin: spacing.md, marginTop: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
  avgRow: {
    flexDirection: 'row', backgroundColor: colors.surface, borderRadius: borderRadius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, justifyContent: 'space-around',
  },
  avgItem: { alignItems: 'center', flex: 1 },
  avgDivider: { width: 1, height: 30, backgroundColor: colors.border },
  avgValue: { fontSize: 20, fontWeight: '700', color: colors.accent },
  avgLabel: { fontSize: 10, fontWeight: '600', color: colors.textMuted, marginTop: 2, textTransform: 'uppercase' },
  table: { backgroundColor: colors.surface, borderRadius: borderRadius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  tableHeader: { flexDirection: 'row', backgroundColor: colors.surfaceLight, paddingVertical: spacing.sm, paddingHorizontal: spacing.xs },
  th: { flex: 1, fontSize: 11, fontWeight: '700', color: colors.textMuted, textAlign: 'center', textTransform: 'uppercase' },
  entryRow: { flexDirection: 'row', paddingVertical: spacing.sm - 2, paddingHorizontal: spacing.xs, borderBottomWidth: 1, borderBottomColor: colors.border, alignItems: 'center' },
  entryRuns: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  entryBalls: { fontSize: 11, color: colors.textMuted },
  entryDismissal: { flex: 1.5, fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  entryFours: { flex: 1, fontSize: 12, color: colors.fourColor, textAlign: 'center', fontWeight: '600' },
  entrySixes: { flex: 1, fontSize: 12, color: colors.sixColor, textAlign: 'center', fontWeight: '600' },
  entrySR: { flex: 1, fontSize: 12, color: colors.textPrimary, textAlign: 'center', fontWeight: '600' },
  entryWickets: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.success, textAlign: 'center' },
  entryOvers: { flex: 1.5, fontSize: 12, color: colors.textPrimary, textAlign: 'center' },
  entryRunsConceded: { flex: 1, fontSize: 12, color: colors.textPrimary, textAlign: 'center' },
  entryEcon: { flex: 1, fontSize: 12, color: colors.textPrimary, textAlign: 'center', fontWeight: '600' },
});
