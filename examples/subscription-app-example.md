# Example: Meditation App with Subscriptions

This example shows how to use the iOS Paywall Creator skill to add subscriptions to a meditation app.

## User Request

```
"I want to add a paywall to my meditation app. Users should be able to subscribe weekly, monthly, or yearly to unlock premium meditations."
```

## Skill Conversation Flow

### Step 1: Discovery

**Claude asks:**
> What type of products do you need?
> - Auto-renewing subscriptions ✓
> - Consumable IAP
> - Non-consumable IAP
>
> Where should the paywall appear?
> - Hard paywall blocking premium content ✓
> - Settings/upgrade section ✓
>
> What features are locked behind the paywall?

**User responds:**
```
Subscriptions. The paywall should block access to premium meditations.
Free users get 5 basic meditations, premium users get 200+ guided sessions.
```

### Step 2: Product Planning

**Claude guides through planning:**

| Tier | Duration | Product ID | Price |
|------|----------|-----------|-------|
| Weekly | 7 days | com.meditationapp.premium.weekly | $4.99 |
| Monthly | 1 month | com.meditationapp.premium.monthly | $9.99 |
| Yearly | 1 year | com.meditationapp.premium.yearly | $49.99 |

### Step 3: App Store Connect Setup

**Claude provides step-by-step instructions:**

1. Navigate to App Store Connect → Your App → Features → Subscriptions
2. Create Subscription Group: "Premium Access"
3. Add three subscriptions with the IDs above
4. Configure pricing and localization
5. Submit for review

### Step 4: ID Collection

**Claude asks for actual IDs:**

> Please provide:
> 1. Subscription Group ID: `21534892`
> 2. Product IDs:
>    - Weekly: `com.meditationapp.premium.weekly`
>    - Monthly: `com.meditationapp.premium.monthly`
>    - Yearly: `com.meditationapp.premium.yearly`

### Step 5: Design Direction

**Claude asks:**
> Do you have design inspiration?

**User provides:**
```
"I want it to feel calm and zen - soft colors, maybe a gradient background.
Show the benefits clearly: 200+ meditations, sleep sounds, no ads, offline access."
```

**Claude confirms:**
```
I'll create a paywall with:
- Soft gradient background (blue to purple)
- Clean, minimal layout
- Feature highlights:
  * 200+ Guided Meditations
  * Sleep Sounds Library
  * Ad-Free Experience
  * Offline Access
- Subscription cards with savings badges
- Best value on yearly (save 58%)
```

### Step 6: Code Generation

**Claude generates:**

```swift
// StoreKitManager.swift
// ✅ Configured with your actual product IDs

@MainActor
@Observable
class StoreKitManager {
    static let shared = StoreKitManager()

    private let weeklySubscriptionID = "com.meditationapp.premium.weekly"
    private let monthlySubscriptionID = "com.meditationapp.premium.monthly"
    private let yearlySubscriptionID = "com.meditationapp.premium.yearly"

    let subscriptionGroupID = "21534892"

    // ... full implementation
}
```

```swift
// PaywallView.swift
// Custom UI with soft gradient and calm aesthetic

struct PaywallView: View {
    var body: some View {
        ZStack {
            // Gradient background
            LinearGradient(
                colors: [Color(hex: "667eea"), Color(hex: "764ba2")],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            // Content...
        }
    }
}
```

## Integration

**Claude provides:**

```swift
// In ContentView.swift
@State private var showPaywall = false

var body: some View {
    if storeManager.isProUser {
        PremiumMeditationsView()
    } else {
        VStack {
            FreeMeditationsView()

            Button("Unlock Premium") {
                showPaywall = true
            }
        }
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
    }
}
```

## Result

Copy-paste ready code with:
- ✅ All product IDs configured
- ✅ Custom UI matching design vision
- ✅ Feature gate implementation
- ✅ Legal compliance (Terms, Privacy, auto-renewal text)
- ✅ Restore purchases functionality

**Time saved:** ~4-6 hours of research, setup, and coding
