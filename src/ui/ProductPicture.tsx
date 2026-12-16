import { useState } from 'react';
import { Image, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { icons, type IconName } from '../../customise/icons';
import { productImages } from '../../customise/images';
import { productPicture, products } from '../config';
import { appTint, color, radius } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { productSvg } from './art';

/** Your picture if there is one, then the one for its barcode, then the drawing, then the product's app icon. */
export function ProductPicture({ id, size = 72 }: { id: string; size?: number }) {
  const { app } = products[id];
  const drawing = productSvg(id);
  const inner = size * 0.8;
  const address = productImages[id] ? undefined : productPicture(id);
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
      {address && <FetchedPicture key={address} address={address} size={size} />}
    </View>
  );
}

/** Covers the drawing once it has loaded. If it can't load, the drawing stays. */
function FetchedPicture({ address, size }: { address: string; size: number }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      testID="fetched-picture"
      source={{ uri: address }}
      onLoad={() => setLoaded(true)}
      resizeMode="contain"
      style={{ position: 'absolute', width: size, height: size, backgroundColor: color.surface, opacity: loaded ? 1 : 0 }}
    />
  );
}
