import React, { useCallback } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import MatchCard from '../components/MatchCard';
import { colors, spacing, borderRadius } from '../theme';

export default function MatchListScreen() {
  const { matches } = useApp();
  const navigation = useNavigation();

  const handleMatchPress = useCallback((matchId) => {
    navigation.navigate('MatchDetail', { matchId });
  }, [navigation]);

  const renderItem = useCallback(({ item }) => (
    <MatchCard match={item} onPress={handleMatchPress} />
  ), [handleMatchPress]);

  const renderHeader = () => (
    <Pressable
      style={({ pressed }) => [styles.newMatchBtn, pressed && styles.newMatchBtnPressed]}
      onPress={() => navigation.navigate('NewMatch')}
    >
      <MaterialCommunityIcons name="plus-circle-outline" size={20} color={colors.background} />
      <Text style={styles.newMatchText}>  New Match</Text>
    </Pressable>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="cricket" size={72} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>No Matches Yet</Text>
      <Text style={styles.emptySubtitle}>Tap "New Match" to create your first match.</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={matches}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={matches.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingVertical: spacing.sm, paddingBottom: spacing.xl },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  newMatchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: borderRadius.md,
    padding: spacing.sm + 4,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  newMatchBtnPressed: { opacity: 0.85 },
  newMatchText: { fontSize: 15, fontWeight: '700', color: colors.background },
  emptyContainer: { alignItems: 'center', paddingHorizontal: spacing.xl },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginTop: spacing.md, marginBottom: spacing.sm },
  emptySubtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});
