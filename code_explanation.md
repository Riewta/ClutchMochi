# Code Explanation — Zoopernova Zoo System

---

## 1. Architecture: Clean Architecture (3 Layers)

Every feature under `features/` follows **Clean Architecture** with three strict layers:

```
domain/          ← Business logic — knows nothing about Firebase
  entities/      ← Pure data classes (BookingEntity, UserEntity)
  repositories/  ← Abstract interfaces (contracts)
  usecases/      ← One class per action: CreateBookingUseCase, LoginUseCase

data/            ← Talks to Firebase directly
  datasources/   ← Calls Firestore / Auth
  models/        ← DTOs: parse Firestore documents into Dart objects
  repositories/  ← Concrete implementations of domain interfaces

presentation/    ← UI + Riverpod providers
  screens/
  providers/
  widgets/
```

**Why separate layers?**
- `domain/` has zero Firebase imports → easy to unit-test, easy to swap backends
- Screens never call Firestore directly → everything flows through UseCase → Repository → DataSource

---

## 2. main.dart — App Startup

```dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized(); // required before any async work in main()
  usePathUrlStrategy();                      // Web URLs become /home instead of /#/home
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);

  FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
  PlatformDispatcher.instance.onError = (error, stack) {
    FirebaseCrashlytics.instance.recordError(error, stack, fatal: true); // catch all crashes
    return true;
  };

  await Hive.initFlutter();            // local cache
  await RemoteConfigService.init();    // fetch remote config from Firebase

  runApp(const ProviderScope(child: MyApp())); // ProviderScope is required for Riverpod
}
```

**Likely exam questions:**
- *Why call `WidgetsFlutterBinding.ensureInitialized()`?*  
  → The Flutter engine isn't ready yet when `main()` runs. Any `await` before `runApp` requires this call first.

- *What is `ProviderScope`?*  
  → It's Riverpod's dependency container. Every provider must live under a `ProviderScope` or it will throw at runtime.

---

## 3. Riverpod — State Management

Replaces `setState` entirely. Uses Riverpod 2.x with code generation.

### 3.1 `@Riverpod` provider

```dart
@Riverpod(keepAlive: true)
BookingRepository bookingRepository(Ref ref) =>
    BookingRepositoryImpl(ref.watch(bookingRemoteDataSourceProvider));
```

- `keepAlive: true` — provider stays alive for the entire app lifetime (never disposed)
- `ref.watch(...)` — injects a dependency; if that dependency changes, this provider rebuilds too

### 3.2 `BookingFormNotifier` — booking form state

```dart
@riverpod
class BookingFormNotifier extends _$BookingFormNotifier {
  @override
  BookingFormState build() {
    _loadPricing();              // fetch prices from Firestore on init
    return const BookingFormState();
  }

  void incrementAdult() =>
      state = state.copyWith(adultCount: state.adultCount + 1);

  void toggleAddOn(String addOnId) {
    final current = Set<String>.from(state.selectedAddOnIds);
    if (current.contains(addOnId)) {
      current.remove(addOnId);
    } else {
      current.add(addOnId);
    }
    state = state.copyWith(selectedAddOnIds: current);
  }
}
```

- **Always use `copyWith`** — Riverpod state must be immutable; mutating fields directly won't trigger a rebuild
- Assigning `state = state.copyWith(...)` is what notifies listeners and rebuilds the UI

### 3.3 Computed getters in `BookingFormState`

```dart
int get ticketTotal =>
    adultCount * adultPrice + kidCount * kidPrice + elderCount * elderPrice;

int get addOnTotal => loadedAddOns
    .where((a) => selectedAddOnIds.contains(a.id))
    .fold(0, (acc, a) => acc + a.calculatePrice(totalPeople));
```

Total price is computed on-the-fly from state — no risk of it going out of sync with the counts.

---

## 4. Repository Pattern

### Abstract interface (domain layer)
```dart
abstract class AuthRepository {
  Future<String?> login({required String email, required String password});
  Future<String?> register({...});
  Future<void> logout();
  Future<UserEntity?> getCurrentUser();
}
```

### Concrete implementation (data layer)
```dart
class AuthRepositoryImpl implements AuthRepository {
  const AuthRepositoryImpl(this._dataSource);
  final AuthRemoteDataSource _dataSource;

  @override
  Future<String?> login({required String email, required String password}) =>
      _dataSource.login(email, password);
}
```

**Why have an interface at all?**  
→ Tests can swap in a `MockAuthRepository` without touching Firebase. The domain layer only depends on the abstract type, never on the concrete one.

---

## 5. UseCase Pattern

```dart
class LoginUseCase {
  const LoginUseCase(this._repository);
  final AuthRepository _repository;

  Future<String?> call({required String email, required String password}) =>
      _repository.login(email: email, password: password);
}
```

- One class = one action (Login, Register, CreateBooking, DeleteBooking…)
- Defining `call()` lets you invoke it like a function: `await loginUseCase(email: ..., password: ...)`
- The screen doesn't know whether data comes from Firestore, a REST API, or a mock

---

## 6. DTO vs Entity

