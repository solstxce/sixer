import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius } from '../theme';

export default function MatchDetailScreen() {
  const route = useRoute();
  const matchId = route.params?.matchId;
  const { matches, getMatchSummary } = useApp();
  const [selectedInnings, setSelectedInnings] = useState(null);

  const summary = getMatchSummary(matchId);
  const match = matches.find(m => m.id === matchId);

  // Set initial innings when summary loads
  useEffect(() => {
    if (summary?.innings?.length > 0 && !selectedInnings) {
      setSelectedInnings(summary.innings[0].id);
    }
  }, [summary]);

  if (!summary || !match) {
    return (
      <View style={styles.container}>
        <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 40 }}>Match not found</Text>
      </View>
    );
  }

  const currentInnings = summary.innings.find(i => i.id === selectedInnings);
  const currentBatting = summary.batting.filter(b => b.inningsId === selectedInnings);
  const currentBowling = summary.bowling.filter(b => b.inningsId === selectedInnings);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Match Info Header */}
      <View style={styles.matchHeader}>
        <View style={styles.teamsRow}>
          <View style={styles.teamCard}>
            <Text style={styles.teamNameLarge}>{match.teamAName}</Text>
          </View>
          <Text style={styles.vsLarge}>VS</Text>
          <View style={styles.teamCard}>
            <Text style={styles.teamNameLarge}>{match.teamBName}</Text>
          </View>
        </View>
        <Text style={styles.matchInfo}>{match.date} • {match.location}</Text>
        {match.result ? (
          <Text style={styles.matchResult}>{match.result}</Text>
        ) : null}
      </View>

      {/* Innings Tabs */}
      {summary.innings.length > 0 && (
        <View style={styles.tabRow}>
          {summary.innings.map((inn) => (
            <Pressable
              key={inn.id}
              style={[styles.tab, selectedInnings === inn.id && styles.tabActive]}
              onPress={() => setSelectedInnings(inn.id)}
            >
              <Text style={[styles.tabText, selectedInnings === inn.id && styles.tabTextActive]}>
                {inn.battingTeamName}
              </Text>
              <Text style={[styles.tabSubtext, selectedInnings === inn.id && styles.tabTextActive]}>
                {inn.totalRuns}/{inn.totalWickets} ({inn.totalOvers} ov)
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Batting Section */}
      {currentInnings && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="bat" size={18} color={colors.accent} />
            <Text style={styles.sectionTitle}>  Batting</Text>
          </View>
          <View style={styles.statsTable}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, styles.nameCol]}>Batsman</Text>
              <Text style={styles.tableCell}>R</Text>
              <Text style={styles.tableCell}>B</Text>
              <Text style={styles.tableCell}>4s</Text>
              <Text style={styles.tableCell}>6s</Text>
              <Text style={styles.tableCell}>SR</Text>
            </View>
            {currentBatting.map((b) => (
              <View key={b.id} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.nameCol]}>
                  {b.playerName}
                  <Text style={styles.dismissalText}> {b.dismissal !== 'not out' ? `(${b.dismissal})` : '*'}</Text>
                </Text>
                <Text style={[styles.tableCell, styles.statCell]}>{b.runs}</Text>
                <Text style={[styles.tableCell, styles.statCell]}>{b.balls}</Text>
                <Text style={[styles.tableCell, styles.statCell, { color: colors.fourColor }]}>{b.fours}</Text>
                <Text style={[styles.tableCell, styles.statCell, { color: colors.sixColor }]}>{b.sixes}</Text>
                <Text style={[styles.tableCell, styles.statCell]}>
                  {b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Bowling Section */}
      {currentInnings && currentBowling.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="bowling" size={18} color={colors.accent} />
            <Text style={styles.sectionTitle}>  Bowling</Text>
          </View>
          <View style={styles.statsTable}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, styles.nameCol]}>Bowler</Text>
              <Text style={styles.tableCell}>O</Text>
              <Text style={styles.tableCell}>M</Text>
              <Text style={styles.tableCell}>R</Text>
              <Text style={styles.tableCell}>W</Text>
              <Text style={styles.tableCell}>Econ</Text>
            </View>
            {currentBowling.map((b) => (
              <View key={b.id} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.nameCol]}>{b.playerName}</Text>
                <Text style={[styles.tableCell, styles.statCell]}>{b.overs}</Text>
                <Text style={[styles.tableCell, styles.statCell]}>{b.maidens}</Text>
                <Text style={[styles.tableCell, styles.statCell]}>{b.runsConceded}</Text>
                <Text style={[styles.tableCell, styles.statCell, { color: colors.success }]}>{b.wickets}</Text>
                <Text style={[styles.tableCell, styles.statCell]}>
                  {b.overs > 0 ? calcEconomy(b.runsConceded, b.overs) : '0.0'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  matchHeader: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    margin: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  teamCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
  },
  teamNameLarge: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  vsLarge: { fontSize: 14, fontWeight: '800', color: colors.textMuted, marginHorizontal: spacing.md },
  matchInfo: { fontSize: 12, color: colors.textMuted, marginTop: spacing.sm },
  matchResult: { fontSize: 14, fontWeight: '700', color: colors.accent, marginTop: spacing.sm, textAlign: 'center' },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.sm,
  },
  tabActive: { backgroundColor: colors.accent },
  tabText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  tabTextActive: { color: colors.background },
  tabSubtext: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  section: { margin: spacing.md, marginTop: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  statsTable: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceLight,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableCell: { fontSize: 12, color: colors.textPrimary, textAlign: 'center', flex: 1 },
  nameCol: { flex: 2.5, textAlign: 'left', paddingLeft: spacing.xs },
  statCell: { fontWeight: '600' },
  dismissalText: { fontSize: 10, color: colors.textMuted, fontStyle: 'italic' },
});
