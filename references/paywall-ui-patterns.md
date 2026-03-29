# Paywall UI Key Patterns

Essential SwiftUI patterns for building paywall interfaces.

## Basic Paywall Structure

```swift
struct PaywallView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var storeManager = StoreKitManager.shared
    @State private var isPurchasing = false
    @State private var selectedProduct: Product?

    var body: some View {
        ZStack(alignment: .bottom) {
            ScrollView {
                // Content here
            }

            // Fixed bottom subscription section
            bottomSection
        }
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { dismiss() } label: {
                    Image(systemName: "xmark.circle.fill")
                }
            }
        }
    }
}
```

## Subscription Selection Pattern

```swift
private var subscriptionOptions: some View {
    VStack(spacing: 12) {
        ForEach(storeManager.subscriptionProducts, id: \.id) { product in
            Button {
                selectedProduct = product
            } label: {
                HStack {
                    VStack(alignment: .leading) {
                        Text(product.displayName)
                        Text(product.displayPrice)
                    }
                    Spacer()
                    Image(systemName: selectedProduct?.id == product.id ? "checkmark.circle.fill" : "circle")
                }
                .padding()
                .background(selectedProduct?.id == product.id ? Color.blue.opacity(0.1) : Color.gray.opacity(0.1))
                .cornerRadius(12)
            }
        }
    }
    .onAppear {
        // Auto-select middle option (usually monthly)
        if storeManager.subscriptionProducts.count >= 2 {
            selectedProduct = storeManager.subscriptionProducts[1]
        }
    }
}
```

## Purchase Button

```swift
private var purchaseButton: some View {
    Button {
        Task {
            guard let product = selectedProduct else { return }
            isPurchasing = true
            defer { isPurchasing = false }

            do {
                if let _ = try await storeManager.purchase(product) {
                    dismiss()
                }
            } catch {
                // Handle error
            }
        }
    } label: {
        HStack {
            if isPurchasing {
                ProgressView().tint(.white)
            } else {
                Text("Subscribe")
            }
        }
        .frame(maxWidth: .infinity)
        .padding()
        .background(selectedProduct != nil ? Color.blue : Color.gray)
        .foregroundStyle(.white)
        .cornerRadius(12)
    }
    .disabled(selectedProduct == nil || isPurchasing)
}
```

## Legal Text & Links (Required)

```swift
private var legalSection: some View {
    VStack(spacing: 8) {
        Text("Subscriptions automatically renew unless cancelled. By making a purchase you agree to our Terms of Service and Privacy Policy.")
            .font(.caption2)
            .foregroundStyle(.secondary)
            .multilineTextAlignment(.center)

        HStack(spacing: 12) {
            Button("Restore Purchases") {
                Task {
                    await storeManager.restorePurchases()
                }
            }
            .font(.caption)

            Text("•").foregroundStyle(.secondary)

            Link("Terms", destination: URL(string: "https://yourapp.com/terms")!)
                .font(.caption)

            Text("•").foregroundStyle(.secondary)

            Link("Privacy", destination: URL(string: "https://yourapp.com/privacy")!)
                .font(.caption)
        }
    }
}
```

## Comparison Table Layout

```swift
struct ComparisonRow: View {
    let feature: String
    let hasFree: Bool
    let hasPro: Bool

    var body: some View {
        HStack(spacing: 0) {
            Text(feature)
                .frame(maxWidth: .infinity, alignment: .leading)

            Image(systemName: hasFree ? "checkmark" : "minus")
                .foregroundStyle(hasFree ? .green : .gray)
                .frame(width: 80)

            Image(systemName: hasPro ? "checkmark" : "minus")
                .foregroundStyle(hasPro ? .blue : .gray)
                .frame(width: 80)
        }
        .padding(.vertical, 8)
    }
}
```

## Savings Badge

