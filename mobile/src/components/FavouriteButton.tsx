import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable } from 'react-native';

import { type Task, useTasks } from '@/lib/tasks';
import { colors } from '@/theme';

export function FavouriteButton({ task, size = 22 }: { task: Task; size?: number }) {
  const { favourites, toggleFavourite } = useTasks();
  const favourite = favourites.includes(task.id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={favourite ? `Remove ${task.title} from favourites` : `Add ${task.title} to favourites`}
      accessibilityState={{ selected: favourite }}
      hitSlop={8}
      onPress={() => toggleFavourite(task.id)}
    >
      <Ionicons
        name={favourite ? 'heart' : 'heart-outline'}
        size={size}
        color={favourite ? colors.primary : colors.ink}
      />
    </Pressable>
  );
}
