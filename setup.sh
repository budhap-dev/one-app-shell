#!/bin/bash
# Gets this project ready to run, then says how to run it. It doesn't start or install the app.
# It is safe to run again: it keeps your settings, and updates the app name and icon.
set -uo pipefail
cd "$(dirname "$0")" || exit 1

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  bold=$'\033[1m' dim=$'\033[2m' red=$'\033[31m' green=$'\033[32m' yellow=$'\033[33m' blue=$'\033[34m' cyan=$'\033[36m' plain=$'\033[0m'
else
  bold='' dim='' red='' green='' yellow='' blue='' cyan='' plain=''
fi
# Only a terminal can redraw a line, so a log file gets no moving loader.
live=''
[ ! -t 1 ] || live=yes

case "${1:-}" in
  '') ;;
  -h | --help)
    echo 'Usage: ./setup.sh'
    echo 'Checks your tools and settings, installs the packages and pods, then says how to run the app.'
    exit 0
    ;;
  *)
    echo "./setup.sh takes no options. It gets the project ready, then says how to run it." >&2
    exit 1
    ;;
esac

log=.expo/setup.log
mkdir -p .expo
: >"$log"

part=0
section() { part=$((part + 1)); printf '\n%s %d %s %s%s%s\n' "$bold$blue" "$part" "$plain" "$bold" "$1" "$plain"; }
line() { still; printf '   %s %-18s %s\n' "$1" "$2" "${3:-}"; }
good() { line "${green}✓$plain" "$1" "$dim${2:-}$plain"; }
warn() { line "$yellow!$plain" "$1" "${2:-}"; }
bad() { line "${red}✗$plain" "$1" "${2:-}"; }
hint() { printf '     %s\n' "$1"; }
command_line() { printf '       %s%s%s\n' "$bold$cyan" "$1" "$plain"; }
heading() { printf '\n   %s%s%s\n' "$bold" "$1" "$plain"; }
has() { command -v "$1" >/dev/null 2>&1; }

child='' spinner='' step=0 steps=0
trap 'for job in $child $spinner; do kill "$job" 2>/dev/null; done; [ -z "$live" ] || printf "\r\033[K\033[?25h"; echo "Stopped. Run ./setup.sh again to carry on."; exit 130' INT TERM

# draw "Label" start tick  Draws the loader once: a spinner, a box for each step, and a timer.
draw() {
  local frames=(⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏) boxes='' box note='checking, '
  if [ "$steps" -gt 0 ]; then
    for ((box = 1; box <= steps; box++)); do
      # The box for the current step blinks.
      if [ "$box" -lt "$step" ] || { [ "$box" = "$step" ] && [ $(($3 / 5 % 2)) = 0 ]; }; then boxes+=■; else boxes+=□; fi
    done
    boxes="$cyan$boxes$plain " note="step $step of $steps, "
  elif [ -n "$child" ]; then
    note=''
  fi
  printf '\r\033[K   %s %-18s %s' "$cyan${frames[$3 % 10]}$plain" "$1" "$boxes$dim$note$((SECONDS - $2))s$plain"
}

# busy "Label"  Shows the loader while this script checks something itself. The next line() ends it.
busy() {
  still
  [ -n "$live" ] || return 0
  printf '\033[?25l'
  # It also ends if this script is gone.
  (start=$SECONDS tick=0; while kill -0 $$ 2>/dev/null; do draw "$1" "$start" "$((tick++))"; sleep 0.1; done) &
  spinner=$!
}
still() {
  [ -n "$spinner" ] || return 0
  kill "$spinner" 2>/dev/null
  wait "$spinner" 2>/dev/null
  spinner=''
  printf '\r\033[K\033[?25h'
}

# run "Label" command...  Shows the loader while the command works, and keeps its output in the log.
run() {
  local label=$1 start=$SECONDS tick=0 result=0
  shift
  still
  [ "$steps" = 0 ] || step=$((step + 1))
  printf '\n--- %s\n' "$*" >>"$log"
  "$@" >>"$log" 2>&1 </dev/null &
  child=$!
  if [ -n "$live" ]; then
    printf '\033[?25l'
    while kill -0 "$child" 2>/dev/null; do
      draw "$label" "$start" "$((tick++))"
      sleep 0.1
    done
    printf '\r\033[K\033[?25h'
  fi
  wait "$child" || result=$?
  child=''
  if [ "$result" = 0 ]; then good "$label" "done in $((SECONDS - start))s"; else bad "$label" "${problem:-did not finish}"; fi
  return "$result"
}

