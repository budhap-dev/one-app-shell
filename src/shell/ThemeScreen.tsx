import { Pressable, View } from 'react-native';
import { useStore } from '../state/store';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/theme';
import { themes, type Theme } from '../theme/themes';
import { color, radius, space } from '../theme/tokens';
import { announce } from '../ui/announce';
import { AppIcon } from '../ui/AppIcon';
import { tap } from '../ui/haptics';
import { Scatter } from '../ui/Scatter';
import { DetailScreen } from '../ui/Screen';
import { Text } from '../ui/Text';

const groups = [...new Set(themes.map((theme) => theme.group))];

export function ThemeScreen() {
  return (
    <DetailScreen title="Theme">
      <Text muted>Pick a look for the whole app. Each shop keeps its own colour, so you always know where you are.</Text>
      {groups.map((group) => (
        <View key={group} style={{ gap: space.m }}>
          <Text heading size="heading">{group}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={group} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m }}>
            {themes.filter((theme) => theme.group === group).map((theme) => <Choice key={theme.id} option={theme} />)}
          </View>
        </View>
      ))}
    </DetailScreen>
  );
}

function Choice({ option }: { option: Theme }) {
  const { dispatch } = useStore();
  const { wide } = useLayout();
  const chosen = useTheme().id === option.id;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={option.line ? `${option.name}. ${option.line}` : option.name}
      aria-checked={chosen}
      onPress={() => {
        dispatch({ type: 'theme', id: option.id });
        announce(`${option.name} theme on`);
        tap();
      }}
      style={({ pressed }) => ({ width: wide ? '31%' : '47%', borderRadius: radius.l, borderWidth: 3, borderColor: chosen ? option.brand : color.divider, backgroundColor: color.surface, overflow: 'hidden', opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ height: 84, backgroundColor: option.brand, alignItems: 'center', justifyContent: 'center' }}>
        {option.line && <Scatter icon={option.icon} tint={option.highlight} />}
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: option.highlight, alignItems: 'center', justifyContent: 'center' }}>
          <AppIcon name={option.icon} size={28} tint={option.onHighlight} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, padding: space.m }}>
        <Text strong style={{ flex: 1 }}>{option.name}</Text>
        {chosen && <AppIcon name="tick" size={20} tint={option.brand} />}
      </View>
    </Pressable>
  );
}
