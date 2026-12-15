import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ideas } from '../config';
import { goTo } from '../shell/navigate';
import { rise } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { color, radius, space } from '../theme/tokens';
import { AppIcon } from '../ui/AppIcon';
import { DetailScreen } from '../ui/Screen';
import { Tag } from '../ui/Tag';
import { Text } from '../ui/Text';

export function NextScreen() {
  const theme = useTheme();
  return (
    <DetailScreen title="What’s next">
      <Text>Ideas for after the four apps are together. The first two can be tried here.</Text>
      {ideas.map((idea, i) => (
        <Animated.View key={idea.id} entering={rise(i)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${idea.title}. ${idea.problem} Concept`}
            onPress={() => goTo('Idea', { id: idea.id })}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.l, padding: space.l, borderRadius: radius.l, borderWidth: 1, borderColor: color.divider, backgroundColor: pressed ? color.surfaceSunken : color.surface })}
          >
            <AppIcon name={idea.icon} size={32} tint={theme.brand} />
            <View style={{ flex: 1, gap: space.xs }}>
              <Text strong>{idea.title}</Text>
              <Text muted size="small">{idea.problem}</Text>
              <Tag text={idea.demo ? 'Concept, try it' : 'Concept'} />
            </View>
            <AppIcon name="next" tint={color.textMuted} />
          </Pressable>
        </Animated.View>
      ))}
    </DetailScreen>
  );
}