# The lines that say what went wrong, from the last command in the log.
show_errors() {
  local last
  last=$(awk '/^--- / { text = "" } { text = text $0 "\n" } END { printf "%s", text }' "$log")
  { printf '%s\n' "$last" | grep -iE 'error|\[!\]|ERR!' || printf '%s\n' "$last"; } | tail -n 12 | while IFS= read -r text; do hint "$dim$text$plain"; done
  hint "Everything it said is in $log"
}

app=$(sed -n 's/.*"appName": *"\(.*\)".*/\1/p' customise/app.json | head -n 1)
printf '\n%s  %s set-up%s\n' "$bold" "${app:-App}" "$plain"
printf '  %sGets the project ready, then says how to run it.%s\n' "$dim" "$plain"

failed='' ios='' ios_fix=() old_xcode='' simulator='' android='' android_fix=() emulator=''

section 'Tools'

if ! has node; then
  bad Node 'not installed'
  hint 'Install version 24 from https://nodejs.org, open a new terminal and run this again.'
  exit 1
fi
# The same versions as "engines" in package.json.
if ! node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit((a === 22 && b >= 13) || (a === 24 && b >= 3) || a >= 26 ? 0 : 1)'; then
  bad Node "$(node -v) won't work here"
  hint 'Install version 24 from https://nodejs.org, open a new terminal and run this again.'
  exit 1
fi
good Node "$(node -v)"

xcode_version() { xcodebuild -version 2>/dev/null | awk 'NR == 1 { print $2 }'; }
minor() { case $1 in *.*) echo "$1" | cut -d. -f2 ;; *) echo 0 ;; esac; }
# at_least 26.3 26 4  says whether the first version is 26.4 or newer.
at_least() { echo "${1:-0}" | awk -F. -v a="$2" -v b="$3" '{ exit !($1 > a || ($1 == a && $2 + 0 >= b)) }'; }

check_ios() {
  [ "$(uname)" = Darwin ] || { warn Xcode 'iPhone builds need a Mac'; return; }
  local version found folder newest='' newest_version=''
  busy Xcode
  version=$(xcode_version)
  if ! at_least "$version" 26 4; then
    # A Mac can have a newer Xcode than the one it is set to use, or be set to use the smaller command line tools.
    for folder in "${XCODE_FOLDER:-/Applications}"/Xcode*.app/Contents/Developer; do
      [ -d "$folder" ] || continue
      found=$(DEVELOPER_DIR=$folder xcode_version)
      if [ -n "$found" ] && ! at_least "${newest_version:-$version}" "${found%%.*}" "$(minor "$found")"; then
        newest=$folder newest_version=$found
      fi
    done
    if [ -n "$newest" ]; then
      export DEVELOPER_DIR=$newest
      version=$newest_version
      ios_fix+=("sudo xcode-select -s '$newest'")
    fi
  fi
  if [ -z "$version" ]; then
    warn Xcode 'not ready. Install it from the App Store and open it once'
    hint "If it is already installed, run: ${cyan}sudo xcodebuild -license accept$plain"
    return
  fi
  if ! at_least "$version" 26 0; then
    warn Xcode "$version is too old. Install 26.4 or newer"
    return
  fi
  if ! xcodebuild -checkFirstLaunchStatus >/dev/null 2>&1; then
    warn Xcode "$version hasn't finished its set-up"
    hint "Open Xcode once, or run: ${cyan}sudo xcodebuild -runFirstLaunch$plain"
    return
  fi
  if at_least "$version" 26 4; then
    good Xcode "$version"
  else
    warn Xcode "$version. Expo asks for 26.4 or newer, so the iPhone build may fail"
    hint 'Carrying on. If the build fails, update Xcode first.'
    old_xcode=$version
  fi
  busy 'iPhone simulator'
  if xcrun simctl list devices available 2>/dev/null | grep iPhone >/dev/null; then
    simulator=yes
    good 'iPhone simulator' 'found'
  else
    warn 'iPhone simulator' 'none yet. See "What to do next"'
  fi

  # CocoaPods fails without this.
  case "${LC_ALL:-${LANG:-}}" in *UTF-8 | *utf-8 | *UTF8 | *utf8) ;; *) export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 ;; esac
  if ! has pod && has brew; then run 'Adding CocoaPods' brew install cocoapods || show_errors; fi
  if has pod; then
    busy CocoaPods
    good CocoaPods "$(pod --version 2>/dev/null | tail -n 1)"
    ios=yes
  else
    warn CocoaPods 'not installed. See https://cocoapods.org'
  fi
}

