# OneAuth SDK Release Guide

## 🚀 Quick Release - One Command

```bash
# Release all packages with one command
# Usage: npm run release:publish <version> <npm-token>

npm run release:publish 1.0.0 npm_xxxxxxxxxxxxx
```

## 📦 Automated Release Script

Run `release.sh` in root directory:

Make it executable:

```bash
chmod +x release.sh
```

## 📋 Pre-Release Checklist

- [ ] All tests passing (`npm test`)
- [ ] Build successful (`npm run build`)
- [ ] Changelog updated
- [ ] Version bumped in package.json files
- [ ] Documentation updated
- [ ] Examples working

## 🔢 Version Management

### Semantic Versioning

- **MAJOR** (3.0.0): Breaking changes
- **MINOR** (2.1.0): New features, backward compatible
- **PATCH** (2.0.1): Bug fixes

### Version Commands

```bash
# Patch release (2.0.0 → 2.0.1)
npm version patch --workspaces

# Minor release (2.0.1 → 2.1.0)
npm version minor --workspaces

# Major release (2.1.0 → 3.0.0)
npm version major --workspaces

# Specific version
npm version 2.5.0 --workspaces
```

## 🔐 NPM Authentication

### Get NPM Token

1. Login to npmjs.com
2. Go to Access Tokens
3. Generate new token (Publish)
4. Copy token (starts with `npm_`)

### Set Token (Alternative Methods)

```bash
# Method 1: Direct in .npmrc
echo "//registry.npmjs.org/:_authToken=YOUR_TOKEN" > ~/.npmrc

# Method 2: Using npm CLI
npm config set //registry.npmjs.org/:_authToken YOUR_TOKEN

# Method 3: Environment variable
export NPM_TOKEN=YOUR_TOKEN
```

## 📝 Manual Release Process

If automated script fails, use manual steps:

```bash
# 1. Clean and prepare
npm run clean
npm install
npm run build
npm test

# 2. Update versions
npm version 2.0.1 --workspace=packages/shared --no-git-tag-version
npm version 2.0.1 --workspace=packages/react --no-git-tag-version
npm version 2.0.1 --workspace=packages/nextjs --no-git-tag-version

# 3. Publish each package
npm publish --workspace=packages/shared --access public
npm publish --workspace=packages/react --access public
npm publish --workspace=packages/nextjs --access public
```

## 🏷️ Git Tags & GitHub Release

```bash
# Create and push tag
git add .
git commit -m "chore: release v2.0.1"
git tag v2.0.1
git push origin main --tags

# Create GitHub release
gh release create v2.0.1 \
  --title "v2.0.1" \
  --notes "See CHANGELOG.md for details"
```

## 🔍 Post-Release Verification

```bash
# Verify packages are published
npm view @oneauth/shared
npm view @oneauth/react  
npm view @oneauth/nextjs

# Test installation
mkdir test-install && cd test-install
npm init -y
npm install @oneauth/react
npm install @oneauth/nextjs
```

## 📊 Release Notes Template

```markdown
## v2.0.1 - 2024-01-20

- New feature X
- Support for Y

- Improved Z performance
- Updated dependencies

- Bug in component A
- Issue with feature B

- None
```

## 🚨 Troubleshooting

### Common Issues

1. **401 Unauthorized**

   - Check NPM token is valid
   - Ensure token has publish scope

2. **403 Forbidden**

   - Check package name availability
   - Verify you have publish rights

3. **Version Already Exists**

   - Bump to next version
   - Use `--force` flag (not recommended)

### Rollback Release

```bash
# Unpublish version (within 72 hours)
npm unpublish @oneauth/shared@2.0.1
npm unpublish @oneauth/react@2.0.1
npm unpublish @oneauth/nextjs@2.0.1

# Deprecate version (recommended)
npm deprecate @oneauth/shared@2.0.1 "Critical bug, use 2.0.2"
npm deprecate @oneauth/react@2.0.1 "Critical bug, use 2.0.2"
npm deprecate @oneauth/nextjs@2.0.1 "Critical bug, use 2.0.2"
```

## 📚 Additional Resources

- [npm Publishing Docs](https://docs.npmjs.com/cli/v8/commands/npm-publish)
- [Semantic Versioning](https://semver.org/)
- [npm Workspaces](https://docs.npmjs.com/cli/v8/using-npm/workspaces)
- [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github)