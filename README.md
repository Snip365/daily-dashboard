# Personal Dashboard

## Run
    cd frontend && npm install && npm run dev
`npm run build` type-checks and writes `frontend/dist`.

## Status
- [x] 1 Foundation
- [x] 2 Launcher (IndexedDB)
- [x] 3 Notes
- [x] 4 Manga Tracker
- [x] 5 Monitoring
- [ ] 6 Deployment and testing

## Privacy
The manga list lives in your browser and in the `SOURCES` Actions secret, never in the repository.
`data/releases.json` is encrypted with the `PASSPHRASE` secret.

## Publish and monitor
1. Push to `main`. Settings > Pages > Source: **GitHub Actions**.
2. Settings > Secrets and variables > Actions: add `SOURCES` (contents of your exported list)
   and `PASSPHRASE` (16+ characters, long and random).
3. Actions > run **Check manga**. It then runs every six hours.
4. In the app's Manga Tracker, enter the passphrase once.

After adding or removing a series, **Export list** and update the `SOURCES` secret.
