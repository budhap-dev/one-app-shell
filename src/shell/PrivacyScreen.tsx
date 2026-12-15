import { useStore } from '../state/store';
import { Card } from '../ui/Card';
import { DetailScreen } from '../ui/Screen';
import { SwitchRow } from '../ui/SwitchRow';
import { Text } from '../ui/Text';

export function PrivacyScreen() {
  const { state, dispatch } = useStore();
  return (
    <DetailScreen title="Privacy and personalisation">
      <Card>
        <SwitchRow
          label="Personal recommendations"
          hint="Uses what you do across your apps to choose picks for you"
          on={state.personal}
          onChange={(on) => dispatch({ type: 'set', key: 'personal', on })}
        />
      </Card>
      <Card>
        <Text heading size="heading">What this changes</Text>
        <Text>On: For you shows picks based on your searches, saved items and offers.</Text>
        <Text>Off: For you shows what is popular with everyone, and your activity isn’t used.</Text>
        <Text muted>Your list, offers and balance work the same either way.</Text>
      </Card>
    </DetailScreen>
  );
}
