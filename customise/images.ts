// Your own pictures. Put the files in customise/images/ and list them here.
// Anything you leave out uses the drawings that come with the app.
import type { ImageSourcePropType } from 'react-native';

/** Shown in the header and at launch, in place of the four tiles. For example: require('./images/logo.png') */
export const logo: ImageSourcePropType | undefined = undefined;

/** One per product id in products.json. For example: suncream: require('./images/suncream.png') */
export const productImages: Record<string, ImageSourcePropType> = {};
