import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius } from '../theme';

const SORT_OPTIONS = [
  { key: 'runs', label: 'Runs' },
  { key: 'average', label: 'Avg' },
  { key: 'strikeRate', label: 'SR' },
  { key: 'wickets', label: 'Wkts' },
];

function PlayerListItem({ player, stats, rank, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.playerCard, pressed && styles.cardPressed]}
      onPress={() => onPress(player.id)}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {player.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
        </Text>
      </View>
      <View style={styles.playerInfo}>
        <Text style={styles.playerName}>{player.name}</Text>
        <Text style={styles.playerMeta}>
          {stats.matchesPlayed ?? 0} matches • {player.battingStyle}
        </Text>
      </View>
      <View style={styles.playerStats}>
        <Text style={styles.mainStat}>{stats.totalRuns}</Text>
        <Text style={styles.subStat}>runs</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

export default function PlayerListScreen() {
  const { players, getPlayerStats } = useApp();
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('runs');

  const playerStatsMap = useMemo(() => {
    const map = {};
    players.forEach(p => {
      map[p.id] = getPlayerStats(p.id);
    });
    return map;
  }, [players]);

  const filteredPlayers = useMemo(() => {
    let list = [...players];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const statsA = playerStatsMap[a.id];
      const statsB = playerStatsMap[b.id];
      switch (sortBy) {
        case 'runs': return (statsB?.totalRuns || 0) - (statsA?.totalRuns || 0);
        case 'average': return parseFloat(statsB?.average || '0') - parseFloat(statsA?.average || '0');
        case 'strikeRate': return parseFloat(statsB?.strikeRate || '0') - parseFloat(statsA?.strikeRate || '0');
        case 'wickets': return (statsB?.totalWickets || 0) - (statsA?.totalWickets || 0);
        default: return 0;
      }
    });
    return list;
  }, [players, playerStatsMap, search, sortBy]);

  const handlePlayerPress = useCallback((playerId) => {
    navigation.navigate('PlayerDetail', { playerId });
  }, [navigation]);

  const renderItem = useCallback(({ item, index }) => (
    <PlayerListItem
      player={item}
      stats={playerStatsMap[item.id] || { matchesPlayed: 0, totalRuns: 0, totalWickets: 0 }}
      rank={index + 1}
      onPress={handlePlayerPress}
    />
  ), [playerStatsMap, handlePlayerPress]);

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="account-group" size={72} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>No Players</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchRow}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search players..."
          placeholderTextColor={colors.textMuted}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Sort Chips */}
      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort:</Text>
        {SORT_OPTIONS.map((opt) => {
          const active = sortBy === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.sortChip, active && styles.sortChipActive]}
              onPress={() => setSortBy(opt.key)}
            >
              <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filteredPlayers}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={filteredPlayers.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingVertical: spacing.sm, paddingBottom: spacing.xl },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: borderRadius.md,
    margin: spacing.md, marginBottom: spacing.xs, paddingHorizontal: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  searchInput: { flex: 1, padding: spacing.sm + 2, fontSize: 15, color: colors.textPrimary, marginLeft: spacing.xs },
  sortRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, marginBottom: spacing.xs },
  sortLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted, marginRight: spacing.sm },
  sortChip: {
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg, backgroundColor: colors.surfaceLight,
    marginRight: spacing.xs, borderWidth: 1, borderColor: colors.border,
  },
  sortChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  sortChipText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
  sortChipTextActive: { color: colors.background },
  playerCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: borderRadius.md,
    padding: spacing.sm + 2, marginHorizontal: spacing.md, marginVertical: spacing.xs,
    borderWidth: 1, borderColor: colors.border,
  },
  cardPressed: { opacity: 0.85 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: colors.accent,
  },
  avatarText: { fontSize: 14, fontWeight: '700', color: colors.accent },
  playerInfo: { flex: 1, marginLeft: spacing.sm },
  playerName: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  playerMeta: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  playerStats: { alignItems: 'center', marginRight: spacing.sm },
  mainStat: { fontSize: 18, fontWeight: '700', color: colors.accent },
  subStat: { fontSize: 9, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase' },
  emptyContainer: { alignItems: 'center', paddingHorizontal: spacing.xl },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginTop: spacing.md },
});
