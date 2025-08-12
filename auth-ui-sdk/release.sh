#!/bin/bash
# OneAuth SDK Release Script
# Usage: ./release.sh <version> <npm-token>

set -e  # Exit on error

VERSION=$1
NPM_TOKEN=$2

if [ -z "$VERSION" ] || [ -z "$NPM_TOKEN" ]; then
    echo "Usage: ./release.sh <version> <npm-token>"
    echo "Example: ./release.sh 1.0.3 npm_xxxxxxxxxxxxx"
    exit 1
fi

echo "🚀 Starting OneAuth SDK Release v$VERSION"

# Configure npm
echo "//registry.npmjs.org/:_authToken=$NPM_TOKEN" > ~/.npmrc

# Clean everything
echo "🧹 Cleaning..."
npm run clean

# Install and build
echo "📦 Installing dependencies..."
npm install

echo "🔨 Building packages..."
npm run build

# Run tests
echo "🧪 Running tests..."
npm run test:run --workspaces --if-present

# Update versions
echo "📝 Updating versions to $VERSION..."
npm version $VERSION --workspaces --no-git-tag-version

# Publish packages
echo "📤 Publishing packages..."
npm publish --workspace=packages/shared --access public
npm publish --workspace=packages/react --access public
npm publish --workspace=packages/nextjs --access public

# Clean up npm token
rm ~/.npmrc

echo "✅ Successfully published:"
echo "   - oneauth-shared@$VERSION"
echo "   - oneauth-react@$VERSION"
echo "   - oneauth-nextjs@$VERSION"
echo ""
echo "🎉 Release complete! Don't forget to:"
echo "   - Create git tag: git tag v$VERSION && git push --tags"
echo "   - Update changelog"
echo "   - Create GitHub release"