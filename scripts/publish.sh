#!/bin/bash

# Publish script for @jakobinn/expo-auth-utils
# This script helps with versioning and publishing

set -e

echo "🚀 Publishing @jakobinn/expo-auth-utils"

# Check if we're on main branch
if [[ $(git branch --show-current) != "main" ]]; then
  echo "❌ Error: Must be on main branch to publish"
  exit 1
fi

# Check if working directory is clean
if [[ -n $(git status --porcelain) ]]; then
  echo "❌ Error: Working directory is not clean. Please commit all changes first."
  exit 1
fi

# Check if we're logged into npm
if ! npm whoami > /dev/null 2>&1; then
  echo "❌ Error: Not logged into npm. Please run 'npm login' first."
  exit 1
fi

# Build the package
echo "📦 Building package..."
npm run build

# Check if build was successful
if [ ! -d "dist" ]; then
  echo "❌ Error: Build failed - dist directory not found"
  exit 1
fi

# Type check
echo "🔍 Running type check..."
npm run type-check

# Show what will be published
echo "📋 Files to be published:"
npm pack --dry-run

# Ask for confirmation
read -p "Continue with publish? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "❌ Publish cancelled"
  exit 1
fi

# Publish
echo "📤 Publishing to npm..."
npm publish

echo "✅ Package published successfully!"
echo "🔗 View package: https://www.npmjs.com/package/@jakobinn/expo-auth-utils"

# Create git tag
read -p "Create git tag for this version? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  VERSION=$(node -p "require('./package.json').version")
  git tag "v$VERSION"
  git push origin "v$VERSION"
  echo "🏷️  Git tag v$VERSION created and pushed"
fi
