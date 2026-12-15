import { Image, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { icons, type IconName } from '../../customise/icons';
import { productImages } from '../../customise/images';
import { products } from '../config';
import { appTint, radius } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { productSvg } from './art';

/** Your picture if there is one, then the drawing, then the product's app icon. */
export function ProductPicture({ id, size = 72 }: { id: string; size?: number }) {
  const { app } = products[id];
  const drawing = productSvg(id);
  const inner = size * 0.8;
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: radius.m, backgroundColor: appTint(app), alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
    >
      {productImages[id] ? (
        <Image source={productImages[id]} style={{ width: size, height: size }} resizeMode="cover" />
      ) : drawing ? (
        <SvgXml xml={drawing} width={inner} height={inner} />
      ) : (
        <AppIcon name={(app in icons ? app : 'offer') as IconName} size={size * 0.5} />
      )}
    </View>
  );
}
