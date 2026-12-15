# One app shell

A demo of one shopping app that joins up four services. Two tabs are websites shown inside the app, and two are built natively. One sign-in, menu, shopping list, basket and set of recommendations are shared by all four.

Everything is made up: the names, customers, prices and offers. There is no sign-in, no payment and no tracking in the app.

![Sign in, For you, Food, Scan and the basket on a phone](docs/screenshots/phone.png)

![For you on a tablet](docs/screenshots/tablet.png)

![Spring, Carnival, Diwali, Halloween and Christmas themes](docs/screenshots/themes.png)

## Run it

You need [Node](https://nodejs.org) 22.13 or newer. No phone or emulator is needed to run it in a browser.

1. Choose **Code**, then **Download ZIP**, and unzip it. Or clone the repository.
2. Open a terminal in the folder and run:

   ```
   npm install
   npm run web
   ```

3. Open http://localhost:8081/phone.html to see it at phone size, with buttons for tablet sizes. http://localhost:8081 fills the whole window.

**On a real phone:** install Expo Go from the app store, run `npm start`, and scan the code. The phone and computer must be on the same network. Work networks often block this, so use the browser if it doesn't connect.

**On a simulator or emulator:**

| | iPhone or iPad | Android |
|---|---|---|
| You need | A Mac with Xcode 26.4 or newer, opened once to finish its set-up | Android Studio, with a virtual device made in its Device Manager |
| First | Open the Simulator app | Start the virtual device |
| Then run | `npm run ios` | `npm run android` |

The first run installs a viewer app, Expo Go, on the simulator or emulator. If your network blocks that download, build the app itself instead. This takes longer the first time, and also gives you the real app icon and name:

- iPhone: `npm run ios:build`. This also needs [CocoaPods](https://cocoapods.org). It runs `pod install` for you the first time. If you need to run that again yourself, use `npm run pods`.
- Android: `npm run android:build`. If it can't find the Android SDK, set `ANDROID_HOME` to the SDK location shown in Android Studio's settings. On a Mac that is usually `~/Library/Android/sdk`.

These create `ios/` and `android/` folders, which you can open in Xcode and Android Studio. After changing the app name or icon, run `npm run native:reset` to delete them and make them again.

**On a work computer:**

- `npm install` uses whichever package registry your computer is set up for. If a package is blocked, ask your IT team. Don't turn off certificate checks.
- The Expo tools send anonymous usage data to their makers. To stop that, set `EXPO_NO_TELEMETRY=1` before you run them.

## Make it yours

Everything you are likely to change is in the [customise](customise) folder. Save a file and the app updates.

| To change | Edit |
|---|---|
| App name, tab names, currency, web addresses, delivery wording | `customise/app.json` |
| Customers: names, balances, plans, picks, offers and starting baskets | `customise/customers.json` |
| Products and prices | `customise/products.json` |
| Offers | `customise/offers.json` |
| Store name, aisles, stock, and what goes with what | `customise/in-store.json` |
| Picks shown when personalisation is off | `customise/popular.json` |
| Colours, for the Everyday theme and the tabs | `customise/colours.json` |
| The other themes | `customise/themes.json` |
| The What's next ideas | `customise/ideas.json` |
| Icons, for tabs and the menu | `customise/icons.ts` |
| Logo and product photos | `customise/images.ts`, with files in `customise/images/` |
| Fonts | `customise/fonts.ts`, with files in `customise/fonts/` |
| The icon on the phone's home screen | `assets/icon.png` and `assets/icon-foreground.png`, 1024 by 1024 |

Some things to know:

- **Keep the ids.** `food`, `style`, `perks` and `scan` are internal ids that link the files together. Change their `title` instead, which is the name people see. The same goes for product, offer and customer ids, unless you change them everywhere.
- **Restart for the app name.** After changing `appName`, stop the app and run it again.
- **Check your changes** with `npm test`. It says in plain words if, for example, a customer has an offer that doesn't exist, or a colour is too hard to read against its background.
- **Add a customer** by copying a block in `customers.json` and giving it a new `id`. They appear on the sign-in screen, and in the menu under Demo controls.
- **Choose the starting theme** with `theme` in `app.json`, using an id from `themes.json`, or `everyday`.
- **Add a theme** by copying a line in `themes.json` and giving it a new `id`. Its `icon` is a name from `icons.ts`. Use a dark `brand` colour and a bright `highlight`. `npm test` says if they are hard to read.
- **Banner pictures** for a customer's `picture` are `sun`, `school`, `baby` and `popular`. The drawings are in `src/ui/art.ts`.
- **A few words are in the code.** The sample rows on placeholder pages are in `src/shell/menuEntries.ts`, and in the `index.tsx` of each folder in `src/miniapps/`.

### Use real websites

Put an `https://` address in `webAddress` for `food` or `style` in `customise/app.json`. Links to other sites open in the phone's browser. To keep another site inside the app, add its host to `allowedWebHosts`, such as `"help.example.com"`.

Many websites don't allow themselves to be shown inside another web page, so a real address may stay blank in the browser version. Use a phone or emulator for those.

### Keep private things private

If you add real brand names, logos, fonts, internal web addresses or customer data, keep that copy off public sites, including a public fork of this repository.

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

**To add a fifth app:** add a folder in `src/miniapps/` that exports a manifest like the others, add it to the list in `registry.ts`, and add its name and colours in `customise/`. The shell builds its tab and menu items from that.

`npm run check` runs the type check, lint and tests.

Decisions, known gaps and next steps are in [docs/project-notes.md](docs/project-notes.md).

## What has been checked

- The whole demo above, in Chrome, at phone and tablet sizes.
- The iPhone and Android code compiles and the native projects generate, but the app hasn't been run on a device, simulator or emulator yet.
- Still to do by hand: VoiceOver and TalkBack, text at 200%, and Android's back button in the Food and Style tabs.
