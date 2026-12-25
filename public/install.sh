#!/bin/sh
# installs the newest nili for linux and macos:
#
#   curl -fsSL https://www.nili-lang.org/install.sh | sh
#
# NILI_INSTALL is the folder it goes to, ~/.local/bin when not set. NILI_VERSION picks a release, like v0.7.0.
# running it again updates nili. to remove it, delete the file nili from that folder.
set -eu

repo=https://github.com/nili-lang/nili

say() { printf '%s\n' "$*"; }
fail() { printf 'error: %s\n' "$*" >&2; exit 1; }
has() { command -v "$1" >/dev/null 2>&1; }

# everything is in a function, so half a download runs nothing
main() {
    if has curl; then
        get() { curl -fsSL --retry 3 -o "$2" "$1"; }
        latest() { curl -fsSLI --retry 3 -o /dev/null -w '%{url_effective}' "$repo/releases/latest"; }
    elif has wget; then
        get() { wget -q -O "$2" "$1"; }
        latest() { wget -S --spider "$repo/releases/latest" 2>&1 | sed -n 's/^ *[Ll]ocation: *\([^ ]*\).*/\1/p' | tail -n 1; }
    else
        fail "this needs curl or wget"
    fi
    if ! has tar || ! has gzip; then
        fail "this needs tar and gzip"
    fi

    os=$(uname -s)
    arch=$(uname -m)
    # a shell running under rosetta says x86_64 on apple silicon
    if [ "$os" = Darwin ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" = 1 ]; then
        arch=arm64
    fi
    case "$os $arch" in
        "Linux x86_64" | "Linux amd64") system=linux-x86_64 ;;
        "Linux aarch64" | "Linux arm64") system=linux-arm64 ;;
        "Darwin arm64") system=macos-arm64 ;;
        *) fail "there is no release for $os on $arch, $repo/blob/main/docs/building.md says how to build it" ;;
    esac

    version=${NILI_VERSION:-}
    if [ -z "$version" ]; then
        version=$(latest) || fail "can't reach github.com"
        version=${version##*/}
    fi
    version=v${version#v}
    case "$version" in
        v[0-9]*) ;;
        *) fail "can't find the newest release at $repo/releases" ;;
    esac

    dir=${NILI_INSTALL:-$HOME/.local/bin}
    mkdir -p "$dir" || fail "can't make $dir"
    dir=$(cd "$dir" && pwd)
    # next to where it goes, so the last step is a rename and a running nili is no problem
    tmp=$(mktemp -d "$dir/.nili.XXXXXX") || fail "can't write to $dir"
    trap 'rm -rf "$tmp"' EXIT
    trap 'exit 1' HUP INT TERM

    say "Downloading Nili $version for $system"
    name=nili-$version-$system
    get "$repo/releases/download/$version/$name.tar.gz" "$tmp/nili.tar.gz" ||
        fail "can't download $repo/releases/download/$version/$name.tar.gz"
    tar xzf "$tmp/nili.tar.gz" -C "$tmp" || fail "the download is broken, try again"
    # the nili that is there stays until the new one runs
    "$tmp/$name/nili" --version >/dev/null || fail "nili doesn't run on this system, it needs glibc 2.34 or newer, libstdc++, zlib and zstd"
    mv -f "$tmp/$name/nili" "$dir/nili"

    say "Installed $dir/nili"
    case ":$PATH:" in
        *":$dir:"*)
            found=$(command -v nili || true)
            if [ "$found" != "$dir/nili" ]; then
                say "Another nili comes first on your PATH: $found"
            fi
            ;;
        *) add_to_path ;;
    esac
    say
    say "Try it:"
    say "  nili new hello && cd hello && nili run"
}

add_to_path() {
    line="export PATH=\"$dir:\$PATH\""
    case "${SHELL:-}" in
        */zsh) rc=${ZDOTDIR:-$HOME}/.zshrc ;;
        */fish)
            rc=${XDG_CONFIG_HOME:-$HOME/.config}/fish/conf.d/nili.fish
            line="fish_add_path \"$dir\""
            ;;
        # a login shell on macos doesn't read .bashrc
        */bash) if [ "$os" = Darwin ]; then rc=$HOME/.bash_profile; else rc=$HOME/.bashrc; fi ;;
        *) rc=$HOME/.profile ;;
    esac
    if ! grep -qsF "$line" "$rc"; then
        if ! { mkdir -p "$(dirname "$rc")" && printf '\n# nili\n%s\n' "$line" >>"$rc"; } 2>/dev/null; then
            say "Put $dir on your PATH, $rc can't be written"
            return
        fi
    fi
    say "Added $dir to your PATH in $rc. Open a new terminal, or run this here:"
    say "  $line"
}

main
