#!/bin/bash
# Sets up this project and installs the app. Run ./setup.sh, or ./setup.sh --help for the options.
# It is safe to run again: it keeps your settings, and updates the app name and icon.
set -euo pipefail
cd "$(dirname "$0")"

usage() {
  cat <<'HELP'
Usage: ./setup.sh [web | ios | android | both] [options]

  web       Run it in the browser. Needs only Node.
  ios       Build and install it on an iPhone simulator. Needs a Mac with Xcode.
  android   Build and install it on an Android emulator. Needs Android Studio.
  both      ios, then android.

  --device  Choose a connected phone, or a particular simulator or emulator.
  --dev     Install the development version, which updates as you edit files.
            It needs this computer running. Not for "both".

With nothing after it, ./setup.sh asks what to do.
HELP
}

step() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
note() { printf '    %s\n' "$*"; }
stop() { printf '\n\033[31mStopped: %s\033[0m\n' "$1" >&2; shift; for line in "$@"; do printf '  %s\n' "$line" >&2; done; exit 1; }
has() { command -v "$1" >/dev/null 2>&1; }

target='' device='' dev=''
for arg in "$@"; do
  case $arg in
    web | ios | android | both) [ -z "$target" ] || stop "Choose one of web, ios, android or both."; target=$arg ;;
    --device) device=yes ;;
    --dev) dev=yes ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; stop "\"$arg\" is not an option." ;;
  esac
done

if [ -z "$target" ]; then
  [ -t 0 ] || { usage >&2; exit 1; }
  printf 'Where do you want to run the app?\n  1) Browser\n  2) iPhone\n  3) Android\n  4) iPhone and Android\n'
  read -r -p 'Type a number: ' choice
  case $choice in
    1) target=web ;; 2) target=ios ;; 3) target=android ;; 4) target=both ;;
    *) stop "Type 1, 2, 3 or 4." ;;
  esac
fi
[ "$target$dev" != bothyes ] || stop "--dev keeps running, so it can't do both." "Run ./setup.sh ios --dev or ./setup.sh android --dev."

check_node() {
  step 'Checking Node'
  has node || stop 'Node is not installed.' 'Install version 24 from https://nodejs.org, open a new terminal and run this again.'
  # The same versions as "engines" in package.json.
  node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit((a === 22 && b >= 13) || (a === 24 && b >= 3) || a >= 26 ? 0 : 1)' ||
    stop "Node $(node -v) won't work here." 'Install version 24 from https://nodejs.org, open a new terminal and run this again.'
  note "Node $(node -v)"
}

check_ios() {
  step 'Checking Xcode'
  [ "$(uname)" = Darwin ] || stop 'iPhone builds need a Mac.'
  # A Mac can have Xcode but still point at the smaller command line tools. This corrects it for this run only.
  if ! xcodebuild -version >/dev/null 2>&1 && [ -d /Applications/Xcode.app ]; then
    export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
  fi
  local version
  version=$(xcodebuild -version 2>/dev/null | awk 'NR == 1 { print $2 }') || true
  [ -n "$version" ] || stop "Xcode is not ready." 'Install it from the App Store and open it once to finish its set-up.' 'If it is installed, run: sudo xcodebuild -license accept'
  echo "$version" | awk -F. '{ exit !($1 > 26 || ($1 == 26 && $2 >= 4)) }' || stop "Xcode $version is too old." 'Install version 26.4 or newer.'
  xcodebuild -checkFirstLaunchStatus >/dev/null 2>&1 || stop "Xcode hasn't finished its set-up." 'Open Xcode once, or run: sudo xcodebuild -runFirstLaunch'
  if [ -z "$device" ] && ! xcrun simctl list devices available 2>/dev/null | grep iPhone >/dev/null; then
    stop 'Xcode has no iPhone simulator.' 'Run this, which is a large download: xcodebuild -downloadPlatform iOS'
  fi
  note "Xcode $version"

  # CocoaPods fails without this.
  case "${LC_ALL:-${LANG:-}}" in *UTF-8 | *utf-8 | *UTF8 | *utf8) ;; *) export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 ;; esac
  if has pod; then
    note 'CocoaPods is installed'
  elif has brew; then
    note 'Installing CocoaPods with Homebrew'
    brew install cocoapods || stop "CocoaPods didn't install." 'See https://cocoapods.org, then run this again.'
  else
    stop 'CocoaPods is not installed.' 'See https://cocoapods.org, then run this again.'
  fi
}