| | DTO (data layer) | Entity (domain layer) |
|---|---|---|
| Location | `data/models/` | `domain/entities/` |
| Purpose | Parse Firestore docs into Dart | Hold business data + logic |
| Knows Firebase? | ✅ uses `DocumentSnapshot`, `Timestamp` | ❌ zero Firebase imports |

### Example: `BookingDto.fromFirestore`

```dart
factory BookingDto.fromMap(String id, Map<String, dynamic> map) {
  // userId could be a DocumentReference or a plain String — handle both
  String resolvedUserId = '';
  final rawUserId = map['userId'];
  if (rawUserId is DocumentReference) {
    resolvedUserId = rawUserId.id;
  } else if (rawUserId is String) {
    resolvedUserId = rawUserId;
  }
  ...
}
```

Then `toEntity()` converts the DTO into an `Entity` to pass up to the domain/presentation layers.

---

## 7. Stream vs Future in Firestore

| | `Future` | `Stream` |
|---|---|---|
| Returns once | ✅ | ❌ |
| Real-time updates | ❌ | ✅ |
| Used for | `getBookingById`, `createBooking` | `watchBooking`, `getUpcomingBookings` |

```dart
// Stream — UI updates automatically when Firestore data changes
Stream<BookingDto?> watchBooking(String bookingId) {
  return _db
      .collection(_collection)
      .doc(bookingId)
      .snapshots()                          // ← .snapshots() returns a Stream
      .map((doc) => doc.exists ? BookingDto.fromFirestore(doc) : null);
}
```

Riverpod automatically wraps a `Stream<T>` return type into `AsyncValue<T>` for the UI.

---

## 8. GoRouter — Navigation + Guards

```dart
GoRoute(
  path: AppRoute.booking,
  builder: (context, state) => const UserAuthGuard(child: BookingScreen()),
),
GoRoute(
  path: AppRoute.adminAnimals,
  builder: (context, state) => const AdminGuard(child: AnimalAdminScreen()),
),
```

### `UserAuthGuard` — checks if user is logged in

```dart
@override
void initState() {
  super.initState();
  WidgetsBinding.instance.addPostFrameCallback((_) {
    if (FirebaseAuth.instance.currentUser == null) {
      context.go(AppRoute.login);  // not logged in → redirect to login
    }
  });
}
```

- `addPostFrameCallback` is needed because `context.go()` cannot be called during a build — it waits until the first frame is rendered before navigating.

### `AdminGuard` — checks admin permission

```dart
Future<bool> _isAdmin() async {
  final user = FirebaseAuth.instance.currentUser;
  if (user == null) return false;
  final doc = await FirebaseFirestore.instance
      .collection('user').doc(user.uid).get();
  final data = doc.data();
  return data != null && data['role'] == 'admin';
}
```

- Reads the `role` field from `user/{uid}` in Firestore
- If not admin → redirects to `adminLogin`

---

## 9. Firebase Auth — Register Flow

```dart
// Step 1: create the account in Firebase Auth
final credential = await _auth.createUserWithEmailAndPassword(
  email: email, password: password,
);
final user = credential.user;

// Step 2: use the UID as the Firestore document ID
await _firestore.collection('user').doc(user.uid).set(dto.toJson());
//                                      ^^^^^^^^
//                            Document ID = UID (never Auto-ID)
```

**Why must Document ID equal the UID?**  
→ Firestore Security Rules match on `{uid}` in the path:
```javascript
match /user/{uid} {
  allow read: if request.auth.uid == uid;  // only the owner can read their own doc
}
```
If Auto-ID were used, this match would never work.

---

## 10. Firestore Security Rules — Key Points

```javascript
function isAdmin() {
  return isLoggedIn() &&
    exists(/databases/$(database)/documents/admin/$(request.auth.uid));
}
```
- Checks whether a document with the user's UID exists in the `admin` collection — not a `role` field.

```javascript
match /booking/{id} {
  allow create: if isLoggedIn()
    && request.resource.data.date is timestamp
    && request.resource.data.date > request.time;  // booking date must be in the future
}
```
- This enforces the business rule at the database level — the client cannot bypass it.

---

## 11. Bugs in the Code (professor may ask)

### Bug 1 — `userId` stored as Reference instead of plain string

When **creating** a booking:
```dart
'userId': _db.collection('user').doc(booking.userId),  // ← DocumentReference
```

The project rules state:
> ❌ Never store `userId` as a Firestore Reference in `booking` — store as plain Auth UID string

This is inconsistent. It should be:
```dart
'userId': booking.userId,  // ← plain UID string
```
And the queries also filter by `userRef` (Reference), which only works as long as creation also uses a Reference — the two sides have to match, but the codebase rule says both should be strings.

### Bug 2 — `AdminGuard` checks wrong thing

`AdminGuard` reads `role == 'admin'` from the `user` collection:
```dart
return data != null && data['role'] == 'admin';
```

But the **Security Rules** check for a document in the separate `admin` collection:
```javascript
function isAdmin() {
  return exists(/databases/$(database)/documents/admin/$(request.auth.uid));
}
```

The client-side guard and the database rules use completely different logic, so it's possible to pass one and fail the other.
