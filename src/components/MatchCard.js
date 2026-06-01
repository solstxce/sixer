import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../theme';

export default function MatchCard({ match, onPress }) {
  const statusColors = {
    completed: colors.success,
    live: colors.sixColor,
    upcoming: colors.textMuted,
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(match.id)}
    >
      <View style={styles.header}>
        <View style={styles.teams}>
          <Text style={styles.teamName}>{match.teamAName}</Text>
          <Text style={styles.vs}>vs</Text>
          <Text style={styles.teamName}>{match.teamBName}</Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          size={22}
          color={colors.textMuted}
        />
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons name="calendar" size={14} color={colors.textMuted} />
          <Text style={styles.detailText}>  {match.date}</Text>
        </View>
        {match.location ? (
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="map-marker" size={14} color={colors.textMuted} />
            <Text style={styles.detailText}>  {match.location}</Text>
          </View>
        ) : null}
      </View>

      {match.result ? (
        <Text style={styles.result}>{match.result}</Text>
      ) : (
        <View style={styles.statusBadge}>
          <Text style={[styles.statusText, { color: statusColors[match.status] }]}>
            {match.status === 'upcoming' ? 'Upcoming' : match.status}
          </Text>
        </View>
      )}
    </Pressable>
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cardPressed: { opacity: 0.9 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  vs: {
    fontSize: 12,
    color: colors.textMuted,
    marginHorizontal: spacing.xs,
  },
  details: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  result: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.accent,
    marginTop: spacing.sm,
  },
  statusBadge: {
    marginTop: spacing.sm,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
