# Put the real Scan app in the Scan tab

The Scan app stays in its own repository. It is published as a package, and the shell installs a version of it.

```
scan-app repository  ──▶  @yourcompany/scan 1.0.0  ──▶  one-app-shell
```

Do Parts 1 to 4 first, using a package file on your computer. No accounts are needed. Set up a registry (Part 5) once it works.

Replace `yourcompany` with your organisation's name, in lowercase. Make the shell changes in a private copy, because the package name shows who you are.

## Before you start: compare versions

The shell and the Scan app share one copy of React and React Native, so the versions must match. Check the Scan app's `package.json` against the shell's:

| Package | Shell has |
|---|---|
| `react-native` | 0.88.2 |
| `react` | 19.3.0 |
| `@react-navigation/native` | 7.5.3 |
| `expo`, if the Scan app uses it | 58.1.3 |

If React Native or React differ, upgrade the Scan app first. This is often the biggest part of the work.

## Part 1. In the Scan app: make the package

**1. Move the screens and logic into a package folder.** The rest of the app stays where it is, so it still runs on its own.

```
scan-app/
  App.tsx                 stays, and becomes very small
  index.js, ios/, android/   stay as they are
  packages/scan/
    package.json          new
    src/
      index.tsx           new, the way in
      ...                 your screens, logic, images and fonts
```

**2. Create `packages/scan/package.json`:**

```json
{
  "name": "@yourcompany/scan",
  "version": "1.0.0",
  "main": "src/index.tsx",
  "types": "src/index.tsx",
  "files": ["src"],
  "repository": "github:yourcompany/scan-app",
  "publishConfig": { "registry": "https://npm.pkg.github.com" },
  "peerDependencies": {
    "@react-navigation/native": "^7.5.3",
    "react": "19.3.0",
    "react-native": "0.88.2"
  }
}
```

Then add the other libraries your code uses:

- **Has native code** (camera, storage, gestures) or is part of React Navigation: add to `peerDependencies`.
- **JavaScript only** (such as a date library): add to `dependencies`.

Don't add `"private": true`. It blocks publishing.

**3. Create `packages/scan/src/index.tsx`:**

```tsx
import { NavigationContainer } from '@react-navigation/native';
import { ScanNavigator } from './ScanNavigator'; // your own first screen or navigator

export type ScanAppProps = {
  firstName: string;
  session: string;
  /** Call this after each successful scan. */
  onItemScanned: (productId: string) => void;
  /** Call this when the customer finishes their shop. */
  onFinished: () => void;
};

export function ScanApp({ firstName, session, onItemScanned, onFinished }: ScanAppProps) {
  return (
    <NavigationContainer>
      <ScanNavigator firstName={firstName} session={session} onItemScanned={onItemScanned} onFinished={onFinished} />
    </NavigationContainer>
  );
}
```

Put your existing providers, such as Redux, inside `ScanApp` too. Leave out `NavigationContainer` if the app doesn't use React Navigation.

**4. Make the Scan app use the package.** Its `App.tsx` becomes:

```tsx
import { ScanApp } from './packages/scan/src';

export default function App() {
  return <ScanApp firstName="Test" session="test" onItemScanned={console.log} onFinished={() => {}} />;
}
```

**5. Run the Scan app on its own** and check that it still works.

**Check these in the package code:**

- [ ] Imports between your files are relative (`../screens/Home`). Shortcuts such as `@/screens/Home` won't work in the shell.
- [ ] Settings such as web addresses come in as props. The package can't read the Scan app's `.env` file.
- [ ] `AppRegistry.registerComponent` and `registerRootComponent` are not in `packages/scan`.
- [ ] There are no passwords or keys in `packages/scan`.

## Part 2. In the Scan app: create the package file

```
cd packages/scan
npm pack --dry-run
npm pack
```

The first command lists what will be included. The second creates `yourcompany-scan-1.0.0.tgz`.

## Part 3. In the shell: connect it

**1. Install the package file.** Use the real path on your computer:

```
npm install ../scan-app/packages/scan/yourcompany-scan-1.0.0.tgz
```

**2. Install its native libraries in the shell too.** Include everything from the package's `peerDependencies` that the shell's `package.json` doesn't list:

```
npx expo install <library names>
```

**3. Create `src/miniapps/scan/ScanTab.tsx`:**

```tsx
import { NavigationIndependentTree } from '@react-navigation/native';
import { ScanApp } from '@yourcompany/scan';
import { customerById } from '../../config';
import { useStore } from '../../state/store';

export function ScanTab() {
  const { state, dispatch } = useStore();
  return (
    <NavigationIndependentTree>
      <ScanApp
        key={state.run}
        firstName={customerById(state.customerId).firstName}
        session={state.session ?? ''}
        onItemScanned={(productId) => dispatch({ type: 'scan', product: productId })}
        onFinished={() => {
          dispatch({ type: 'finish' });
          dispatch({ type: 'new-shop' });
        }}
      />
    </NavigationIndependentTree>
  );
}
```

This keeps the rest of the demo working. A scan ticks the item off the shopping list, and finishing adds any active offers to the Perks balance.

