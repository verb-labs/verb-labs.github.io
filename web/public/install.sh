#!/bin/sh
# Installs Coase on this computer: one folder with its own runtime, so nothing else is needed.
#
#   curl -fsSL https://verb-labs.github.io/install.sh | sh
#
# Downloads come from the latest Verb Labs release. Pass another folder as the first argument to install from there.
#
# It puts the program in ~/.coase/app, the command your agent starts at ~/.coase/bin/coase, and leaves everything
# else in ~/.coase (speech models, notes, logs) alone. Run it again to update.
set -eu

from="${1:-${COASE_FROM:-https://github.com/verb-labs/verb-labs.github.io/releases/latest/download}}"

os="$(uname -s | tr '[:upper:]' '[:lower:]')"
arch="$(uname -m)"
case "$arch" in x86_64) arch=x64 ;; aarch64) arch=arm64 ;; esac
home="${COASE_HOME:-$HOME/.coase}"

tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT

echo "Downloading Coase for $os-$arch..."
if ! curl -fSL --progress-bar "$from/coase-$os-$arch.tar.gz" -o "$tmp/coase.tar.gz"; then
  echo "There is no Coase download for $os-$arch yet. The beta is for Macs with Apple chips." >&2
  exit 1
fi
# Refuse a download that doesn't match its published checksum.
curl -fsSL "$from/coase-$os-$arch.tar.gz.sha256" -o "$tmp/coase.sha256"
want="$(cut -d' ' -f1 < "$tmp/coase.sha256")"
if command -v shasum >/dev/null 2>&1; then got="$(shasum -a 256 "$tmp/coase.tar.gz" | cut -d' ' -f1)"
else got="$(sha256sum "$tmp/coase.tar.gz" | cut -d' ' -f1)"; fi
if [ "$want" != "$got" ]; then
  echo "The download doesn't match its checksum, so it was not installed." >&2
  exit 1
fi
tar -xzf "$tmp/coase.tar.gz" -C "$tmp"
if ! "$tmp/coase/runtime/node" -e "" 2>/dev/null; then
  echo "This Coase download can't run on this computer." >&2
  exit 1
fi

# Swap in the new program. The old one goes to the temporary folder and is deleted with it.
mkdir -p "$home/bin"
if [ -d "$home/app" ]; then mv "$home/app" "$tmp/previous"; fi
mv "$tmp/coase" "$home/app"

cat > "$home/bin/coase" <<EOF
#!/bin/sh
exec "$home/app/bin/coase" "\$@"
EOF
chmod 755 "$home/bin/coase"

echo ""
echo "Coase $(cat "$home/app/VERSION") is installed."
echo "Command for your agent: $home/bin/coase"
echo "Chrome extension folder: $home/app/extension"