java_works() {
  "${JAVA_HOME:+$JAVA_HOME/bin/}java" -version 2>&1 | awk -F'"' '/version "/ { split($2, v, "."); ok = v[1] >= 17 } END { exit !ok }'
}

check_android() {
  sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}
  if [ ! -d "$sdk/platform-tools" ]; then
    warn 'Android SDK' 'not found. Install Android Studio and open it once'
    hint "If it is already installed, find the SDK location in its settings and run:"
    hint "${cyan}export ANDROID_HOME='that folder'$plain"
    return
  fi
  good 'Android SDK' "$sdk"

  busy Java
  if ! java_works; then
    # Android Studio comes with the Java that the build needs.
    local studio
    for studio in '/Applications/Android Studio.app' "$HOME/Applications/Android Studio.app"; do
      if [ -d "$studio/Contents/jbr/Contents/Home" ]; then
        export JAVA_HOME="$studio/Contents/jbr/Contents/Home"
        android_fix+=("echo 'export JAVA_HOME=\"$JAVA_HOME\"' >> ~/.zshrc && source ~/.zshrc")
        break
      fi
    done
  fi
  if ! java_works; then
    warn Java 'version 17 or newer is needed. Android Studio includes it'
    return
  fi
  good Java "$("${JAVA_HOME:+$JAVA_HOME/bin/}java" -version 2>&1 | awk -F'"' '/version "/ { print $2; exit }')"
  android=yes
  busy 'Android emulator'
  if [ -n "$("$sdk/emulator/emulator" -list-avds 2>/dev/null | grep -v '|')" ]; then
    emulator=yes
    good 'Android emulator' 'found'
  else
    warn 'Android emulator' 'none yet. See "What to do next"'
  fi
}

check_ios
check_android

# Every "run" from here on: packages, customise/ and the icon, then two for iPhone and one for Android.
steps=3
[ -z "$ios" ] || steps=$((steps + 2))
[ -z "$android" ] || steps=$((steps + 1))

section 'Packages'
if ! run 'npm install' npm install --no-audit --no-fund; then
  show_errors
  hint "If your network blocks the public registry, set npm to one it allows, then run this again."
  hint "Don't turn off certificate checks."
  exit 1
fi

section 'Settings'
if [ -f .env.local ]; then
  good .env.local 'kept as it is'
else
  cp .env.example .env.local
  good .env.local 'made from .env.example'
fi
while IFS= read -r setting; do
  case $setting in [A-Z]*=*) ;; *) continue ;; esac
  name=${setting%%=*}
  if ! grep -q "^$name=" .env.local; then
    # A newer version of the project can have settings that this file doesn't.
    [ -z "$(tail -c 1 .env.local)" ] || echo >>.env.local
    echo "$setting" >>.env.local
  fi
  value=$(grep "^$name=" .env.local | tail -n 1 | cut -d= -f2- | tr -d "\"'")
  case $name:$value in
    *:) printf '     %s%s is blank, which is fine%s\n' "$dim" "$name" "$plain" ;;
    EXPO_PUBLIC_PRODUCT_PICTURE_URL:https://*\{barcode\}*) good "$name" 'is set' ;;
    EXPO_PUBLIC_PRODUCT_PICTURE_URL:*) warn "$name" 'must start with https:// and have {barcode} in it' ;;
    *:https://*) good "$name" 'is set' ;;
    *) warn "$name" 'must start with https://' ;;
  esac