**4. Use it in `src/miniapps/scan/index.tsx`.** Change two lines:

```tsx
import { ScanTab } from './ScanTab';   // was: import { ScanScreen } from './ScanScreen';

  Screen: ScanTab,                     // was: Screen: ScanScreen,
```

To go back to the built-in demo screen, undo these two lines.

The built-in screen also shows suggestions with an aisle number. They are part of that screen, so they go when you replace it. To keep them, the Scan app would need to show its own, or leave room for the shell's `Suggestion.tsx`.

**5. Match the product ids.** `onItemScanned` needs an id from `customise/products.json`, not a barcode. The shell ignores ids it doesn't know. Either turn barcodes into those ids in the Scan app, or change the ids in `customise/` to match yours.

**6. Allow the camera.** In `app.config.js`, change the `ios` line and add `permissions` under `android`:

```js
ios: {
  supportsTablet: true,
  bundleIdentifier: id,
  infoPlist: { NSCameraUsageDescription: 'Used to scan items as you shop.' },
},
android: {
  package: id,
  permissions: ['android.permission.CAMERA'],
  // keep adaptiveIcon as it is
},
```

Copy across any other permissions from the Scan app's `Info.plist` and `AndroidManifest.xml`.

**7. Let the tests read the package.** In `package.json`, add this inside `"jest"`:

```json
"transformIgnorePatterns": [
  "/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|standard-navigation|@yourcompany))",
  "/node_modules/react-native-reanimated/plugin/",
  "/node_modules/@react-native/babel-preset/"
]
```

Four tests in `__tests__/app.test.tsx` will now fail, because they check the built-in demo screen:

- `For you and the four apps show as tabs in order, and each opens its screen`: change `Scan as you shop` to some text on your first screen.
- `activate an offer, scan the product twice and finish…`, `scanning ticks the item off the shopping list` and `scanning suggests one thing with its aisle…`: change `test(` to `test.skip(`, or rewrite them for your screens.

## Part 4. Build and check

```
npm run native:reset
npm run ios:build
npm run android:build
```

Use these build commands, not `npm run ios` or `npm run android`. Those open Expo Go, which doesn't include every native library.

The iPhone simulator has no camera. To scan for real, connect a phone and run `npm run ios:build -- --device`.

- [ ] The Scan tab opens your app, and the shell's header and tabs are still there.
- [ ] The camera asks for permission, then scans.
- [ ] Add an item to the shopping list, scan it, and it is ticked off.
- [ ] Activate an offer in Perks, scan that item and finish. The Perks balance goes up.
- [ ] Android's back button works inside your screens.

## Part 5. Publish it to a private registry

These steps are for GitHub Packages. For Artifactory or Azure Artifacts, change the registry address, and ask whoever runs it how to log in.

**1. Create a token** on GitHub: Settings, Developer settings, Personal access tokens, **Tokens (classic)**. Tick `write:packages`.

**2. Log in.** Use your GitHub username, and the token as the password:

```
npm login --scope=@yourcompany --auth-type=legacy --registry=https://npm.pkg.github.com
```

**3. Publish** from `packages/scan`:

```
npm publish
```

Then check on GitHub that the package is **Private**.

**4. Install it in the shell** in place of the file. Anyone who does this needs to log in as above, with a token that has `read:packages`.

```
npm install @yourcompany/scan@1.0.0
```

## Each time you change the Scan app

1. In `packages/scan`, raise the version with `npm version patch`. Use `minor` for a new feature, or `major` if the props change.
2. Run `npm publish`, or `npm pack` if you're still using a file.
3. In the shell, install the new version.
4. Run the shell again. If you added a native library or permission, repeat steps 2 and 6 of Part 3, then run `npm run native:reset` and build again.

Always raise the version, even for a small test. npm may otherwise keep using the old copy.

Customers get the change when the **shell** is next released, not when the package is published.

## If something goes wrong

| What you see | Likely cause |
|---|---|
| "Invalid hook call" | Two copies of React. Run `npm ls react`, and move `react` to `peerDependencies` in the package |
| An error about nested navigation containers | `NavigationIndependentTree` is missing from `ScanTab.tsx` |
| A native module is null or can't be found | The library isn't in the shell's `package.json`, or the app wasn't rebuilt |
| The app closes when the camera opens | The iPhone camera message is missing (Part 3, step 6). Run `npm run native:reset` after adding it |
| "Unable to resolve module" | A library is missing from the package's `package.json`, or an import uses a shortcut such as `@/` |
| Your change doesn't appear | The version wasn't raised. If it was, run `npm start -- --clear` |
| `npm publish` gives 401 or 403 | The token is missing `write:packages`, or `@yourcompany` doesn't match the GitHub organisation |
| Tests stop at "Cannot use import statement outside a module" | Part 3, step 7 is missing, or still says `@yourcompany` |

## What has been tested

On 15 December 2026, Part 2 and all of Part 3 except step 2 were tried with a small sample package. The Scan tab opened it, the Perks balance went up after a scan and finish, the iPhone, Android and browser code compiled, and the camera permissions reached both native projects.

Not tested: the real Scan app, its camera library, a simulator or phone, and publishing to a registry.
