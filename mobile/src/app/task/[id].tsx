import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/BottomSheet';
import { MiniMap } from '@/components/MiniMap';
import { useVerificationGate } from '@/components/VerifyPrompt';
import { unlockContact, useContactOptions } from '@/lib/contact';
import { formatKm, kilometres } from '@/lib/distance';
import { useTaskOrigin } from '@/lib/nearby';
import { formatPrice, taskById, useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** One line per sentence, so instructions read as a list. */
function steps(text: string) {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((step) => step.trim()).filter(Boolean);
}

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = taskById(id);
  const insets = useSafeAreaInsets();
  const { accepted, accept, favourites, toggleFavourite, mode } = useTasks();
  const { origin } = useTaskOrigin();
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const { options, reload } = useContactOptions(task?.id);
  const { guard, prompt } = useVerificationGate();
  const [unlocking, setUnlocking] = useState<'credit' | 'fee' | null>(null);

  if (!task) {
    return <Redirect href="/" />;
  }

  const isAccepted = accepted.includes(task.id) || !!options?.unlocked;
  const fee = options ? formatPrice(options.contact_fee_cents) : null;

  async function respond(useCredit: boolean) {
    if (!task) return;
    setUnlocking(useCredit ? 'credit' : 'fee');
    const result = await unlockContact(task.id, useCredit);
    setUnlocking(null);
    reload();
    if (!result.ok) {
      Alert.alert("Couldn't accept the task", result.message);
      return;
    }
    accept(task.id);
  }

  function acceptWithFee() {
    guard(() => {
      if (!fee) return respond(false);
      Alert.alert(
        'Accept this task?',
        `A contact fee of ${fee} will be charged to unlock the client's contact details.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: `Accept · ${fee}`, onPress: () => respond(false) },
        ],
      );
    });
  }

  const creditNote =
    options && !options.credit_eligible && options.available_credits > 0
      ? options.credit_ineligible_reason === 'task_not_eligible'
        ? `Free credits cover contact fees up to ${formatPrice(options.max_contact_fee_cents)}.`
        : "You've used the maximum free credits for this month."
      : null;
  const favourite = favourites.includes(task.id);
  const km = origin ? kilometres(origin, task.coordinate) : null;
  const instructions = steps(task.description);
  const { latitude, longitude } = task.coordinate;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={goBack}>
            <Ionicons name="arrow-back" size={24} color={colors.headerText} />
          </Pressable>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Task Details
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={favourite ? 'Remove from favourites' : 'Add to favourites'}
            accessibilityState={{ selected: favourite }}
            hitSlop={8}
            onPress={() => toggleFavourite(task.id)}
          >
            <Ionicons
              name={favourite ? 'heart' : 'heart-outline'}
              size={24}
              color={favourite ? colors.accent : colors.headerText}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.section, styles.top]}>
          <View style={styles.thumb}>
            <Ionicons name={task.icon} size={34} color={colors.primary} />
          </View>
          <View style={styles.topText}>
            <Text style={styles.title}>{task.title}</Text>
            <View style={styles.chips}>
              <View style={styles.chip}>
                <Text style={styles.chipText}>{task.category}</Text>
              </View>
              {isAccepted && (
                <View style={styles.acceptedChip}>
                  <Ionicons name="checkmark" size={14} color={colors.primaryText} />
                  <Text style={styles.acceptedChipText}>Accepted</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.rows}>
          <Row icon="wallet-outline" label={formatPrice(task.price)} />
          <View style={styles.rowGap} />
          <Row
            icon="document-text-outline"
            label="View task instructions"
            onPress={() => setInstructionsOpen(true)}
          />
        </View>

        <View style={styles.section}>
          <MiniMap coordinate={task.coordinate} style={styles.map}>
            {km !== null && (
              <View style={styles.distance}>
                <Ionicons name="location-outline" size={15} color={colors.ink} />
                <Text style={styles.distanceText}>{formatKm(km)}</Text>
              </View>
            )}
          </MiniMap>
          <Text style={styles.address}>
            {task.client}; {task.address}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              Linking.openURL(
                `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
              )
            }
            style={({ pressed }) => [styles.navigate, pressed && styles.pressed]}
          >
            <Text style={styles.navigateText}>Navigate</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>For this task you will:</Text>
          {instructions.map((step) => (
            <Text key={step} style={styles.step}>
              - {step}
            </Text>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        {mode === 'client' ? (
          <Text style={styles.clientNote}>
            Switch to Freelancer in My Account to accept tasks.
          </Text>
        ) : isAccepted ? (
          <View style={styles.acceptedRow}>
            <View style={[styles.action, styles.acceptedAction]} accessibilityLabel="Accepted">
              <Ionicons name="checkmark" size={20} color={colors.primaryText} />
              <Text style={styles.actionText}>Accepted</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: task.id } })}
              style={({ pressed }) => [styles.action, styles.chatAction, pressed && styles.pressed]}
            >
              <Ionicons name="chatbubble-outline" size={19} color={colors.primary} />
              <Text style={[styles.actionText, styles.chatText]}>Open chat</Text>
            </Pressable>
          </View>
        ) : options?.credit_eligible ? (
          <View style={styles.choices}>
            <Pressable
              accessibilityRole="button"
              accessibilityHint="No contact fee is charged"
              disabled={unlocking !== null}
              onPress={() => guard(() => respond(true))}
              style={({ pressed }) => [styles.action, styles.creditAction, pressed && styles.pressed]}
            >
              {unlocking === 'credit' ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <>
                  <Ionicons name="gift" size={19} color={colors.primaryText} />
                  <Text style={styles.actionText}>Use free contact credit</Text>
                </>
              )}
            </Pressable>
            <Text style={styles.feeNote}>
              No contact fee will be charged.{' '}
              {options.available_credits === 1
                ? 'You have 1 free credit.'
                : `You have ${options.available_credits} free credits.`}
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={unlocking !== null}
              onPress={acceptWithFee}
              hitSlop={6}
              style={({ pressed }) => [styles.payInstead, pressed && styles.pressed]}
            >
              {unlocking === 'fee' ? (
                <ActivityIndicator color={colors.inkSoft} />
              ) : (
                <Text style={styles.payInsteadText}>Accept and pay the {fee} contact fee</Text>
              )}
            </Pressable>
          </View>
        ) : (
          <View style={styles.choices}>
            <Pressable
              accessibilityRole="button"
              disabled={unlocking !== null}
              onPress={acceptWithFee}
              style={({ pressed }) => [styles.action, styles.acceptAction, pressed && styles.pressed]}
            >
              {unlocking ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <Text style={styles.actionText}>Accept Task</Text>
              )}
            </Pressable>
            {fee && (
              <Text style={styles.feeNote}>
                Contact fee: {fee}
                {creditNote ? `. ${creditNote}` : ''}
              </Text>
            )}
          </View>
        )}
      </View>
      {prompt}

      <BottomSheet visible={instructionsOpen} onClose={() => setInstructionsOpen(false)} fit>
        <Text style={styles.sheetTitle}>Task instructions</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {instructions.map((step, index) => (
            <View key={step} style={styles.sheetStep}>
              <Text style={styles.sheetNumber}>{index + 1}</Text>
              <Text style={styles.sheetStepText}>{step}</Text>
            </View>
          ))}
          <Text style={styles.sheetMeta}>
            {task.client} · {task.address} · {formatPrice(task.price)}
          </Text>
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

