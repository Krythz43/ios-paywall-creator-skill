# Example: AI Photo Editor with Consumable Credits

This example shows how to use the skill for an app with consumable in-app purchases.

## User Request

```
"My photo editing app uses AI credits. Each edit costs 1 credit.
I want to sell credit packs: 10 credits for $0.99, 50 for $3.99, and 100 for $6.99."
```

## Skill Conversation Flow

### Step 1: Discovery

**Claude asks:**
> What type of products do you need?
> - Auto-renewing subscriptions
> - Consumable IAP ✓
> - Non-consumable IAP

**User confirms:**
```
Consumable IAP - users buy credits and they get used up.
The paywall should appear when they run out of credits.
```

### Step 2: Product Planning

**Claude helps plan:**

| Pack | Credits | Product ID | Price |
|------|---------|-----------|-------|
| Starter | 10 credits | com.photoapp.credits.10 | $0.99 |
| Popular | 50 credits | com.photoapp.credits.50 | $3.99 |
| Best Value | 100 credits | com.photoapp.credits.100 | $6.99 |

### Step 3: App Store Connect Setup

**Claude guides through:**

1. Go to App Store Connect → Your App → Features → In-App Purchases
2. Create 3 Consumable IAPs
3. Configure pricing
4. No subscription group needed (IAP only)

### Step 4: ID Collection

**Claude asks:**

> Please provide your Product IDs:
> 1. 10 credits: `com.photoapp.credits.10`
> 2. 50 credits: `com.photoapp.credits.50`
> 3. 100 credits: `com.photoapp.credits.100`

### Step 5: Design Direction

**User provides screenshot of a similar app's paywall**

**Claude analyzes:**
```
I see a card-based layout with:
- Bold, colorful gradient cards
- "Most Popular" badge on the middle option
- Price per credit calculation shown
- Clean, modern aesthetic
```

### Step 6: Code Generation

**Claude generates:**

```swift
// StoreKitManager.swift
// ✅ Configured for consumable IAP

@MainActor
@Observable
class StoreKitManager {
    static let shared = StoreKitManager()

    private let credits10ProductID = "com.photoapp.credits.10"
    private let credits50ProductID = "com.photoapp.credits.50"
    private let credits100ProductID = "com.photoapp.credits.100"

    var availableProducts: [Product] = []
    var currentCredits: Int = 0

    func loadProducts() async throws {
        availableProducts = try await Product.products(for: [
            credits10ProductID,
            credits50ProductID,
            credits100ProductID
        ])
    }

    private func processPurchase(_ transaction: Transaction) async {
        switch transaction.productID {
        case credits10ProductID:
            await addCredits(10)
        case credits50ProductID:
            await addCredits(50)
        case credits100ProductID:
            await addCredits(100)
        default:
            break
        }
    }

    private func addCredits(_ amount: Int) async {
        currentCredits += amount
        UserDefaults.standard.set(currentCredits, forKey: "credits")
        // Optionally sync with backend
    }

    func useCredit() -> Bool {
        guard currentCredits > 0 else { return false }
        currentCredits -= 1
        UserDefaults.standard.set(currentCredits, forKey: "credits")
        return true
    }
}
```

```swift
// CreditPackCard.swift
// Custom UI showing price per credit

struct CreditPackCard: View {
    let product: Product
    let credits: Int
    let isPopular: Bool

    var pricePerCredit: String {
        let perCredit = product.price / Decimal(credits)
        return perCredit.formatted(.currency(code: product.priceFormatStyle.currencyCode))
    }

    var body: some View {
        VStack(spacing: 12) {
            if isPopular {
                Text("MOST POPULAR")
                    .font(.caption.bold())
                    .foregroundStyle(.white)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(Capsule().fill(Color.orange))
            }

            Text("\(credits)")
                .font(.system(size: 36, weight: .bold))

            Text("Credits")
                .font(.headline)

            Text(product.displayPrice)
                .font(.title2.bold())

            Text("\(pricePerCredit) per credit")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 16)
                .fill(LinearGradient(
                    colors: [Color.purple, Color.blue],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ))
        )
    }
}
```

## Integration

**Claude provides:**

```swift
// In PhotoEditorView.swift
@State private var showCreditsPaywall = false
@State private var storeManager = StoreKitManager.shared

Button("Apply AI Effect") {
    if storeManager.useCredit() {
        applyEffect()
    } else {
        showCreditsPaywall = true
    }
}
.sheet(isPresented: $showCreditsPaywall) {
    CreditsPaywallView()
}

// Credits display
Text("\(storeManager.currentCredits) credits")
    .font(.caption)
    .foregroundStyle(.secondary)
```

## Result

Complete IAP implementation with:
- ✅ Consumable product handling
- ✅ Credit balance tracking (local + optional backend sync)
- ✅ Price per credit calculations
- ✅ "Most Popular" badge logic
- ✅ Usage gating (runs out of credits → show paywall)

**Key Difference from Subscriptions:**
- No subscription group ID needed
- Manual credit tracking (not automatic like subscriptions)
- Each purchase adds credits, doesn't unlock ongoing access
- Optional: Backend sync for cross-device credit balance
