# TravelSphere

TravelSphere is a cross-platform travel and country discovery mobile application built with React Native, Expo, and TypeScript. It helps travelers explore real country data, save favourite destinations, and keep personal notes and photos in a device-local travel journal.

## Problem statement

Travelers often discover destinations across multiple services, but have no simple place in the same app to explore country information, keep a personal shortlist, and remember their own travel ideas. TravelSphere brings country discovery and private, country-linked memories together in one mobile experience.

## Objectives

- Provide searchable, region-filtered country discovery using live country data.
- Show useful country details without inventing unavailable information.
- Let authenticated users keep favourites and personal travel-journal entries.
- Persist user data locally and keep authentication tokens in secure storage.
- Provide clear loading, empty, retry, permission, and storage-error feedback.

## Main features

- Login and registration screens with client-side validation.
- Discover screen with alphabetical country cards, name/capital search, region filters, and pull-to-refresh.
- Country details with the country flag, capital, population, region, subregion, area, currencies, languages, and country code when supplied by the API.
- User-scoped favourites with saved country summaries, duplicate-ID protection, and an empty state that links back to discovery.
- Profile screen with the signed-in user's name and email and a logout action.
- Persistent light and dark appearance modes, with a profile toggle and theme-aware navigation and status bar.
- Travel Journal entries for favourite countries, with a 500-character note limit and one saved photo per entry.
- Camera capture and gallery selection, photo preview/replacement/removal, permission prompts, and a settings shortcut when permission cannot be requested again.
- Country flags prefer the API PNG image, retry with its SVG image when the PNG fails, and show the API country code if neither image can be displayed.

### Personal Notes & Photos twist

Each authenticated user can attach a note, a photo, or both to a favourite country. A journal entry is associated with the user's ID and the country's unique `alpha3Code`. The entry metadata and persistent photo URI are stored locally; photo bytes are copied into the app's document directory rather than placed in Redux or AsyncStorage.

## Technology stack

| Area | Technology |
| --- | --- |
| Mobile application | React Native 0.88, Expo SDK 58, React 19 |
| Language | TypeScript |
| Navigation | React Navigation 7 (native stack and bottom tabs) |
| State and API cache | Redux Toolkit and RTK Query |
| Authentication token storage | Expo SecureStore |
| Local favourites and journal metadata | AsyncStorage |
| Persistent journal photos and selection | Expo FileSystem and Expo ImagePicker |
| Icons and country SVG flags | Feather via `@expo/vector-icons`; `react-native-svg` |
| Tests | Jest, `jest-expo`, and React Native Testing Library |
| Linting | ESLint with `eslint-config-expo` |

## Architecture overview

`App.tsx` provides the Redux store and safe-area context, then renders `RootNavigator`. The root navigator restores authentication, hydrates the saved theme, and hydrates the signed-in user's favourites and journal before displaying the application tabs.

The authentication navigator contains Login and Registration. Authenticated users get bottom tabs for Discover, Favourites, and Profile. Discover owns a native stack with `DiscoverHome`, `CountryDetails`, and `TravelJournal`; navigation carries typed country IDs rather than whole country objects.

Feature code is grouped under `src/features`. Screens, API services, validation, Redux state, selectors, and persistence services are colocated by feature. Shared UI components and design tokens live outside the feature folders.

```text
src/
  components/          Shared buttons, cards, inputs, screen and UI states
  theme/               Light/dark color, typography, spacing, Redux state, and AsyncStorage
  navigation/          Auth, tab, and Discover stack navigators and route types
  features/
    auth/              Login, registration, auth API, validation, Redux, SecureStore
    countries/         Country API, discovery/details screens, filters and country types
    favourites/        Favourite state, selectors, summaries, and AsyncStorage
    journal/           Journal screen, validation, Redux, AsyncStorage, image services
    profile/           Authenticated profile and logout screen
```

## Installation and setup

Requirements: Node.js/npm and the Expo Go application on a compatible iOS or Android device.

```bash
npm ci
npx expo start
```

Open Expo Go and scan the QR code printed by Expo. The development server can also target an available simulator/emulator:

```bash
npx expo start --android
npx expo start --ios
```

The iOS simulator command requires macOS and an installed iOS simulator. Device camera/gallery permission prompts should be checked on a device or emulator; Jest mocks those native interactions.

## Authentication

The login screen displays a public DummyJSON demo account for testing:

- **Username:** `emilys`
- **Password:** `emilyspass`

Login uses `POST https://dummyjson.com/auth/login`. Registration uses `POST https://dummyjson.com/users/add` to demonstrate the registration flow. DummyJSON simulates the response; registration does **not** create a permanent account. After registration, sign in with an existing DummyJSON demo user.

Authentication tokens are stored with Expo SecureStore on native platforms. The web fallback holds tokens in memory only and does not persist them across a page reload.

## Country data provider

Country discovery uses **Countries.dev** through RTK Query:

- List: `GET https://countries.dev/countries?fields=name,alpha3Code,capital,region,flags,population`
- Details: `GET https://countries.dev/alpha/{countryId}?fields=name,alpha3Code,capital,region,subregion,population,area,currencies,languages,flags`

