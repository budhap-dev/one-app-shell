# Project notes

Background for anyone picking this up. The [README](../README.md) covers running it, changing it and giving the demo.

## Where things stand (15 December 2026)

The whole demo works in a browser at phone and tablet sizes. It has not yet been run on a simulator, an emulator or a real phone.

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
| It runs in a browser as well as on phones | It can be shown on a laptop with nothing else installed. `public/phone.html` adds the phone frame |
| For you is a hidden fifth route, not a tab | The tab bar stays on screen with nothing selected |
| Web pages can only send two messages, and the sender is checked | A page in a tab shouldn't be able to control the app. The rules are in `src/miniapps/web/messages.ts` |
| `ios/` and `android/` are not in the repository | Expo makes them from `app.config.js` |
| Light theme only | Colours are named by role in `src/theme/tokens.ts`, so a dark theme can be added later |

## Good to know when changing code

- Run `npm run check` before each commit. It covers types, lint and tests.
- Add packages with `npx expo install`, so the versions match.
- Keep `ios` and `android` in `package.json` as `expo start -i` and `expo start -a`. Written as `--ios` and `--android`, Expo changes them to full native builds when it makes the native folders.
- Screens call `src/services/`, never the data files directly, for anything a real service would supply.
- Under Jest, animations don't run, so the open menu still counts as hidden. The tests use `includeHiddenElements` for it.
- The loading layer over a web page must let taps through (`pointerEvents: 'none'`), or it swallows the first tap while it fades.
- Keep real brand names, internal addresses and customer data out of this public repository.
