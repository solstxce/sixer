import React, { useCallback } from 'react';
import { View, Text, FlatList, Pressable, LayoutAnimation, StyleSheet, RefreshControl } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePlayers } from '../context/PlayerContext';
import PlayerCard from '../components/PlayerCard';
import { colors, spacing, borderRadius } from '../theme';

const SORT_OPTIONS = [
  { key: 'strikeRate', label: 'SR' },
  { key: 'sixes', label: 'Sixes' },
  { key: 'fours', label: 'Fours' },
  { key: 'runs', label: 'Runs' },
];

function SummaryCard({ stats }) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryHeaderTitle}>IPL 2026</Text>
        <Text style={styles.summaryHeaderSubtitle}>Season Stats</Text>
      </View>
      <View style={styles.summaryStatsRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{stats.totalRuns}</Text>
          <Text style={styles.summaryLabel}>Total Runs</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{stats.totalSixes}</Text>
          <Text style={styles.summaryLabel}>Sixes</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{stats.totalFours}</Text>
          <Text style={styles.summaryLabel}>Fours</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.accent }]}>{stats.overallStrikeRate}</Text>
          <Text style={styles.summaryLabel}>Avg SR</Text>
        </View>
      </View>
    </View>
  );
}

function SortChips({ sortBy, onSortChange }) {
  return (
    <View style={styles.sortRow}>
      <Text style={styles.sortLabel}>Sort:</Text>
      {SORT_OPTIONS.map((opt) => {
        const active = sortBy === opt.key;
        return (
          <Pressable
            key={opt.key}
            style={[styles.sortChip, active && styles.sortChipActive]}
            onPress={() => onSortChange(opt.key)}
            accessibilityLabel={`Sort by ${opt.label}`}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function HomeScreen() {
  const { getSortedPlayers, getStats, deletePlayer, setSortBy, sortBy } = usePlayers();
  const players = getSortedPlayers();
  const stats = getStats();

  const handleDelete = useCallback((id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    deletePlayer(id);
  }, [deletePlayer]);

  const renderItem = useCallback(({ item }) => (
    <PlayerCard player={item} onDelete={handleDelete} />
  ), [handleDelete]);

  const keyExtractor = useCallback((item) => item.id, []);

  const renderHeader = () => (
    <>
      <SummaryCard stats={stats} />
      <SortChips sortBy={sortBy} onSortChange={setSortBy} />
    </>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="cricket" size={72} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>No Batsmen Yet!</Text>
      <Text style={styles.emptySubtitle}>Tap the "Add" tab to add your first player.</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={players}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={players.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => setSortBy(sortBy)}
            tintColor={colors.accent}
            title="Pull to refresh"
            titleColor={colors.textMuted}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingBottom: spacing.xl,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  summaryRow: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  summaryHeaderSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginRight: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surfaceLight,
    marginHorizontal: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sortChipTextActive: {
    color: colors.background,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