The original REST Countries v3.1 endpoint returned a deprecation error without country data during project verification. The implementation therefore uses the working Countries.dev provider; its `alpha3Code` is the country identifier used in typed navigation and persisted favourites/journal entries. The API is public and does not require an application API key.

## State and persistence

- **Redux Toolkit** stores authentication, favourites, journal entries, and API cache state. Serializable-state checking remains enabled.
- **RTK Query** performs login/current-user/registration and country requests, and caches country responses.
- **Theme preferences** are stored as the `light` or `dark` value at `@travelsphere/theme/v1` in AsyncStorage. Redux hydrates this value during startup; light mode is used if no valid preference is stored. Theme tokens are centralized and shared by screens, reusable components, navigation, and the status bar.
- **Expo SecureStore** stores native authentication tokens. Tokens are not written to AsyncStorage.
- **AsyncStorage** stores versioned favourites and journal metadata using user-scoped keys. Favourite summaries are retained so the Favourites screen can display saved countries without refetching the whole country list.
- **Expo FileSystem** copies selected images from temporary picker locations into the application's document directory. AsyncStorage keeps only the persistent URI and note metadata; Redux and AsyncStorage do not hold image bytes or Base64.
- Replacing/deleting a photo queues cleanup with the journal record so failed file removals can be retried. Missing photo files show a fallback message instead of crashing.

## Camera and gallery permissions

The Expo ImagePicker configuration in `app.json` explains why camera and photo-library access are requested; microphone access is disabled. Permissions are checked/requested when the user chooses the corresponding photo action. A denial displays an explanation, and when the system will not ask again the prompt offers an Open Settings action. Cancelling selection is treated as no selection.

## Testing and quality checks

Run the unit and component tests:

```bash
npm test
```

Run the project checks:

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

**Phase 9 baseline:** 14 Jest suites passed (37 tests); TypeScript and ESLint passed; Expo Doctor reported 20/20 checks passed at that phase.

**Phase 11 verification:** 18 Jest suites passed (46 tests, 0 failed); `npx tsc --noEmit` passed; `npm run lint` passed. Expo Doctor was not run for Phase 11 because permission to execute the command was declined. The additional tests cover light/dark preference restoration, persistence and storage errors, country flag source fallback ordering, favourite flag URL retention, and WCAG AA text contrast for both palettes.

Tests cover login/registration validation, auth error and session state, country search/region filtering and API error messages, missing country information, favourite add/remove and duplicate handling, journal note validation/state/persistence, storage failures, denied/cancelled photo selection, missing-photo fallback, and shared loading/error/retry/empty UI states. External storage and native image-picker behavior are mocked. These results do not replace manual end-to-end testing against live services or on a physical device.

## Key decisions

1. **Use Countries.dev instead of REST Countries v3.1.** The requested REST Countries endpoint returned a deprecation error during verification. The working provider supplies the country fields required by discovery and details and exposes `alpha3Code`.
2. **Keep authentication and user data in separate storage layers.** Tokens use SecureStore; favourites and journal metadata use per-user AsyncStorage records. This avoids placing auth tokens in AsyncStorage and keeps Redux state serializable.
3. **Persist photo files, not image payloads.** Picked photos are copied to the app's document directory and only their local URI is saved with the journal metadata, avoiding large Base64/image values in app state and storage.
4. **Use typed nested navigation with distinct route names.** Country routes receive country IDs. The nested Discover home route is `DiscoverHome`, distinct from the visible `Discover` tab name, preventing the previously reported duplicate-name warning.
5. **Keep API work in RTK Query.** RTK Query provides request state and response caching in the same Redux store used by the app's other features.
6. **Keep theme choice small and local.** A serializable Redux mode value is persisted in AsyncStorage, and centralized semantic color tokens keep light/dark contrast consistent without changing authentication or country data.
7. **Use the provider's actual flag assets.** A failed PNG falls back to the same API response's SVG; if both fail, the country code is shown instead of substituting an unrelated flag.

## Screenshots

Add the corresponding PNG files to `docs/screenshots/` before submission. The paths below are the expected filenames; screenshot assets are not generated or included yet.

- Login: [docs/screenshots/login.png](docs/screenshots/login.png)
- Home / Discover: [docs/screenshots/home.png](docs/screenshots/home.png)
- Country Details: [docs/screenshots/country-details.png](docs/screenshots/country-details.png)
- Favourites: [docs/screenshots/favourites.png](docs/screenshots/favourites.png)
- Personal Notes & Photos / Travel Journal: [docs/screenshots/travel-journal.png](docs/screenshots/travel-journal.png)

## Known limitations

- DummyJSON registration is simulated; new accounts are not permanent.
- Authentication depends on DummyJSON and country discovery/details depend on Countries.dev and an internet connection. The country cache is not an offline database.
- Favourites, notes, and photos are local to the app installation; there is no cloud synchronization or backup. Removing the app may remove local journal files and metadata.
- Camera/gallery permissions and real-device navigation have not been verified by the automated Jest suite; test these on a device/emulator before release.
- Screenshot files still need to be captured and added at the paths above.
- The last dependency installation reported 22 moderate npm audit advisories. This phase did not perform dependency vulnerability remediation; review current advisories with `npm audit` before production distribution.
