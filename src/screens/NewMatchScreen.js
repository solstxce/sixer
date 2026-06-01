import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  KeyboardAvoidingView, Platform, Alert, StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius } from '../theme';

export default function NewMatchScreen() {
  const { addMatch } = useApp();
  const navigation = useNavigation();

  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');

  const handleSubmit = () => {
    if (!teamA.trim() || !teamB.trim()) {
      Alert.alert('Required', 'Both team names are required.');
      return;
    }
    const newMatch = addMatch({
      teamAName: teamA.trim(),
      teamBName: teamB.trim(),
      date,
      location: location.trim(),
    });
    Alert.alert('Created', 'Match has been created!');
    navigation.navigate('MatchDetail', { matchId: newMatch.id });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.teamsRow}>
          <View style={styles.teamInputWrap}>
            <Text style={styles.label}>Team A</Text>
            <TextInput
              style={styles.input}
              value={teamA}
              onChangeText={setTeamA}
              placeholder="e.g. Mumbai Titans"
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <Text style={styles.vsLabel}>VS</Text>
          <View style={styles.teamInputWrap}>
            <Text style={styles.label}>Team B</Text>
            <TextInput
              style={styles.input}
              value={teamB}
              onChangeText={setTeamB}
              placeholder="e.g. Chennai Royals"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <Text style={styles.label}>Date</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Location</Text>
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Wankhede Stadium"
          placeholderTextColor={colors.textMuted}
        />

        <Pressable
          style={({ pressed }) => [styles.submitBtn, pressed && styles.submitBtnPressed]}
          onPress={handleSubmit}
        >
          <MaterialCommunityIcons name="cricket" size={20} color={colors.background} />
          <Text style={styles.submitText}>  Create Match</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.md, paddingBottom: spacing.xxl },
  label: {
    fontSize: 13, fontWeight: '600', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.xs, marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.surface, borderRadius: borderRadius.sm, padding: spacing.sm + 4,
    fontSize: 16, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border,
  },
  teamsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  teamInputWrap: { flex: 1 },
  vsLabel: { fontSize: 16, fontWeight: '800', color: colors.textMuted, paddingBottom: spacing.sm + 4 },
  submitBtn: {
    flexDirection: 'row', backgroundColor: colors.accent, borderRadius: borderRadius.md,
    padding: spacing.md, alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.lg, shadowColor: colors.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  submitBtnPressed: { opacity: 0.85 },
  submitText: { fontSize: 17, fontWeight: '700', color: colors.background },
});
