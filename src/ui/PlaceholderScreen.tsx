import type { IconName } from '../../customise/icons';
import { useTheme } from '../theme/theme';
import { space } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { Card } from './Card';
import { DetailScreen } from './Screen';
import { Tag } from './Tag';
import { Text } from './Text';

export function PlaceholderScreen({ title, icon, about, from, samples }: { title: string; icon: IconName; about: string; from: string; samples: string[] }) {
  const theme = useTheme();
  return (
    <DetailScreen title={title}>
      <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
        <AppIcon name={icon} size={56} tint={theme.brand} />
        <Text style={{ textAlign: 'center', maxWidth: 420 }}>{about}</Text>
        <Text muted size="small">From {from}</Text>
      </Card>
      {samples.map((sample) => (
        <Card key={sample} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1 }}>{sample}</Text>
          <Tag text="Sample" />
        </Card>
      ))}
    </DetailScreen>
  );
}
