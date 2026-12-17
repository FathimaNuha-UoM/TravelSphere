# AI Usage Disclosure

## Tools used

The project brief identifies **ChatGPT** and **GitHub Copilot in VS Code** as AI tools used during development. Copilot assistance was used through the VS Code coding workflow.

## How AI assisted

AI assistance supported:

- Breaking the work into phases and mapping requirements to features and files.
- Implementing and refining React Native/Expo screens, feature services, typed navigation, Redux state, and persistence.
- Diagnosing TypeScript, lint, navigation, and Jest failures from tool output.
- Creating unit/component tests and checking the recorded behavior with Jest, TypeScript, ESLint, and Expo Doctor.
- Drafting project documentation from the implemented source and configuration.

AI-generated code and suggestions were treated as drafts and checked against the repository, SDK documentation, and test/build output.

## Project-history examples of corrections and refinements

> **Author confirmation required:** The repository and development history support the examples below, but cannot establish which changes you personally made or approved. Confirm that these examples match your own workflow and edit them into your own account before submission if your course requires first-person reflection.

1. **Country API provider:** The original feature request specified REST Countries v3.1. Project documentation records that the endpoint returned a deprecation error without country data. The implementation was changed to Countries.dev after verification, and the code now uses its `alpha3Code` field as the country identifier.
2. **Nested navigation route:** A duplicate nested `Discover` screen-name warning was addressed by renaming the stack's home route to `DiscoverHome`, while keeping the bottom-tab label `Discover`. This separates the nested route identity from the visible tab name.
3. **Expo ImagePicker typing and error handling:** The Phase 8 implementation was adjusted to use the SDK-typed `ImagePickerOptions` shape after TypeScript surfaced a `mediaTypes` type mismatch. Permission denials, settings redirection, cancelled selection, and unavailable saved images were also handled explicitly.
4. **Jest/React Native test setup:** Initial test runs exposed ESM/native-module loading issues in Jest. The setup was refined with the Expo Jest preset, an Immer transform exception, and focused mocks for AsyncStorage, the picker, and icon rendering. The permission test expectation was also updated when a denied permission result correctly exposed the Open Settings action.

## Verification recorded

The recorded checks for the current implementation were:

- `npm test` — 14 suites passed; 37 tests passed, 0 failed.
- `npx tsc --noEmit` — passed.
- `npx expo lint` — passed with no warnings or errors.
- `npx expo-doctor` — 20/20 checks passed.

The automated tests mock external storage and native permission/image-picker interactions. They do not prove that the app has been manually exercised on a physical device or that live external APIs are continuously available. **Confirm whether you personally ran device-level checks before describing them as your own work.**
