# Quick Start Guide

Get your iOS paywall up and running in 15 minutes.

## Installation

```bash
# Clone to your Claude skills directory
git clone https://github.com/yourusername/ios-paywall-creator.git ~/.claude/skills/ios-paywall-creator
```

Or download and extract to `~/.claude/skills/ios-paywall-creator/`

## Step-by-Step Guide

### 1. Start the Conversation (1 min)

Open Claude Code in your iOS project and say:

```
"Help me create a paywall for my app with weekly, monthly, and yearly subscriptions"
```

The skill will activate automatically.

### 2. Plan Your Products (2 min)

Answer Claude's questions:

- **Product type:** Subscriptions or IAP?
- **Where shown:** Hard paywall, settings, or first launch?
- **Features:** What's locked behind the paywall?

**Example:**
```
"Auto-renewing subscriptions"
"Hard paywall blocking premium features"
"Free users get 5 features, premium users get unlimited"
```

### 3. Configure App Store Connect (5 min)

Follow Claude's step-by-step instructions to:

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Create a Subscription Group
3. Add weekly/monthly/yearly subscriptions
4. Set pricing

**Tip:** Keep the App Store Connect tab open - you'll need the IDs next.

### 4. Provide Your Product IDs (1 min)

Claude will ask for:

```
Subscription Group ID: 21995608
Weekly Product ID: com.yourapp.premium.weekly
Monthly Product ID: com.yourapp.premium.monthly
Yearly Product ID: com.yourapp.premium.yearly
```

Copy these from App Store Connect and paste them into Claude.

### 5. Choose Your Design (2 min)

Either:

**Option A:** Upload a screenshot of a paywall you like

**Option B:** Choose from generated themes:
- Modern Minimalist (navy + electric blue)
- Warm & Friendly (peach + coral)
- Bold & Premium (purple gradient + gold)

**Option C:** Describe your vision:
```
"Soft gradient, calm colors, zen aesthetic"
```

### 6. Get Your Code (2 min)

Claude generates:

```
✅ StoreKitManager.swift (all IDs configured)
✅ PaywallView.swift (your custom design)
✅ Integration instructions
```

**All product IDs are already in the code - just copy and paste!**

### 7. Integrate (2 min)

1. Create `StoreKitManager.swift` in your Xcode project
2. Create `PaywallView.swift` in your Xcode project
3. Add initialization code to your App struct:

```swift
@main
struct YourApp: App {
    init() {
        StoreKitManager.shared.configure()
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
```

4. Show the paywall where needed:

```swift
.sheet(isPresented: $showPaywall) {
    PaywallView()
}
```

### 8. Test (Optional)

Create a StoreKit Configuration File in Xcode:
1. File → New → StoreKit Configuration File
2. Add your products manually
3. Run your app and test purchases

## What You Get

- ✅ Full StoreKit 2 implementation
- ✅ Transaction observer for real-time updates
- ✅ Custom paywall UI
- ✅ Legal compliance (Terms, Privacy, auto-renewal text)
- ✅ Restore purchases functionality
- ✅ No manual ID configuration needed

## Common First-Time Questions

**Q: Do I need a backend server?**
A: No, StoreKit handles everything. Backend sync is optional.

**Q: Can I customize the colors after generation?**
A: Yes! Search for `Color(` in PaywallView.swift and adjust hex values.

**Q: What if I want different subscription tiers later?**
A: Just run the skill again with your new product IDs.

**Q: How do I test without real money?**
A: Use Xcode's StoreKit Configuration File or App Store Connect sandbox testers.

**Q: Does this work with SwiftUI only?**
A: The generated PaywallView is SwiftUI, but StoreKitManager works with UIKit too.

## Troubleshooting

**Products not loading?**
- Check product IDs are exact (case-sensitive)
- Verify "Cleared for Sale" in App Store Connect
- Try `try await AppStore.sync()`

**Build errors?**
- Ensure you're targeting iOS 15+ for StoreKit 2
- Import Foundation and StoreKit at the top

**Paywall doesn't show?**
- Check your `showPaywall` state binding
- Verify StoreKitManager was initialized

## Next Steps

- Add paywall to multiple locations (settings, features, first launch)
- Customize UI colors and layout
- Test thoroughly in sandbox environment
- Submit to App Store Review

## Need Help?

- [Full Documentation](SKILL.md)
- [Examples](examples/)
- [GitHub Issues](https://github.com/yourusername/ios-paywall-creator/issues)

---

**Time to production-ready paywall: ~15 minutes** ⚡