```swift
// Calculate and show savings percentage
private func savingsPercentage(for product: Product, weeklyPrice: Decimal) -> Int? {
    if product.displayName.lowercased().contains("month") {
        let weeklyEquivalent = weeklyPrice * Decimal(4.33)
        let savings = (weeklyEquivalent - product.price) / weeklyEquivalent
        return Int((savings as NSDecimalNumber).doubleValue * 100)
    } else if product.displayName.lowercased().contains("year") {
        let weeklyEquivalent = weeklyPrice * Decimal(52)
        let savings = (weeklyEquivalent - product.price) / weeklyEquivalent
        return Int((savings as NSDecimalNumber).doubleValue * 100)
    }
    return nil
}

// Usage in UI
if let savings = savingsPercentage {
    Text("SAVE \(savings)%")
        .font(.caption.bold())
        .foregroundStyle(.white)
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(Capsule().fill(Color.red))
}
```

## Displaying Free Trials and Intro Offers

```swift
// Check if product has trial
private func hasTrialOffer(_ product: Product) -> Bool {
    return product.subscription?.introductoryOffer != nil
}

// Get trial description
private func trialDescription(_ product: Product) -> String? {
    guard let introOffer = product.subscription?.introductoryOffer else { return nil }

    switch introOffer.paymentMode {
    case .freeTrial:
        let duration = introOffer.period.value
        let unit = introOffer.period.unit
        return "\(duration)-\(unit) free trial"
    case .payAsYouGo:
        return "\(introOffer.displayPrice) for \(introOffer.period.formatted())"
    case .payUpFront:
        return "\(introOffer.displayPrice) upfront"
    default:
        return nil
    }
}

// Display trial in subscription card
struct SubscriptionCardWithTrial: some View {
    let product: Product

    var body: some View {
        VStack(spacing: 8) {
            // Trial badge if available
            if product.hasIntroOffer {
                Text("FREE TRIAL")
                    .font(.caption.bold())
                    .foregroundStyle(.white)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(Capsule().fill(Color.green))
            }

            Text(product.displayName)
                .font(.headline)

            Text(product.displayPrice)
                .font(.title.bold())

            // Show trial details
            if let trialText = product.introOfferDescription {
                Text(trialText)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }

            // Show price after trial
            if product.hasIntroOffer {
                Text("then \(product.displayPrice)/\(product.periodDescription ?? "period")")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

// Update purchase button text based on trial
private var purchaseButtonText: String {
    guard let product = selectedProduct else { return "Continue" }

    if product.hasIntroOffer {
        return "Start Free Trial"
    } else {
        return "Subscribe Now"
    }
}
```

## Trial Eligibility Check (Optional)

```swift
// Check if user is eligible for intro offer
// Note: StoreKit doesn't provide this directly, but you can track it
private func checkTrialEligibility() async {
    // Users are eligible if they've never subscribed to this group before
    // You can track this with UserDefaults or backend
    let hasUsedTrial = UserDefaults.standard.bool(forKey: "hasUsedTrial_\(subscriptionGroupID)")

    if hasUsedTrial {
        // Don't show trial offer in UI
        // Or show "Subscribe" instead of "Start Free Trial"
    }
}
```

## Managing Existing Subscriptions

```swift
#if canImport(UIKit)
import UIKit
#endif

private func openManageSubscriptions() async {
    #if canImport(UIKit)
    if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene {
        do {
            try await AppStore.showManageSubscriptions(in: windowScene)
        } catch {
            // Handle error
        }
    }
    #endif
}
```

## Integration: Show Paywall Sheet

```swift
// In your main view
@State private var showPaywall = false

var body: some View {
    YourContentView()
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
}

// Trigger paywall
Button("Upgrade") {
    showPaywall = true
}
```

## Integration: Hard Paywall (Feature Gate)

```swift
var body: some View {
    if storeManager.isProUser {
        PremiumFeatureView()
    } else {
        PaywallView()
    }
}
```

## Integration: First Launch

```swift
.onAppear {
    if !UserDefaults.standard.bool(forKey: "hasSeenPaywall") {
        showPaywall = true
        UserDefaults.standard.set(true, forKey: "hasSeenPaywall")
    }
}
```
