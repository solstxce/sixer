import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  KeyboardAvoidingView, Platform, Alert, StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { usePlayers } from '../context/PlayerContext';
import { colors, spacing, borderRadius, typography } from '../theme';

export default function AddPlayerScreen({ navigation, route }) {
  const { addPlayer, updatePlayer } = usePlayers();
  const editingPlayer = route.params?.player;
  const isEditing = !!editingPlayer;

  const [name, setName] = useState('');
  const [runs, setRuns] = useState('');
  const [ballsFaced, setBallsFaced] = useState('');
  const [fours, setFours] = useState('');
  const [sixes, setSixes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingPlayer) {
      setName(editingPlayer.name);
      setRuns(String(editingPlayer.runs));
      setBallsFaced(String(editingPlayer.ballsFaced));
      setFours(String(editingPlayer.fours));
      setSixes(String(editingPlayer.sixes));
    }
  }, [editingPlayer]);

  const numRuns = parseInt(runs) || 0;
  const numBalls = parseInt(ballsFaced) || 0;
  const liveSR = numBalls > 0 ? ((numRuns / numBalls) * 100).toFixed(1) : '0.0';
  const srValue = parseFloat(liveSR);
  const srColor = srValue >= 140 ? colors.success : srValue >= 120 ? colors.warning : colors.danger;

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = 'Player name is required';
    const r = parseInt(runs);
    const b = parseInt(ballsFaced);
    const f = parseInt(fours);
    const s = parseInt(sixes);
    if (isNaN(r) || r < 0) newErrors.runs = 'Enter a valid number ≥ 0';
    if (isNaN(b) || b < 0) newErrors.ballsFaced = 'Enter a valid number ≥ 0';
    if (isNaN(f) || f < 0) newErrors.fours = 'Enter a valid number ≥ 0';
    if (isNaN(s) || s < 0) newErrors.sixes = 'Enter a valid number ≥ 0';
    if (f > Math.floor(r / 4) && r > 0) newErrors.fours = 'Fours seem too high for runs scored';
    if (s > Math.floor(r / 6) && r > 0) newErrors.sixes = 'Sixes seem too high for runs scored';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const playerData = {
      name: name.trim(),
      runs: parseInt(runs) || 0,
      ballsFaced: parseInt(ballsFaced) || 0,
      fours: parseInt(fours) || 0,
      sixes: parseInt(sixes) || 0,
    };

    if (isEditing) {
      updatePlayer({ ...playerData, id: editingPlayer.id });
      Alert.alert('Updated', `${playerData.name}'s stats updated!`);
    } else {
      addPlayer(playerData);
      Alert.alert('Added', `${playerData.name} has been added!`);
    }

    // Reset form
    setName('');
    setRuns('');
    setBallsFaced('');
    setFours('');
    setSixes('');
    setErrors({});

    navigation.navigate('Home');
  };

  const inputStyle = (field) => [
    styles.input,
    errors[field] && styles.inputError,
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Live SR Preview */}
        <View style={styles.srPreview}>
          <Text style={styles.srLabel}>Live Strike Rate</Text>
          <Text style={[styles.srValue, { color: srColor }]}>{liveSR}</Text>
        </View>

        {/* Player Name */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Player Name</Text>
          <TextInput
            style={inputStyle('name')}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Virat Kohli"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="words"
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Runs</Text>
            <TextInput
              style={inputStyle('runs')}
              value={runs}
              onChangeText={setRuns}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textMuted}
            />
            {errors.runs && <Text style={styles.errorText}>{errors.runs}</Text>}
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Balls Faced</Text>
            <TextInput
              style={inputStyle('ballsFaced')}
              value={ballsFaced}
              onChangeText={setBallsFaced}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textMuted}
            />
            {errors.ballsFaced && <Text style={styles.errorText}>{errors.ballsFaced}</Text>}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Fours (4s)</Text>
            <TextInput
              style={inputStyle('fours')}
              value={fours}
              onChangeText={setFours}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textMuted}
            />
            {errors.fours && <Text style={styles.errorText}>{errors.fours}</Text>}
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Sixes (6s)</Text>
            <TextInput
              style={inputStyle('sixes')}
              value={sixes}
              onChangeText={setSixes}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textMuted}
            />
            {errors.sixes && <Text style={styles.errorText}>{errors.sixes}</Text>}
          </View>
        </View>

        {/* Submit Button */}
        <Pressable
          style={({ pressed }) => [
            styles.submitBtn,
            pressed && styles.submitBtnPressed,
          ]}
          onPress={handleSubmit}
        >
          <View style={styles.submitBtnContent}>
            {isEditing ? (
              <Ionicons name="create-outline" size={20} color={colors.background} style={{ marginRight: 8 }} />
            ) : (
              <MaterialCommunityIcons name="cricket" size={20} color={colors.background} style={{ marginRight: 8 }} />
            )}
            <Text style={styles.submitBtnText}>
              {isEditing ? 'Update Player' : 'Add Batsman'}
            </Text>
          </View>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  srPreview: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  srLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  srValue: {
    fontSize: 42,
    fontWeight: '800',
  },
  fieldGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    padding: spacing.sm + 4,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginTop: 4,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfField: {
    flex: 1,
    marginBottom: spacing.md,
  },
  submitBtn: {
    backgroundColor: colors.accent,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitBtnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  submitBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.background,
  },
});
