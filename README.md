# One app shell

A demo of one shopping app that joins up four services. Two tabs are websites shown inside the app, and two are built natively. One sign-in, menu, shopping list, basket and set of recommendations are shared by all four.

Everything is made up: the names, customers, prices and offers. There is no sign-in, no payment and no tracking in the app.

![Sign in, For you, Food, Scan and the basket on a phone](docs/screenshots/phone.png)

![For you on a tablet](docs/screenshots/tablet.png)

![Spring, Carnival, Diwali, Halloween and Christmas themes](docs/screenshots/themes.png)

## Run it

You need [Node](https://nodejs.org) 22.13 or newer. No phone or emulator is needed to run it in a browser.

### The quick way, on a Mac

Open a terminal in the folder and run:

```
./setup.sh
```

It gets everything ready, but doesn't start or install the app:

1. Checks Node, Xcode, CocoaPods, the Android SDK and Java, and says how to fix anything missing. It installs CocoaPods if you have Homebrew.
2. Installs the packages.
3. Makes your `.env.local` settings file, or checks the one you have, and looks for mistakes in `customise/`.
4. Draws the app icon, and makes the iPhone and Android projects, with their pods.

It ends with the steps to build and run the app, and what each one does. These are the main commands:

| To run it | Command |
|---|---|
| In the browser | `npm run web` |
| On an iPhone simulator | `npm run ios:release` |
| On a real iPhone | `npm run ios:release -- --device`, after the steps [below](#on-a-real-phone) |
| On an Android emulator | `npm run android:release` |
| On a real Android phone | `npm run android:release -- --device`, after the steps [below](#on-a-real-phone) |

The `release` commands install the app with its own name and icon, and it then runs without the computer. Use `npm run ios:build` or `npm run android:build` for a version that updates as you edit files.

You can run the script again at any time. It keeps your settings. If one phone isn't ready, you can still use the others.

**If a build fails, or something is out of step,** start fresh:

```
./setup.sh --clean
```

This first removes the packages, `ios/` with its pods, `android/`, and the files Xcode built for this project. Then it installs and makes them all again, so it takes longer and needs the network. Your code, `customise/` and `.env.local` stay. Changes you made in Xcode or Android Studio, such as the signing team, are lost. If the tools for one phone aren't ready, its folder is kept.

**Xcode version:** [Expo asks for](https://docs.expo.dev/versions/v58.0.0/) 26.4 or newer. With 26.0 to 26.3 the script warns you and carries on, but the iPhone build may fail. If you have several Xcodes in Applications, it uses the newest when the chosen one is too old.

`npm run setup` does the same, and also works if your Mac says "permission denied". To start fresh that way, use `npm run setup -- --clean`.

### On a real phone

Run `./setup.sh` first. If it lists a step for Xcode or Java that is needed once, do that too. Then, for an iPhone:

1. Connect it to the Mac with a cable.
2. Run `open ios/*.xcworkspace` to open the project in Xcode. Choose the app under **Targets**, then your team in **Signing & Capabilities**. Apple needs this before an app can go on a real iPhone.
3. On the iPhone, turn on **Developer Mode** in **Settings**, **Privacy & Security**.
4. Run `npm run ios:release -- --device` and choose your iPhone from the list. This builds the app and installs it.

For an Android phone:

1. Turn on **USB debugging** in the phone's Developer options, then connect it with a cable.
2. Run `npm run android:release -- --device` and choose your phone from the list. This builds the app and installs it.

### Step by step

1. Choose **Code**, then **Download ZIP**, and unzip it. Or clone the repository.
2. Open a terminal in the folder and run:

   ```
   npm install
   npm run web
   ```

3. Open http://localhost:8081/phone.html to see it at phone size, with buttons for tablet sizes. http://localhost:8081 fills the whole window.

**On a real phone, without building:** install Expo Go from the app store, run `npm start`, and scan the code. The phone and computer must be on the same network. Some networks block this, so use the browser if it doesn't connect.

**On a simulator or emulator:**

| | iPhone or iPad | Android |
|---|---|---|
| You need | A Mac with Xcode 26.4 or newer, opened once to finish its set-up | Android Studio, with a virtual device made in its Device Manager |
| First | Open the Simulator app | Start the virtual device |
| Then run | `npm run ios` | `npm run android` |

These open the app inside a viewer app, Expo Go, so the home screen shows Expo Go's icon and name.

**To install it with its own icon and name,** build the app itself. This takes longer the first time. It also helps if your network blocks the Expo Go download:

- iPhone: `npm run ios:build`. This also needs [CocoaPods](https://cocoapods.org). It runs `pod install` for you the first time. If you need to run that again yourself, use `npm run pods`.
- Android: `npm run android:build`. If it can't find the Android SDK, set `ANDROID_HOME` to the SDK location shown in Android Studio's settings. On a Mac that is usually `~/Library/Android/sdk`.

These create `ios/` and `android/` folders, which you can open in Xcode and Android Studio. Each build draws the icon from your app name and colours, and puts the new name and icon in these folders. If a build goes wrong, run `npm run native:reset` to delete the folders and make them again. That also removes changes you made in Xcode or Android Studio, such as the signing team.

Changing the app name also changes the app's id, so the phone treats it as a new app. Delete the old one yourself.

**On a network with restrictions:**

- `npm install` uses whichever package registry npm is set up for. If the public one is blocked, set npm to one your network allows. Don't turn off certificate checks.
- The Expo tools send anonymous usage data to their makers. To stop that, set `EXPO_NO_TELEMETRY=1` before you run them.

## Update it

**After changing anything in `customise/` or `.env.local`:**

| How you run it | What to do |
|---|---|
| In the browser, or installed with `npm run ios:build` or `npm run android:build` | Most changes show when you save. After changing `appName` or `.env.local`, stop it with Ctrl+C and run the same command again |
| Installed on a simulator, emulator or phone | Run the same command again, such as `npm run ios:release`. It rebuilds the app and replaces the old one |

If you changed the app name, the new app is installed beside the old one. Delete the old one yourself.

**To move to a newer version of this project:**

1. Commit your own changes first, so you can go back.
2. Replace the project's files with the new ones, but keep your `customise/` folder and `.env.local`.
3. Look at what changed in the new `customise/` folder, and copy over any new settings, such as `productPictureAddress` in `app.json`. `.env.local` gets its new settings when you run `setup.sh`.
4. Run `./setup.sh`, then `npm run check`, which says if something in `customise/` is missing.

**To update the packages:** run `npx expo install --check`. It offers the versions that work together. Then run `npm run check`.

## Make it yours

Everything you are likely to change is in the [customise](customise) folder. Save a file and the app updates.

| To change | Edit |
|---|---|
| App name, tab names, currency, web addresses, delivery wording | `customise/app.json` |
| Customers: names, balances, plans, picks, offers and starting baskets | `customise/customers.json` |
| Products, prices and barcodes | `customise/products.json` |
| Where product pictures come from | `productPictureAddress` in `customise/app.json` |
| Offers | `customise/offers.json` |
| Store name, aisles, stock, and what goes with what | `customise/in-store.json` |
| Picks shown when personalisation is off | `customise/popular.json` |
| Colours, for the Everyday theme and the tabs | `customise/colours.json` |
| The other themes | `customise/themes.json` |
| The What's next ideas | `customise/ideas.json` |
| Icons, for tabs and the menu | `customise/icons.ts` |
| Logo and product photos | `customise/images.ts`, with files in `customise/images/` |
| Fonts | `customise/fonts.ts`, with files in `customise/fonts/` |
| The icon on the phone's home screen | Nothing: it is drawn from `appName` and `colours.json`. To use your own picture, save it as `customise/images/app-icon.png`, 1024 by 1024 |

Some things to know:

- **Keep the ids.** `food`, `style`, `perks` and `scan` are internal ids that link the files together. Change their `title` instead, which is the name people see. The same goes for product, offer and customer ids, unless you change them everywhere.
- **Restart for the app name.** After changing `appName`, stop the app and run it again. If you installed it with its own icon, run the build command again.
- **Short names look best on the icon.** Up to about 10 letters is easy to read. Longer names of two or more words go on two lines. Names in other alphabets, such as Arabic or Chinese, show the four tiles alone.
- **Check your changes** with `npm test`. It says in plain words if, for example, a customer has an offer that doesn't exist, or a colour is too hard to read against its background.
- **Add a customer** by copying a block in `customers.json` and giving it a new `id`. They appear on the sign-in screen, and in the menu under Demo controls.
- **Choose the starting theme** with `theme` in `app.json`, using an id from `themes.json`, or `everyday`.
- **Add a theme** by copying a line in `themes.json` and giving it a new `id`. Its `icon` is a name from `icons.ts`. Use a dark `brand` colour and a bright `highlight`. `npm test` says if they are hard to read.
- **Banner pictures** for a customer's `picture` are `sun`, `school`, `baby` and `popular`. The drawings are in `src/ui/art.ts`.
- **A few words are in the code.** The sample rows on placeholder pages are in `src/shell/menuEntries.ts`, and in the `index.tsx` of each folder in `src/miniapps/`.

### Fetch product pictures by barcode

1. Put the address in `productPictureAddress` in `customise/app.json`, with `{barcode}` where the barcode goes:

   ```
   "productPictureAddress": "https://pictures.example.com/products/{barcode}.png"
   ```

   To keep the address out of the repository, set `EXPO_PUBLIC_PRODUCT_PICTURE_URL` in `.env.local` instead. It is used first if both are set. The address still ends up inside the installed app.

2. Put each product's barcode in `customise/products.json`. Keep the quotes, so that zeros at the start aren't lost:

   ```
   "milk": { "app": "food", "name": "Semi-skimmed milk", "detail": "2 litres", "barcode": "0123456789012", "price": 1.45 }
   ```

3. Run the app again.

The pictures are used everywhere a product appears. The drawing shows while a picture loads, and stays if there is no barcode or the picture can't load. A picture listed in `customise/images.ts` is used before either.

If the pictures don't appear:

- Open the address in a browser, with a real barcode in it. It must show only the picture, with no sign-in page.
- It must start with `https://`. Phones block `http://`.
- The phone, simulator or emulator must be able to reach it. If it needs a VPN, connect that first. A real phone needs its own connection.
- If the address uses a private certificate, the simulator, emulator or phone must trust it too.

### Use real websites

Put an `https://` address in `webAddress` for `food` or `style` in `customise/app.json`. Links to other sites open in the phone's browser. To keep another site inside the app, add its host to `allowedWebHosts`, such as `"help.example.com"`.

Many websites don't allow themselves to be shown inside another web page, so a real address may stay blank in the browser version. Use a phone or emulator for those.

### Keep private things private

If you add real brand names, logos, fonts, barcodes, internal web addresses or customer data, keep that copy in a private repository.

## The demo, in about five minutes

1. Start the app. Four tiles become one. Tap **Continue as Maya**: one sign-in for all four apps. For you greets Maya with "A week in the sun".
2. Open **Why am I seeing this?**
3. Add the sun cream to the list. The count at the top goes up.
4. Open the menu. Items come from all four apps. Open the member card.
5. Open Food, then Style. Both are websites inside the app, and both already know Maya is signed in. Add something from the Food page, and the same list grows.
6. Open Perks and activate the sun cream offer.
7. Open Scan and scan the sun cream. It is ticked off the list and the offer applies. A beach towel is suggested, with its aisle. Kids’ swim shorts would go too, but this store has none, so they are not suggested.
8. Open the basket, at the top right. Food and Style are together, each with its own checkout. The scanned items are kept apart. Check out with Food.
9. Go back and finish the scan. Perks shows £2.00 more.
10. In the menu, under Demo controls, switch to Owen, then Leila. Everything on For you changes.
11. Turn on **Make recommendations fail**. Popular picks show, with no error.
12. In the menu, open **Theme** and pick one that suits the time of year, such as Christmas or Bonfire Night. The whole app changes.
13. Finish on **What's next**, and try One search and Store mode.

**Start again** in Demo controls resets everything except the theme, and goes back to the sign-in screen, for the next showing.

## How it is built

React Native with Expo and TypeScript.

| Folder | Holds |
|---|---|
| `customise/` | Names, people, products, colours, icons and fonts |
| `src/shell/` | Navigation, header, tabs, menu, and the screens the menu opens |
| `src/miniapps/` | One folder for each of the four apps, and `registry.ts`, which lists them |
| `src/foryou/`, `src/next/` | The opening screen, and What's next |
| `src/services/` | Mocked services. To connect a real one, change its file here |
| `src/state/` | The rules for the list, basket, offers, scanning and balance |
| `src/theme/` | Sizes, spacing, colours by role, and animation timings |
| `scripts/` | Draws the home screen icon. Run it alone with `npm run icon` |

**To add a fifth app:** add a folder in `src/miniapps/` that exports a manifest like the others, add it to the list in `registry.ts`, and add its name and colours in `customise/`. The shell builds its tab and menu items from that.

`npm run check` runs the type check, lint and tests.

Decisions, known gaps and next steps are in [docs/project-notes.md](docs/project-notes.md).

## What has been checked

- The whole demo above, in Chrome, at phone and tablet sizes.
- The iPhone and Android code compiles and the native projects generate, and the app opens in the iPhone simulator. The whole demo hasn't been gone through there, and it hasn't been run on an Android emulator or a real phone yet.
- Still to do by hand: VoiceOver and TalkBack, text at 200%, and Android's back button in the Food and Style tabs.
