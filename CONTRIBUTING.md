# Contributing to iOS Paywall Creator

Thank you for your interest in contributing! This document provides guidelines for contributing to the iOS Paywall Creator skill.

## Code of Conduct

Be respectful, constructive, and collaborative. We're all here to make iOS development better.

## How to Contribute

### Reporting Issues

If you find a bug or have a feature request:

1. **Search existing issues** to avoid duplicates
2. **Create a new issue** with:
   - Clear, descriptive title
   - Steps to reproduce (for bugs)
   - Expected vs actual behavior
   - Your environment (macOS version, Xcode version, Claude Code version)
   - Relevant code snippets or screenshots

### Suggesting Enhancements

For feature requests:

1. **Describe the use case** - What problem does this solve?
2. **Provide examples** - How would this be used?
3. **Consider alternatives** - Have you tried other approaches?

### Pull Requests

We welcome pull requests for:
- Bug fixes
- Documentation improvements
- New UI patterns and examples
- StoreKit integration enhancements
- Design theme additions

#### Pull Request Process

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/ios-paywall-creator.git
   cd ios-paywall-creator
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow existing code style and patterns
   - Update documentation if needed
   - Test your changes thoroughly

4. **Commit your changes**
   ```bash
   git commit -m "Add feature: brief description"
   ```

   Use clear, descriptive commit messages:
   - `Add feature: support for promotional offers`
   - `Fix: subscription status check race condition`
   - `Docs: add example for family sharing`

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Open a Pull Request**
   - Provide a clear description of changes
   - Reference any related issues
   - Include screenshots for UI changes

## Development Guidelines

### SKILL.md Modifications

When modifying the main skill file:

- **Keep it conversational** - The skill should read like a guide, not documentation
- **Test the flow** - Ensure the conversation logic makes sense
- **Update examples** if you change the workflow
- **Progressive disclosure** - Keep the main skill concise, use references/ for details

### Reference Files

Files in `references/` should:

- Be focused on a specific topic
- Include code examples with comments
- Show both common and advanced patterns
- Reference Apple documentation where relevant

### Adding UI Patterns

When adding new paywall designs:

1. Create a new example in `examples/`
2. Include before/after screenshots
3. Add to `references/paywall-ui-patterns.md`
4. Ensure it follows iOS Human Interface Guidelines

### StoreKit Code Changes

For changes to StoreKit patterns:

- **Test thoroughly** in sandbox environment
- **Handle edge cases** (network errors, cancelled purchases, etc.)
- **Follow StoreKit 2 best practices**
- **Add inline comments** explaining why, not what
- **Consider backward compatibility** with older iOS versions

## Testing

Before submitting:

1. **Test the skill conversation flow**
   - Open Claude Code
   - Trigger the skill
   - Walk through the entire process
   - Verify generated code works

2. **Test generated code**
   - Create a test iOS project
   - Copy generated StoreKitManager and PaywallView
   - Verify compilation
   - Test in simulator with StoreKit Configuration File
   - Check sandbox purchases (if possible)

3. **Test edge cases**
   - Empty product lists
   - Network errors
   - Cancelled purchases
   - Restored purchases
   - Multiple subscription tiers

## Documentation

### README Updates

If your changes affect user-facing functionality:
- Update README.md
- Add/update examples
- Include screenshots if relevant

### Code Comments

- Explain **why** something is done, not **what** it does
- Document any non-obvious StoreKit behavior
- Add warnings for common pitfalls

## Style Guidelines

### Swift Code

Follow Apple's [Swift API Design Guidelines](https://swift.org/documentation/api-design-guidelines/):

```swift
// Good
func purchaseProduct(_ product: Product) async throws -> Transaction?

// Avoid
func purchase_product(product: Product) async throws -> Transaction?
```

### Markdown

- Use clear headings
- Include code blocks with syntax highlighting
- Add examples for complex concepts
- Keep lines under 120 characters when possible

### File Organization

```
ios-paywall-creator/
├── SKILL.md                    # Main skill file
├── README.md                   # User documentation
├── references/                 # Detailed technical docs
│   ├── storekit-manager-template.md
│   └── paywall-ui-patterns.md
├── examples/                   # Real-world usage examples
│   ├── subscription-app-example.md
│   └── iap-credits-example.md
└── assets/                     # Screenshots, images
```

## Questions?

- Open a GitHub issue with the `question` label
- Be specific about what you're trying to achieve
- Share relevant code or screenshots

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for helping make iOS monetization easier for everyone! 🎉
