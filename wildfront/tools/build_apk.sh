#!/usr/bin/env bash
# Builds a sideloadable APK signed with a local development key.
# Needs: godot 4.8 + export templates, a Vulkan driver (lavapipe will do), a JDK, Android build-tools (apksigner).
set -euo pipefail
cd "$(dirname "$0")/.."
GODOT=${GODOT:-godot}
SDK=${ANDROID_HOME:-/usr/lib/android-sdk}
: "${JAVA_HOME:?set JAVA_HOME to a JDK}"
KEY="$HOME/.android/wildfront-dev.keystore"
mkdir -p build "$(dirname "$KEY")"
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass android -keypass android \
	-alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=WILDFRONT Development"
# Godot insists on one exact build-tools version but, without Gradle, only runs
# apksigner from it. Where the official SDK is absent (e.g. Ubuntu packages),
# expose the installed tools under the expected name.
WANT=36.1.0
if [ ! -d "$SDK/build-tools/$WANT" ]; then
	FOUND=$(dirname "$(ls "$SDK"/build-tools/*/apksigner | tail -1)")
	SHIM="$HOME/.cache/wildfront-android-sdk"
	mkdir -p "$SHIM/build-tools" "$SHIM/platforms/android-36" "$SHIM/cmdline-tools/latest/bin"
	# Only existence is checked; prebuilt-template exports never read these.
	echo "Placeholder, not a real SDK platform. Gradle builds need the official SDK." >"$SHIM/platforms/android-36/PLACEHOLDER.txt"
	ln -sfn "$SDK/platform-tools" "$SHIM/platform-tools"
	ln -sfn "$FOUND" "$SHIM/build-tools/$WANT"
	echo "note: using $FOUND as build-tools $WANT"
	SDK=$SHIM
fi
CFG="${XDG_CONFIG_HOME:-$HOME/.config}/godot/editor_settings-4.8.tres"
if [ ! -f "$CFG" ]; then
	mkdir -p "$(dirname "$CFG")"
	printf '[gd_resource type="EditorSettings" format=3]\n\n[resource]\n' >"$CFG"
fi
sed -i -E '/^export\/android\/(android|java)_sdk_path/d' "$CFG"
printf 'export/android/android_sdk_path = "%s"\nexport/android/java_sdk_path = "%s"\n' "$SDK" "$JAVA_HOME" >>"$CFG"
for kind in DEBUG RELEASE; do
	export "GODOT_ANDROID_KEYSTORE_${kind}_PATH=$KEY" "GODOT_ANDROID_KEYSTORE_${kind}_USER=androiddebugkey" "GODOT_ANDROID_KEYSTORE_${kind}_PASSWORD=android"
done
rm -f build/wildfront.apk
"$GODOT" --headless res://tools/bake_maps.tscn
# Ready-made shaders save phones minutes of compiling, but the exporter can only
# make them with a real renderer, so this must not be --headless.
RUN=()
[ -n "${DISPLAY:-}" ] || RUN=(xvfb-run -a)
"${RUN[@]}" "$GODOT" --editor --audio-driver Dummy --resolution 640x360 --export-release Android build/wildfront.apk
# Refuse to ship a package that cannot run: all of these have been missed before.
LIST=$(unzip -l build/wildfront.apk)
for need in world/height.bin world/layout.bin world/sites.bin world/files.json world/cover.bin summit/cover.bin summit/height.bin summit/layout.bin summit/files.json Inter-Regular; do
	grep -q "$need" <<<"$LIST" || { echo "MISSING from the APK: $need" >&2; rm build/wildfront.apk; exit 1; }
done
ls -l build/wildfront.apk
