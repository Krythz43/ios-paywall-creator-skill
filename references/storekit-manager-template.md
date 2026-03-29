# StoreKit Manager Core Functions Reference

This file contains essential StoreKit 2 implementation patterns extracted from working projects.

**IMPORTANT FOR CODE GENERATION:**
When generating code, replace ALL placeholder values (like "USER_PROVIDED_WEEKLY_ID" and "USER_PROVIDED_GROUP_ID") with the actual IDs the user provided from App Store Connect. The generated code should be copy-paste ready with no manual editing required.

## Transaction Observer Pattern

```swift
final class TransactionObserver {
    var updates: Task<Void, Never>? = nil

    init() {
        updates = newTransactionListenerTask()
    }

    deinit {
        updates?.cancel()
    }

    private func newTransactionListenerTask() -> Task<Void, Never> {
        Task(priority: .background) {
            for await verificationResult in Transaction.updates {
                await self.handle(updatedTransaction: verificationResult)
            }
        }
    }

    private func handle(updatedTransaction verificationResult: VerificationResult<Transaction>) async {
        guard case .verified(let transaction) = verificationResult else {
            debugPrint("[TRANSACTION OBSERVER] Ignoring unverified transaction")
            return
        }

        if let revocationDate = transaction.revocationDate {
            await handleRevokedTransaction(transaction)
        } else if let expirationDate = transaction.expirationDate, expirationDate < Date() {
            await handleExpiredTransaction(transaction)
        } else if transaction.isUpgraded {
            return
        } else {
            await handleActiveTransaction(transaction)
        }
    }

    private func handleRevokedTransaction(_ transaction: Transaction) async {
        await MainActor.run {
            Task {
                await StoreKitManager.shared.checkPurchasedProducts()
            }
        }
    }

    private func handleExpiredTransaction(_ transaction: Transaction) async {
        await MainActor.run {
            Task {
                await StoreKitManager.shared.checkPurchasedProducts()
            }
        }
    }

    private func handleActiveTransaction(_ transaction: Transaction) async {
        await MainActor.run {
            Task {
                await StoreKitManager.shared.checkPurchasedProducts()
            }
        }
    }
}
```

## StoreKit Manager Core

```swift
@MainActor
@Observable
class StoreKitManager {
    static let shared = StoreKitManager()

    // Product identifiers - REPLACE WITH USER'S ACTUAL IDs
    private let weeklySubscriptionID = "USER_PROVIDED_WEEKLY_ID"
    private let monthlySubscriptionID = "USER_PROVIDED_MONTHLY_ID"
    private let yearlySubscriptionID = "USER_PROVIDED_YEARLY_ID"

    // Subscription group ID - REPLACE WITH USER'S ACTUAL GROUP ID
    let subscriptionGroupID = "USER_PROVIDED_GROUP_ID"

    var availableProducts: [Product] = []
    var purchasedProducts: Set<String> = []
    var isLoading = false
    var errorMessage: String?

    private var transactionObserver: TransactionObserver?

    private init() {
        transactionObserver = TransactionObserver()
    }

    func configure() {
        Task {
            do {
                try await loadProducts()
            } catch {
                errorMessage = error.localizedDescription
            }
        }
    }
}
```

## Load Products

```swift
func loadProducts() async throws {
    isLoading = true
    errorMessage = nil

    do {
        availableProducts = try await Product.products(for: [
            weeklySubscriptionID,
            monthlySubscriptionID,
            yearlySubscriptionID
        ])

        await checkPurchasedProducts()

    } catch {
        errorMessage = "Failed to load subscription options. Please try again."
        isLoading = false
        throw error
    }

    isLoading = false
}
```

## Purchase Flow

```swift
func purchase(_ product: Product) async throws -> Transaction? {
    let result = try await product.purchase()

    switch result {
    case .success(let verification):
        let transaction = try checkVerified(verification)
        await processPurchase(transaction)
        await transaction.finish()
        return transaction

    case .userCancelled:
        return nil

    case .pending:
        return nil

    @unknown default:
        return nil
    }
}

private func checkVerified<T>(_ result: VerificationResult<T>) throws -> T {
    switch result {
    case .unverified:
        throw StoreError.failedVerification
    case .verified(let safe):
        return safe
    }
}

private func processPurchase(_ transaction: Transaction) async {
    purchasedProducts.insert(transaction.productID)

    // Add custom logic here:
    // - Reset usage counters
    // - Update backend
    // - Track analytics
}
```

## Check Current Entitlements

```swift
func checkPurchasedProducts() async {
    var activeProducts: Set<String> = []

    for await result in Transaction.currentEntitlements {
        do {
            let transaction = try checkVerified(result)
            activeProducts.insert(transaction.productID)
        } catch {
            debugPrint("[STOREKIT] Failed to verify entitlement: \(error)")
        }
    }

    purchasedProducts = activeProducts
}
```

## Restore Purchases

