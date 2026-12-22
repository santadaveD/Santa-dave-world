# Santa Dave's World (SDTS001)

## Setup
1. Firebase console: create a project and a web app. Enable Authentication > Anonymous. Create a Firestore database.
2. Copy `.env.local.example` to `.env.local` and fill in the web app values.
3. `npm install -g firebase-tools && firebase login && firebase deploy --only firestore --project YOUR_ID`
4. `npm install && npm run dev`

## Go live
Push to a GitHub repo named `santa-daves-world`, import it in Vercel, add the four variables, deploy.
Then add the Vercel domain under Authentication > Settings > Authorised domains.

## Approve wishes
Firestore console > wishes > set `status` from `pending` to `approved`.

## Test before sharing
Send a wish, approve it, like it, reload (count stays), share to WhatsApp.

## Not built yet
Secret corner, shout-outs, card studio, birthday wall, reports, admin dashboard, analytics,
campaign controls, App Check, Cloud Functions, Tailwind/shadcn.
