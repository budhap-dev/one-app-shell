import type { RouteProp } from '@react-navigation/native';
import { useState } from 'react';
import { View } from 'react-native';
import { ideas } from '../config';
import { goHome, type StackParams } from '../shell/navigate';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { space } from '../theme/tokens';
import { AppIcon } from '../ui/AppIcon';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { DetailScreen } from '../ui/Screen';
import { SearchBox, SearchResults } from '../ui/Search';
import { SwitchRow } from '../ui/SwitchRow';
import { Tag } from '../ui/Tag';
import { Text } from '../ui/Text';

export function IdeaScreen({ route }: { route: RouteProp<StackParams, 'Idea'> }) {
  const theme = useTheme();
  const idea = ideas.find(({ id }) => id === route.params.id);
  if (!idea) return null;
  return (
    <DetailScreen title={idea.title}>
      <Card>
        <Tag text="Concept" />
        <AppIcon name={idea.icon} size={48} tint={theme.brand} />
        <Text strong>{idea.problem}</Text>
        <Text>{idea.detail}</Text>
      </Card>
      {idea.steps && (
        <Card>
          {idea.steps.map((step, i) => (
            <View key={step} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.highlight, alignItems: 'center', justifyContent: 'center' }}>
                <Text strong tint={theme.onHighlight} allowFontScaling={false}>{i + 1}</Text>
              </View>
              <Text style={{ flex: 1 }}>{step}</Text>
            </View>
          ))}
        </Card>
      )}
      {idea.demo === 'search' && <SearchDemo />}
      {idea.demo === 'store-mode' && <StoreModeDemo />}
    </DetailScreen>
  );
}

function SearchDemo() {
  const [text, setText] = useState('');
  return (
    <>
      <SearchBox label="Search every shop" value={text} onChange={setText} />
      <SearchResults text={text} />
    </>
  );
}

function StoreModeDemo() {
  const { state, dispatch } = useStore();
  return (
    <Card>
      <SwitchRow label="I’m in a store" hint="A real app would notice this by itself" on={state.storeMode} onChange={(on) => dispatch({ type: 'set', key: 'storeMode', on })} />
      <Button label="See it on For you" onPress={goHome} />
    </Card>
  );
}
