# Dosti App

A friend-finding social app built with Expo (React Native) and Firebase.

Features:
- Email/password sign-up & sign-in (Firebase Auth, persisted with AsyncStorage)
- Profile onboarding (name, age, city, bio, interests)
- Discover other users and Connect / Skip
- Mutual likes become matches
- Real-time 1:1 chat per match (Firestore)
- Edit profile + sign out

## 1. Install dependencies

This machine's npm is pointed at JFrog Artifactory and the saved token is stale, so
`npm install` failed during scaffolding. Refresh it first:

```bash
# Option A — re-login to JFrog (recommended for corp setup)
npm logout --registry=https://infyartifactory.jfrog.io/artifactory/api/npm/npm/
npm login  --registry=https://infyartifactory.jfrog.io/artifactory/api/npm/npm/

# Option B — temporarily use public npm
npm install --registry=https://registry.npmjs.org/
```

Then:

```bash
cd DostiApp
npm install
```

## 2. Create a Firebase project

1. Go to https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Sign-in method**: enable **Email/Password**.
3. **Build → Firestore Database → Create database** (start in **test mode** for now).
4. **Project settings → General → Your apps → Web** (`</>` icon) → register app → copy the config.
5. Paste the config object into `src/lib/firebase.js`, replacing the `REPLACE_ME` values.

### Suggested Firestore rules (for development)

Open **Firestore → Rules** and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Profiles: anyone signed in can read; only owner can write.
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }

    // Likes: only the sender can create/read their own sent likes.
    match /likes/{senderUid}/sent/{recipientUid} {
      allow read, write: if request.auth != null && request.auth.uid == senderUid;
    }
    // Allow reading another user's sent like only when checking mutual.
    // Simpler dev rule: any signed-in user can read likes (tighten later).
    match /likes/{senderUid}/sent/{recipientUid} {
      allow read: if request.auth != null;
    }

    // Matches: members of the match can read; either member can create/update.
    match /matches/{matchId} {
      allow read, write: if request.auth != null
        && (request.auth.uid in resource.data.users
          || request.auth.uid in request.resource.data.users);

      match /messages/{messageId} {
        allow read, create: if request.auth != null
          && request.auth.uid in get(/databases/$(database)/documents/matches/$(matchId)).data.users;
      }
    }
  }
}
```

> These rules are good enough for a dev MVP. For production, harden them further
> (validate fields, restrict like reads, etc.).

## 3. Run

```bash
npm start
```

Then either:
- Press `i` for iOS simulator (requires Xcode), or
- Press `a` for Android emulator, or
- Scan the QR with the **Expo Go** app on your phone.

## 4. Try it out

Create two accounts on two devices/simulators. Each fills out an onboarding
profile. From either account's **Discover** tab, tap **Connect** on the other.
When both have connected, a match is created and you can chat in **Chats**.

## Project layout

```
DostiApp/
├── App.js                # Root: providers + navigation
├── index.js              # Expo entry
├── app.json              # Expo config
├── package.json
├── src/
│   ├── lib/
│   │   ├── firebase.js   # Firebase init (PASTE CONFIG HERE)
│   │   ├── theme.js      # Colors, spacing, radii
│   │   └── matches.js    # matchIdFor helper
│   ├── context/
│   │   └── AuthContext.js
│   ├── navigation/
│   │   ├── RootNavigator.js
│   │   └── MainTabs.js
│   └── screens/
│       ├── LoginScreen.js
│       ├── SignupScreen.js
│       ├── OnboardingScreen.js
│       ├── DiscoverScreen.js
│       ├── ConnectionsScreen.js
│       ├── ChatsListScreen.js
│       ├── ChatScreen.js
│       ├── UserDetailScreen.js
│       └── ProfileScreen.js
└── assets/               # Add icon.png, splash.png, etc. (Expo defaults work too)
```

## Notes & next steps

- **No app icons yet.** Either drop your own `icon.png` / `splash.png` into
  `assets/`, or remove the `icon` / `splash` keys from `app.json` to use Expo defaults.
- **Photos**: profile photos aren't wired up yet — add `expo-image-picker` + Firebase
  Storage when ready.
- **Push notifications**: add `expo-notifications` and store device tokens in `users/`.
- **Discovery filters**: filter by city/interests/age. The current Discover loads
  everyone (fine for an MVP; paginate when the user base grows).
- **Block/report**: not implemented — required before launch.