function Row({
  icon,
  label,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons name={icon} size={24} color={colors.inkSoft} />
      <Text style={styles.rowLabel}>{label}</Text>
      {onPress && <Ionicons name="chevron-forward" size={20} color={colors.inkSoft} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.input,
  },
  header: {
    backgroundColor: colors.header,
  },
  headerRow: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 14,
  },
  headerTitle: {
    flex: 1,
    fontFamily: fonts.title,
    fontSize: 19,
    color: colors.headerText,
  },
  content: {
    paddingBottom: 16,
  },
  section: {
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 16,
    backgroundColor: colors.surface,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  topText: {
    flex: 1,
    gap: 10,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.ink,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: colors.chip,
  },
  chipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.chipText,
  },
  acceptedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  acceptedChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.primaryText,
  },
  rows: {
    marginBottom: 8,
  },
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
  },
  rowPressed: {
    backgroundColor: colors.screen,
  },
  rowGap: {
    height: 4,
  },
  rowLabel: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  map: {
    height: 150,
    borderRadius: 10,
  },
  distance: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    height: 30,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    backgroundColor: colors.surface,
  },
  distanceText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
  },
  address: {
    marginTop: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
  navigate: {
    height: 46,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  navigateText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.ink,
  },
  sectionTitle: {
    marginBottom: 6,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.ink,
  },
  step: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  bottom: {
    paddingHorizontal: 14,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  action: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 8,
  },
  acceptAction: {
    backgroundColor: colors.price,
  },
  choices: {
    gap: 8,
  },
  creditAction: {
    backgroundColor: colors.primary,
  },
  feeNote: {
    textAlign: 'center',
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
  },
  payInstead: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payInsteadText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.inkSoft,
    textDecorationLine: 'underline',
  },
  acceptedRow: {
    flexDirection: 'row',
    gap: 10,
  },
  acceptedAction: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  chatAction: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  actionText: {
    fontFamily: fonts.bodyBold,
    fontSize: 17,
    color: colors.primaryText,
  },
  chatText: {
    color: colors.primary,
  },
  clientNote: {
    paddingVertical: 8,
    textAlign: 'center',
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  pressed: {
    opacity: 0.85,
  },
  sheetTitle: {
    marginBottom: 14,
    fontFamily: fonts.title,
    fontSize: 17,
    color: colors.ink,
  },
  sheetStep: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  sheetNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: 'hidden',
    textAlign: 'center',
    lineHeight: 26,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  sheetStepText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  sheetMeta: {
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
  },
});
