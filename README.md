# TravelSphere
A cross-platform travel and country discovery mobile application with personalised travel notes, photos and favourites, built using React Native and Expo.

## Country data

Country discovery uses the public `countries.dev` API through RTK Query:

`GET https://countries.dev/countries?fields=name,alpha3Code,capital,region,flags,population`

The API returns real country data without an API key. The originally specified REST Countries v3.1 endpoint now returns a deprecation error with no country data, so it was replaced with the verified `countries.dev` endpoint. Its `alpha3Code` field is used as the country identifier when opening Country Details.

## Quality checks

Run the Jest unit and component tests with `npm test`. TypeScript, lint, and Expo compatibility checks can be run with `npx tsc --noEmit`, `npx expo lint`, and `npx expo-doctor`.
