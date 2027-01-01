# Turning the rooms on (Firebase, free "Spark" plan, no card)

1. Open https://console.firebase.google.com and sign in with your Google account.
2. Press **Create a project**. Name it `ala-meen`. Switch Google Analytics **off**. Stay on the free **Spark** plan.
3. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.**
4. Still in Authentication: **Settings → Authorized domains → Add domain** → `merlin7o7.github.io`.
5. **Build → Realtime Database → Create Database.** Pick the location nearest you. Choose **Start in locked mode**.
6. In Realtime Database open the **Rules** tab, delete what is there, paste everything from `database.rules.json`, press **Publish**.
7. **Project settings (gear) → Your apps → Web `</>`** → give it a nickname → **Register app** (no Hosting).
8. Copy the block that starts with `const firebaseConfig = {` and paste it in the chat. It must contain `databaseURL`.

That block is public by design. Never send a password, a "service account" file or a "private key".

## Limits of the free plan

- 100 devices connected at the same moment (TVs and phones together): about 4 full rooms of 20, or 10 rooms of 8.
- 1 GB stored, about 10 GB downloaded a month. This game uses very little of either.
- 100 new phones an hour from the same Wi-Fi.
- No automatic server clean-up on this plan: rooms older than 24 hours are deleted the next time any TV creates a room.
