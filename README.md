# Business Command Center (Mobile)

A cross-platform mobile companion app built with **Expo**, **React Native**, **React Native Paper**, and **Firebase** for managing business investments, revenue, expenses, and equity on the go.

## Features
- **Firebase Authentication** — Email/password sign-in and account creation with persistent auth state via `@react-native-async-storage/async-storage`.
- **Dashboard Screen** — Overview of total business value and net profit with quick navigation cards.
- **Investments Screen** — Track individual investments and total portfolio value.
- **Finance Screen** — Log revenue and expense transactions with timestamps and live balance calculations.
- **Material Design Dark UI** — Built with React Native Paper and React Navigation (native stack).

## Tech Stack
- [Expo](https://expo.dev/) ~54 / React Native 0.81
- React 19
- React Navigation 7 (`@react-navigation/native-stack`)
- React Native Paper 5
- Firebase 12 (Authentication & Cloud services)
- AsyncStorage

## Getting Started

```bash
npm install
npx expo start
```

From the Expo CLI menu you can launch the app on Android, iOS, or Web:
- `npm run android`
- `npm run ios`
- `npm run web`

## Configuration
Update `src/config/firebase.js` with your own Firebase project settings if running against a separate Firebase instance. To enable Google Sign-In, supply your Google OAuth Client ID in `src/screens/LoginScreen.js`.

## Related Projects
- **Web Dashboard:** [business-app](https://github.com/AbdulBasit-16/business-app) — Next.js browser-based Command Center.