java_works() {
  "${JAVA_HOME:+$JAVA_HOME/bin/}java" -version 2>&1 | awk -F'"' '/version "/ { split($2, v, "."); ok = v[1] >= 17 } END { exit !ok }'
}

check_android() {
  step 'Checking Android Studio'
  local sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}
  [ -d "$sdk/platform-tools" ] || stop "The Android SDK is not at $sdk." \
    'Install Android Studio and open it once to finish its set-up.' \
    "If it is installed, find the SDK location in its settings and run: export ANDROID_HOME='that folder'"
  export ANDROID_HOME=$sdk
  export PATH="$sdk/platform-tools:$sdk/emulator:$PATH"
  note "Android SDK at $sdk"

  # Android Studio comes with the Java that the build needs. Use it unless there is already a good one.
  if ! java_works; then
    local studio
    for studio in '/Applications/Android Studio.app' "$HOME/Applications/Android Studio.app"; do
      if [ -d "$studio/Contents/jbr/Contents/Home" ]; then export JAVA_HOME="$studio/Contents/jbr/Contents/Home"; break; fi
    done
  fi
  java_works || stop 'The build needs Java 17 or newer.' 'Install Android Studio in Applications, or set JAVA_HOME to a newer Java.'

  if ! adb devices 2>/dev/null | awk 'NR > 1 && $2 == "device" { found = 1 } END { exit !found }' && [ -z "$(emulator -list-avds 2>/dev/null | grep -v '|' || true)" ]; then
    stop 'There is no Android phone or emulator to install on.' 'In Android Studio, open Device Manager and create a virtual device. Or connect a phone with USB debugging on.'
  fi
}

install_project() {
  step 'Installing packages'
  npm install --no-audit --no-fund || stop "The packages didn't install." 'If your network blocks the public registry, set npm to one it allows, then run this again.' "Don't turn off certificate checks."

  step 'Checking settings'
  if [ -f .env.local ]; then
    note 'Keeping your .env.local'
    # A newer version of the project may have settings that this file doesn't.
    local line
    while IFS= read -r line; do
      case $line in
        [A-Z]*=*) grep -q "^${line%%=*}=" .env.local || { printf '\n%s\n' "$line" >>.env.local; note "Added ${line%%=*} to it"; } ;;
      esac
    done <.env.example
  else
    cp .env.example .env.local
    note 'Made .env.local, where you can set web and picture addresses. Blank ones are fine.'
  fi
  # A wrong offer or a pale colour shouldn't stop the app being installed.
  npx jest __tests__/customise.test.ts --silent || note 'Something in customise/ needs fixing. The message above says what. Carrying on.'
}

# Expo starts its development server even for a release, and then never finishes, so the builds turn it off.
build_ios() {
  step 'Building for iPhone. The first time can take 10 minutes or more.'
  local options=()
  [ -n "$dev" ] || options+=(--configuration Release --no-bundler)
  [ -z "$device" ] || options+=(--device)
  rm -f .expo/xcodebuild.log
  if ! npm run ios:build -- ${options[@]+"${options[@]}"}; then
    if [ -f .expo/xcodebuild.log ]; then
      printf '\nErrors from .expo/xcodebuild.log:\n' >&2
      grep -E 'error:|error -|PhaseScriptExecution failed' .expo/xcodebuild.log | sort -u | head -n 20 >&2 || true
    fi
    stop "The iPhone build didn't finish." 'The lines above should say why.' 'To start the iPhone project afresh, delete the ios folder and run this again. That also removes a signing team set in Xcode.'
  fi
}

build_android() {
  step 'Building for Android. The first time can take 10 minutes or more.'
  local options=()
  [ -n "$dev" ] || options+=(--variant release --no-bundler)
  [ -z "$device" ] || options+=(--device)
  npm run android:build -- ${options[@]+"${options[@]}"} ||
    stop "The Android build didn't finish." 'The lines above should say why.' 'To start the Android project afresh, delete the android folder and run this again.'
}

# Check everything first, so a missing tool shows up before the long steps.
check_node
case $target in ios | both) check_ios ;; esac
case $target in android | both) check_android ;; esac
install_project

case $target in
  web)
    step 'Starting. Press Ctrl+C to stop.'
    note 'Open http://localhost:8081/phone.html. If a different port is shown below, use that one.'
    exec npm run web
    ;;
  ios) build_ios ;;
  android) build_android ;;
  both) build_ios; build_android ;;
esac
[ -n "$dev" ] || step 'Done. The app is installed with its own name and icon.'
