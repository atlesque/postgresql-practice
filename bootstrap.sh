#!/bin/sh
set -eu
cd "$(dirname "$0")"
target="$HOME/Atlesque/Tools/postgresql-practice"
if [ "$(pwd -P)" != "$target" ]; then
  if [ -e "$target" ]; then
    echo "$target already exists. Run pnpm start inside it or choose a different location." >&2
    exit 1
  fi
  mkdir -p "$HOME/Atlesque/Tools"
  if [ -d .git ]; then
    git clone --no-local . "$target"
    git -C "$target" remote remove origin
  else
    mkdir "$target"
    cp -R public .gitignore README.md bootstrap.sh compose.yaml db.js package.json pnpm-lock.yaml seed.sql server.js test.js "$target/"
    git -C "$target" init -b main
    git -C "$target" add .
    git -C "$target" commit -m "Build interactive PostgreSQL practice course"
  fi
fi
cd "$target"
if [ ! -d .git ]; then
  git init -b main
  git add public .gitignore README.md bootstrap.sh compose.yaml db.js package.json pnpm-lock.yaml seed.sql server.js test.js
  git commit -m "Build interactive PostgreSQL practice course"
fi
if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create atlesque/postgresql-practice --private --source=. --remote=origin --push ||
    echo "GitHub setup failed. The local project is ready at $target. See README.md."
fi
exec pnpm start