done <.env.example
# A wrong offer or a pale colour doesn't stop the app from running.
if ! problem='has mistakes' run 'Check customise/' npx jest __tests__/customise.test.ts --silent; then
  found=$(sed -n 's/^ *+ *"\(.*\)",*$/\1/p' "$log" | sed 's/\\"/"/g' | sort -u)
  if [ -n "$found" ]; then printf '%s\n' "$found" | while IFS= read -r text; do hint "$text"; done; else show_errors; fi
  hint 'You can still run the app. Fix these when you can.'
fi

section 'Phone projects'
run 'Name and icon' npm run icon || { show_errors; failed=yes; }
if [ -n "$ios" ]; then
  # The second try fetches the newest list of pods, which fixes most failures.
  if run 'iPhone project' npx expo prebuild --platform ios --no-clean --no-install &&
    { run Pods npm run pods || { step=$((step - 1)); run 'Pods, again' npm run pods -- --repo-update; }; }; then :; else
    show_errors
    ios='' failed=yes
  fi
else
  line "$dim-$plain" 'iPhone project' "${dim}skipped until the tools above are ready$plain"
fi
if [ -n "$android" ]; then
  if run 'Android project' npx expo prebuild --platform android --no-clean --no-install; then
    # Tells the build where the SDK is. Android Studio writes the same file.
    grep -q '^sdk.dir=' android/local.properties 2>/dev/null || echo "sdk.dir=$sdk" >>android/local.properties
  else
    show_errors
    android='' failed=yes
  fi
else
  line "$dim-$plain" 'Android project' "${dim}skipped until the tools above are ready$plain"
fi

printf '\n%s%s  What to do next%s\n' "$bold" "$green" "$plain"

heading 'Browser'
command_line 'npm run web'
hint 'Then open http://localhost:8081/phone.html'

heading 'iPhone'
if [ -n "$ios" ]; then
  if [ ${#ios_fix[@]} -gt 0 ]; then hint 'Do this once first:'; command_line "${ios_fix[0]}"; fi
  if [ -n "$old_xcode" ]; then hint "${yellow}Xcode $old_xcode may be too old for this.$plain If it fails, update to 26.4 or newer."; fi
  if [ -z "$simulator" ]; then hint 'To add a simulator, which is a large download:'; command_line 'xcodebuild -downloadPlatform iOS'; fi
  hint 'On a simulator:'
  command_line 'npm run ios:release'
  hint 'On a real iPhone, connect it with a cable, then:'
  hint '1. Open the project in Xcode:'
  command_line 'open ios/*.xcworkspace'
  hint '   Choose the app under Targets, then your team in Signing & Capabilities.'
  hint '2. On the iPhone, turn on Developer Mode in Settings, Privacy & Security.'
  hint '3. Install it, and choose your iPhone from the list:'
  command_line 'npm run ios:release -- --device'
else
  hint "${yellow}Not ready.$plain Fix what is marked above, then run ./setup.sh again."
fi

heading 'Android'
if [ -n "$android" ]; then
  if [ ${#android_fix[@]} -gt 0 ]; then hint 'Do this once first:'; command_line "${android_fix[0]}"; fi
  if [ -z "$emulator" ]; then hint 'To add an emulator, open Device Manager in Android Studio and create a virtual device.'; fi
  hint 'On an emulator:'
  command_line 'npm run android:release'
  hint 'On a real phone, turn on USB debugging in its Developer options.'
  hint 'Connect it, then choose it from the list:'
  command_line 'npm run android:release -- --device'
else
  hint "${yellow}Not ready.$plain Fix what is marked above, then run ./setup.sh again."
fi

if [ -n "$ios$android" ]; then
  heading 'While you are changing things'
  hint 'This installs a version that updates as you edit. It needs this computer running.'
  [ -z "$ios" ] || command_line 'npm run ios:build'
  [ -z "$android" ] || command_line 'npm run android:build'
fi
printf '\n   %sThe README says how to change the name, colours, products and pictures.%s\n' "$dim" "$plain"
echo

[ -z "$failed" ]
