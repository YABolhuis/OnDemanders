import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FavouriteButton } from '@/components/FavouriteButton';
import { formatKm } from '@/lib/distance';
import { formatPrice, type Task } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

/** One row of the Available Tasks list: a full-width card that opens the task when tapped. */
export function TaskListItem({
  task,
  km,
  accepted,
  onPress,
  onMenu,
}: {
  task: Task;
  km: number | null;
  accepted: boolean;
  onPress: () => void;
  /** Without it the row has no three-dots menu. */
  onMenu?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${formatPrice(task.price)}, ${task.place}${km === null ? '' : `, ${formatKm(km)}`}${accepted ? ', accepted' : ''}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.main}>
        <View style={styles.thumb}>
          <Ionicons name={task.icon} size={30} color={colors.primary} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={2}>
            {task.title}
          </Text>
          <View style={styles.subtitle}>
            <Ionicons name="location-outline" size={14} color={colors.muted} />
            <Text style={styles.subtitleText} numberOfLines={1}>
              {task.address}
            </Text>
          </View>
          <Text style={styles.price}>{formatPrice(task.price)}</Text>
        </View>
        <FavouriteButton task={task} />
        {onMenu && (
          <Pressable
            onPress={onMenu}
            accessibilityRole="button"
            accessibilityLabel={`More options for ${task.title}`}
            hitSlop={10}
            style={styles.menu}
          >
            <Ionicons name="ellipsis-vertical" size={20} color={colors.ink} />
          </Pressable>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{task.category}</Text>
        </View>
        {accepted && (
          <View style={styles.accepted}>
            <Ionicons name="checkmark" size={14} color={colors.primaryText} />
            <Text style={styles.acceptedText}>Accepted</Text>
          </View>
        )}
        <View style={styles.spacer} />
        {km !== null && (
          <View style={styles.distance}>
            <Ionicons name="location-outline" size={16} color={colors.ink} />
            <Text style={styles.distanceText}>{formatKm(km)}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.input,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 16,
    color: colors.ink,
  },
  subtitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  subtitleText: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
  price: {
    fontFamily: fonts.title,
    fontSize: 16,
    color: colors.price,
  },
  menu: {
    paddingTop: 2,
  },
  footer: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: colors.chip,
  },
  chipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.chipText,
  },
  accepted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  acceptedText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.primaryText,
  },
  spacer: {
    flex: 1,
  },
  distance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  distanceText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
  },
});
