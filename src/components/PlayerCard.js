import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../theme';

function PlayerCard({ player, onDelete }) {
  const { name, runs, ballsFaced, fours, sixes } = player;
  const strikeRate = ballsFaced > 0 ? ((runs / ballsFaced) * 100).toFixed(1) : '0.0';
  const srValue = parseFloat(strikeRate);
  const srColor = srValue >= 140 ? colors.success : srValue >= 120 ? colors.warning : colors.danger;

  const boundaryRuns = (sixes * 6) + (fours * 4);
  const boundaryPercent = runs > 0 ? ((boundaryRuns / runs) * 100).toFixed(0) : '0';
  const boundaryBarWidth = Math.min(parseInt(boundaryPercent), 100);

  return (
    <View style={styles.card}>
      {/* Delete button */}
      <Pressable
        style={styles.deleteBtn}
        onPress={() => onDelete(player.id)}
        hitSlop={8}
      >
        <MaterialCommunityIcons name="delete-outline" size={20} color={colors.textMuted} />
      </Pressable>

      {/* Player name */}
      <Text style={styles.playerName}>{name}</Text>

      {/* Stat badges row */}
      <View style={styles.statsRow}>
        <View style={styles.statBadge}>
          <Text style={styles.statValue}>{runs}</Text>
          <Text style={styles.statLabel}>RUNS</Text>
        </View>
        <View style={styles.statBadge}>
          <Text style={styles.statValue}>{ballsFaced}</Text>
          <Text style={styles.statLabel}>BALLS</Text>
        </View>
        <View style={[styles.statBadge, { borderColor: srColor }]}>
          <Text style={[styles.statValue, { color: srColor }]}>{strikeRate}</Text>
          <Text style={styles.statLabel}>SR</Text>
        </View>
        <View style={styles.statBadge}>
          <Text style={[styles.statValue, { color: colors.fourColor }]}>{fours}</Text>
          <Text style={styles.statLabel}>4S</Text>
        </View>
        <View style={styles.statBadge}>
          <Text style={[styles.statValue, { color: colors.sixColor }]}>{sixes}</Text>
          <Text style={styles.statLabel}>6S</Text>
        </View>
      </View>

      {/* Boundary percentage bar */}
      <View style={styles.boundaryContainer}>
        <View style={styles.boundaryLabelRow}>
          <Text style={styles.boundaryLabel}>Boundary %</Text>
          <Text style={styles.boundaryPercent}>{boundaryPercent}%</Text>
        </View>
        <View style={styles.boundaryBarBg}>
          <View style={[styles.boundaryBarFill, { width: `${boundaryBarWidth}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
  },
  deleteBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    zIndex: 10,
    padding: 4,
  },
  playerName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    marginRight: 30,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBadge: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    minWidth: 48,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: 1,
  },
  boundaryContainer: {
    marginTop: spacing.sm,
  },
  boundaryLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  boundaryLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  boundaryPercent: {
    fontSize: 11,
    color: colors.accent,
    fontWeight: '700',
  },
  boundaryBarBg: {
    height: 4,
    backgroundColor: colors.surfaceLight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  boundaryBarFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
});

export default React.memo(PlayerCard);