```swift
func restorePurchases() async {
    try? await AppStore.sync()
    await checkPurchasedProducts()
}
```

## Subscription Status Check

```swift
var isProUser: Bool {
    return purchasedProducts.contains(weeklySubscriptionID) ||
           purchasedProducts.contains(monthlySubscriptionID) ||
           purchasedProducts.contains(yearlySubscriptionID)
}
```

## Product Helper Methods

```swift
var subscriptionProducts: [Product] {
    return availableProducts.filter { product in
        product.id == weeklySubscriptionID ||
        product.id == monthlySubscriptionID ||
        product.id == yearlySubscriptionID
    }.sorted { $0.price < $1.price }
}

func getWeeklyProduct() -> Product? {
    return availableProducts.first { $0.id == weeklySubscriptionID }
}

func getMonthlyProduct() -> Product? {
    return availableProducts.first { $0.id == monthlySubscriptionID }
}

func getYearlyProduct() -> Product? {
    return availableProducts.first { $0.id == yearlySubscriptionID }
}
```

## Errors

```swift
enum StoreError: Error, LocalizedError {
    case failedVerification
    case missingProducts
    case purchaseFailed

    var errorDescription: String? {
        switch self {
        case .failedVerification:
            return "Failed to verify purchase with App Store"
        case .missingProducts:
            return "Subscription options are not available"
        case .purchaseFailed:
            return "Purchase could not be completed"
        }
    }
}
```

## Product Extensions

```swift
extension Product {
    var localizedPrice: String {
        return priceFormatStyle.format(price)
    }

    var periodDescription: String? {
        guard let subscription = subscription else { return nil }

        let unit = subscription.subscriptionPeriod.unit
        let value = subscription.subscriptionPeriod.value

        switch unit {
        case .day:
            return value == 7 ? "week" : "\(value) days"
        case .week:
            return value == 1 ? "week" : "\(value) weeks"
        case .month:
            return value == 1 ? "month" : "\(value) months"
        case .year:
            return value == 1 ? "year" : "\(value) years"
        @unknown default:
            return nil
        }
    }

    var hasIntroOffer: Bool {
        return subscription?.introductoryOffer != nil
    }

    var introOfferDescription: String? {
        guard let introOffer = subscription?.introductoryOffer else { return nil }

        switch introOffer.paymentMode {
        case .freeTrial:
            return "\(introOffer.period.value) \(introOffer.period.unit) free trial"
        case .payAsYouGo:
            return "\(introOffer.displayPrice) for \(introOffer.period.value) \(introOffer.period.unit)"
        case .payUpFront:
            return "\(introOffer.displayPrice) upfront"
        default:
            return nil
        }
    }
}
```

## For Consumable IAP

```swift
// Add to product identifiers - REPLACE WITH USER'S ACTUAL IAP ID
private let tokensProductID = "USER_PROVIDED_IAP_ID"

// In loadProducts, add to array:
// tokensProductID

// In processPurchase:
private func processPurchase(_ transaction: Transaction) async {
    purchasedProducts.insert(transaction.productID)

    if transaction.productID == tokensProductID {
        await handleConsumablePurchase(transaction)
    }
}

private func handleConsumablePurchase(_ transaction: Transaction) async {
    // Add tokens to user's balance
    // This should be tracked on backend or locally
    // Example: UserDefaults or API call
}

// Get consumable product
func getTokensProduct() -> Product? {
    return availableProducts.first { $0.id == tokensProductID }
}
```

## For Multiple Subscription Tiers

```swift
// Example: Basic and Premium tiers - REPLACE WITH USER'S ACTUAL IDs
private let basicWeeklyID = "USER_PROVIDED_BASIC_WEEKLY_ID"
private let basicMonthlyID = "USER_PROVIDED_BASIC_MONTHLY_ID"
private let premiumWeeklyID = "USER_PROVIDED_PREMIUM_WEEKLY_ID"
private let premiumMonthlyID = "USER_PROVIDED_PREMIUM_MONTHLY_ID"

var isBasicUser: Bool {
    return purchasedProducts.contains(basicWeeklyID) ||
           purchasedProducts.contains(basicMonthlyID)
}

var isPremiumUser: Bool {
    return purchasedProducts.contains(premiumWeeklyID) ||
           purchasedProducts.contains(premiumMonthlyID)
}

var isProUser: Bool {
    return isBasicUser || isPremiumUser
}
```

## Backend Sync (Optional)

```swift
private func processPurchase(_ transaction: Transaction) async {
    purchasedProducts.insert(transaction.productID)

    // Sync with backend server
    await syncWithBackend(transaction)
}

private func syncWithBackend(_ transaction: Transaction) async {
    // Send transaction info to your server
    // Example:
    // await APIClient.shared.validateReceipt(transactionID: transaction.id)

    // Or update user type:
    // await APIClient.shared.updateUserType(to: "premium")
}
```
