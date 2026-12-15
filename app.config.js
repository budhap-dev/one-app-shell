// The app's name and launch colour come from customise/, so there is one place to change them.
const { appName, description } = require('./customise/app.json');
const { brand } = require('./customise/colours.json');

const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'one-app';
// Ids can't start with a number, so a name such as "4 Shops" becomes app4shops.
const id = `com.example.${slug.replace(/-/g, '').replace(/^(?=\d)/, 'app')}`;

module.exports = {
  expo: {
    name: appName,
    description,
    slug,
    version: '1.0.0',
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    backgroundColor: brand.main,
    ios: { supportsTablet: true, bundleIdentifier: id },
    android: {
      package: id,
      adaptiveIcon: { backgroundColor: brand.main, foregroundImage: './assets/icon-foreground.png' },
    },
    web: { favicon: './assets/favicon.png', output: 'single' },
    plugins: ['expo-font', 'expo-system-ui'],
  },
};
