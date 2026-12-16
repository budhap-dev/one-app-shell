# Project notes

Background for anyone picking this up. The [README](../README.md) covers running it, changing it and giving the demo.

## Where things stand (15 December 2026)

The whole demo works in a browser at phone and tablet sizes. It opens in the iPhone simulator, but the whole demo hasn't been gone through there. It has not yet been run on an Android emulator or a real phone.

**Next steps**

1. Run it in Xcode's simulator and an Android emulator, and go through the demo in the README.
2. Look hardest at Food and Style there. They use `WebFrame.tsx` on phones and `WebFrame.web.tsx` in browsers, so the phone version is untested. Check the page loads, **Add to list** works, "Hello Maya" appears, and Android's back button behaves.
3. Check VoiceOver, TalkBack and text at 200%.
4. Put in the real names, users, colours, logo and fonts, in a private copy.

## Decisions, and why

| Decision | Why |
|---|---|
| Everything people change is in `customise/` | It can be edited without knowing the code. Only `src/config.ts`, the theme and the icon, image and font parts read it |
| Most of `customise/` is JSON | `app.config.js` needs the app name and colour too, and can read JSON directly |
| `food`, `style`, `perks` and `scan` are fixed ids, with separate titles | Names can change without touching code |
| Tests read their names and prices from `customise/` | They still pass after the names and users change |
| It runs in a browser as well as on phones | It can be shown on a computer with nothing else installed. `public/phone.html` adds the phone frame |
| For you is the first tab, and belongs to the shell | It was reached only from the logo and the menu, and was too easy to miss. It isn't in the mini app registry |
| Web pages can only send two messages, and the sender is checked | A page in a tab shouldn't be able to control the app. The rules are in `src/miniapps/web/messages.ts` |
| `ios/` and `android/` are not in the repository | Expo makes them from `app.config.js` |
| The home screen icon is drawn by `scripts/make-icon.js`, with the app name on it | Changing `appName` is enough. It overwrites `assets/icon.png` and `assets/icon-foreground.png`, so don't edit those by hand |
| The build commands run `expo prebuild --no-clean` first | Expo doesn't update native folders that already exist, so a new name or icon was ignored. Without `--no-clean` it deletes them, and the signing team set in Xcode with them |
| One session, created in `src/services/session.ts` and kept in the store | Every tab uses the same one. Signing out clears it everywhere |
| One basket screen, but a separate checkout for each shop | Each shop keeps its own prices, stock, payment and refunds |
| The scanned trolley is never mixed with the basket | Those items are already in the customer's hands, so they could be paid for twice |
| Store suggestions only show what that store has, one at a time, with its aisle | A suggestion is no use in store if the customer can't find it |
| The tab bar floats, and the open tab rises out of it in a bubble | It follows a design mockup. With reduced motion on, the bubble changes tab without moving |
| `Loader` for whole-screen waits, `Skeleton` inside a page | The skeleton keeps the layout from jumping. The loader suits waits with no layout yet |
| A theme changes the brand colours, not the four tab colours | Customers still know which shop they are in. Components get the brand colours from `useTheme()`. Colours that never change stay in `tokens.ts` |
| The theme stays after signing out, but not after closing the app | It belongs to the phone, not the customer. Remembering it needs a storage package, such as `@react-native-async-storage/async-storage` |
| Product pictures can come from an address with the barcode in it | Set in `customise/app.json` or `.env.local`. The drawing shows first and stays if the picture can't load, so the demo still works with no network. The rule is `pictureAddress` in `src/config.ts` |
| Light theme only | Colours are named by role in `src/theme/tokens.ts`, so a dark theme can be added later |
| `setup.sh` only prepares. `npm run ios:release` and `npm run android:release` install the app | Each can be run again on its own. Release builds run without the computer and have no developer menu. They use `--no-bundler`, or Expo starts its server and the command never finishes |

## Making the single sign-in real

The demo has no passwords and its session is made up. A real version needs:

1. **One identity provider for all four services**, using OpenID Connect. Each service must accept its sign-ins instead of keeping its own.
2. **One customer record.** Someone with separate Food and Style accounts needs them linked, with their agreement. A matching email address is not enough proof unless both are verified.
3. **In the shell:** replace `signIn` with the provider's own sign-in page, opened in the system browser, using the authorization code flow with PKCE. Keep tokens in the phone's secure storage, never in plain storage.
4. **In the web tabs:** don't send the customer's tokens to the page. The shell asks for a code that works once and expires quickly, and the website exchanges it for its own session. The `session` message in `WebMiniApp.tsx` is where that code would go.
5. **In native mini apps from other teams:** pass a function that returns a current access token, so they never store one or refresh it themselves.
6. **Sign out** that ends the session with the provider and in both websites, not only in the app.

Start by asking who runs sign-in for each of the four services today, and whether any two already share it.

## Good to know when changing code

- Run `npm run check` before each commit. It covers types, lint and tests.
- Add packages with `npx expo install`, so the versions match.
- Keep `ios` and `android` in `package.json` as `expo start -i` and `expo start -a`. Written as `--ios` and `--android`, Expo changes them to full native builds when it makes the native folders.
- Screens call `src/services/`, never the data files directly, for anything a real service would supply.
- Under Jest, animations don't run, so the open menu still counts as hidden. The tests use `includeHiddenElements` for it.
- The loading layer over a web page must let taps through (`pointerEvents: 'none'`), or it swallows the first tap while it fades.
- Keep real brand names, internal addresses and customer data out of any public repository.
