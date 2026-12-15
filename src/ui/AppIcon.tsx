import { Image, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { icons, type IconName, type IconValue } from '../../customise/icons';
import { appColour, color, radius } from '../theme/tokens';

const hidden = { 'aria-hidden': true, importantForAccessibility: 'no-hide-descendants' as const };

/** Decorative, so always hidden from screen readers. The control around it carries the label. */
export function AppIcon({ name, size = 24, tint = color.text }: { name: IconName; size?: number; tint?: string }) {
  const icon: IconValue = icons[name];
  return (
    <View {...hidden}>
      {typeof icon === 'string' ? (
        <MaterialCommunityIcons name={icon} size={size} color={tint} allowFontScaling={false} />
      ) : 'svg' in icon ? (
        <SvgXml xml={icon.svg} width={size} height={size} color={tint} />
      ) : (
        <Image source={icon.image} style={{ width: size, height: size }} resizeMode="contain" />
      )}
    </View>
  );
}

/** A product's icon on a rounded tile in its own colour. */
export function AppTile({ id, icon, size = 40 }: { id: string; icon: IconName; size?: number }) {
  const pair = appColour(id);
  return (
    <View
      {...hidden}
      style={{ width: size, height: size, borderRadius: Math.min(radius.m, size / 3.2), backgroundColor: pair.main, alignItems: 'center', justifyContent: 'center' }}
    >
      <AppIcon name={icon} size={size * 0.58} tint={pair.on} />
    </View>
  );
}
