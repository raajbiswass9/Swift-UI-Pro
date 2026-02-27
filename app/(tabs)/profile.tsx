import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  Platform,
  Modal,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { SectionHeader } from '@/components/SectionHeader';
import { PlanetOrb } from '@/components/PlanetBadge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

function EditBirthInfoModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { user, setUser } = useApp();
  const insets = useSafeAreaInsets();

  const [birthDate, setBirthDate] = useState(user?.birthDate || '');
  const [birthTime, setBirthTime] = useState(user?.birthTime || '');
  const [location, setLocation] = useState(user?.location || '');
  const [saving, setSaving] = useState(false);

  const handleOpen = () => {
    setBirthDate(user?.birthDate || '');
    setBirthTime(user?.birthTime || '');
    setLocation(user?.location || '');
  };

  const handleSave = async () => {
    setSaving(true);
    await setUser({
      name: user?.name || 'Seeker',
      birthDate: birthDate.trim(),
      birthTime: birthTime.trim(),
      location: location.trim(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      onShow={handleOpen}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.modalOverlay} onPress={onClose}>
          <Pressable
            style={[styles.modalSheet, { paddingBottom: insets.bottom + 24 }]}
            onPress={() => {}}
          >
            {Platform.OS === 'ios' && (
              <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
            )}
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <View style={styles.modalContent}>
                <View style={styles.modalHandle} />
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Edit Birth Info</Text>
                  <Pressable onPress={onClose} hitSlop={10}>
                    <Ionicons name="close" size={22} color={COLORS.textSecondary} />
                  </Pressable>
                </View>

                <View style={styles.editField}>
                  <View style={styles.editFieldLabel}>
                    <View style={styles.editFieldIcon}>
                      <Ionicons name="calendar-outline" size={15} color={COLORS.accent} />
                    </View>
                    <Text style={styles.editLabel}>BIRTH DATE</Text>
                  </View>
                  <TextInput
                    style={styles.editInput}
                    value={birthDate}
                    onChangeText={setBirthDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={COLORS.textDim}
                    keyboardType="numeric"
                    returnKeyType="next"
                  />
                  <Text style={styles.editHint}>Format: YYYY-MM-DD (e.g. 1993-05-14)</Text>
                </View>

                <View style={styles.editField}>
                  <View style={styles.editFieldLabel}>
                    <View style={styles.editFieldIcon}>
                      <Ionicons name="time-outline" size={15} color={COLORS.accent} />
                    </View>
                    <Text style={styles.editLabel}>BIRTH TIME</Text>
                  </View>
                  <TextInput
                    style={styles.editInput}
                    value={birthTime}
                    onChangeText={setBirthTime}
                    placeholder="HH:MM (e.g. 14:32)"
                    placeholderTextColor={COLORS.textDim}
                    keyboardType="numeric"
                    returnKeyType="next"
                  />
                  <Text style={styles.editHint}>24-hour format recommended</Text>
                </View>

                <View style={styles.editField}>
                  <View style={styles.editFieldLabel}>
                    <View style={styles.editFieldIcon}>
                      <Ionicons name="location-outline" size={15} color={COLORS.accent} />
                    </View>
                    <Text style={styles.editLabel}>LOCATION</Text>
                  </View>
                  <TextInput
                    style={styles.editInput}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="City, Country (e.g. London, UK)"
                    placeholderTextColor={COLORS.textDim}
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                  />
                </View>

                <PrimaryButton
                  onPress={handleSave}
                  label="Save Changes"
                  loading={saving}
                  style={styles.saveButton}
                />
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon as any} size={16} color={COLORS.accent} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, notificationsEnabled, setNotificationsEnabled, tasks } = useApp();
  const insets = useSafeAreaInsets();
  const [showEditModal, setShowEditModal] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = parseInt(month, 10);
    if (m < 1 || m > 12) return dateStr;
    return `${months[m - 1]} ${parseInt(day, 10)}, ${year}`;
  };

  return (
    <CosmicBackground>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 }]}
      >
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <Text style={styles.screenTitle}>Profile</Text>
          <Text style={styles.screenSubtitle}>Your cosmic identity</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify()} style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <PlanetOrb planet="Moon" size={64} />
            </View>
          </View>
          <Text style={styles.displayName}>{user?.name || 'Cosmic Seeker'}</Text>
          <Text style={styles.displayLocation}>{user?.location || 'Unknown Realm'}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalCount}</Text>
            <Text style={styles.statLabel}>Intentions</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={[styles.statNumber, { color: COLORS.success }]}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.gold }]}>{totalCount - completedCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <SectionHeader title="Birth Information" />
            <Pressable
              style={styles.editBtn}
              onPress={() => {
                setShowEditModal(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Ionicons name="pencil-outline" size={14} color={COLORS.accentLight} />
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          </View>
          <CosmicCard glowColor={COLORS.accent}>
            <InfoRow
              icon="calendar-outline"
              label="Birth Date"
              value={user?.birthDate ? formatDate(user.birthDate) : '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="time-outline"
              label="Birth Time"
              value={user?.birthTime || '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="location-outline"
              label="Location"
              value={user?.location || '—'}
            />
          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.section}>
          <SectionHeader title="Settings" />
          <CosmicCard>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIconWrap}>
                  <Ionicons name="notifications-outline" size={18} color={COLORS.accent} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={styles.settingLabel}>Optimal Task Notifications</Text>
                  <Text style={styles.settingDescription}>Alert me during aligned planetary hours</Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: COLORS.border, true: COLORS.accent + '80' }}
                thumbColor={notificationsEnabled ? COLORS.accentLight : COLORS.textDim}
                ios_backgroundColor={COLORS.border}
              />
            </View>
          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
          <CosmicCard>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIconWrap, { backgroundColor: COLORS.goldGlow }]}>
                  <Ionicons name="sparkles-outline" size={18} color={COLORS.gold} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={styles.settingLabel}>CosmicDo</Text>
                  <Text style={styles.settingDescription}>Align your tasks with the cosmos</Text>
                </View>
              </View>
              <Text style={styles.versionText}>v1.0</Text>
            </View>
          </CosmicCard>
        </Animated.View>
      </ScrollView>

      <EditBirthInfoModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
      />
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 24,
  },
  screenTitle: {
    fontSize: 32,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  screenSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: COLORS.accent + '40',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayName: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  displayLocation: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 4,
  },
  statCardMiddle: {
    borderColor: COLORS.success + '30',
  },
  statNumber: {
    fontSize: 26,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.3,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.accent + '18',
    borderWidth: 1,
    borderColor: COLORS.accent + '35',
  },
  editBtnText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.accentLight,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  infoIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.separator,
    marginVertical: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingTextGroup: {
    flex: 1,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
  },
  settingDescription: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    marginTop: 1,
  },
  versionText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundLight : 'transparent',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.cardBorder,
    maxHeight: '88%',
  },
  modalContent: {
    padding: 24,
    gap: 20,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textDim,
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  editField: {
    gap: 8,
  },
  editFieldLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  editFieldIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  editInput: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  editHint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    marginTop: -2,
  },
  saveButton: {},
});
