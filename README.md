# Pastember

A phone app that shows how the past shaped today: one event for the date, the line that links it to now, and a picture to match. Built with Expo, so the same code runs on iPhone and Android.

## Try it on an iPhone from a Windows PC (free)

1. Make a free account at https://expo.dev/signup.
2. Install **Expo Go** from the App Store and sign in with that account.
3. On the PC, double-click `start-on-iphone.bat` and sign in with the same account when it asks.
4. Point the iPhone's camera at the square code. The phone and PC must be on the same Wi-Fi.

If the iPhone says "The request timed out", it can't reach the PC over the Wi-Fi. Close that window and use `start-on-iphone-any-network.bat` instead. It goes through an Expo tunnel, which gives the test app a public web address while it runs.

## Open it on the owner's iPhone without a PC (free)

`.github/workflows/iphone-preview.yml`, started by hand under Actions, publishes the app to the owner's Expo account. Expo Go opens it only for someone signed in to that account. It needs an Expo access token saved as the repository secret `EXPO_TOKEN`. The update service is added for that copy only: the real app never looks for updates.

## What works where

| | iPhone, free (Expo Go) | iPhone, paid Apple membership | Android |
|---|---|---|---|
| Today's card, stories | Yes | Yes | Yes |
| Share cards, your own dates, saved stories, "How we got here" | Yes | Yes | Yes |
| Lock screen notifications | Yes | Yes | Yes |
| Home Screen and Lock Screen widgets | No | Yes, not tried on a real iPhone yet | No |
| Change the lock screen wallpaper | No, Apple doesn't allow it | No | Yes, not built yet |

## Where things are

- `app.json`: the app's name (`name`, `slug`, `scheme`). `package.json` has its own copy, which users never see.
- `src/app`: the screens. `src/lib/schedule.ts` decides which event shows when: one a day since 24 December 2026.
- `src/lib/drawings`: the drawings made for one event each, named by date and year. `src/lib/draw.ts` has the parts and colour schemes they share. `src/lib/scenes.ts` adds the ones for 23 December to 6 January and one for each category, which is what an event without its own drawing gets. `standins-1.ts` to `standins-4.ts` hold the last 88 events, February to December, that used to share one; `swaps.ts` holds events that replaced another one later.
- `src/components/EventCard.tsx`: the front screen. The card and its story are one scrolling page that stops at both, which is why the story follows the finger. Every other page is a sheet that comes up from the bottom.
- `src/components/Living.tsx`: a drawing in up to six layers that shift as the phone tilts and drift gently when it's still. `src/data/layers.json` says which shapes go in which layer, `src/lib/motion.ts` reads the tilt (the gravity sensor, which needs no permission; nothing is stored or sent). Sad days stay calm (`src/lib/quiet.ts`, chosen by reading each day; decide for any event that replaces another), and Reduce Motion stops all of it.
- `src/components/Fall.tsx`: a trail as one long fall from today to its first step. With large text it becomes a plain scrolling page (`src/app/chain/[id].tsx`).
- `react-native-reanimated` and `react-native-worklets` are pinned to the versions inside Expo Go. Others crash there.
- `src/lib/shelf.tsx`: saved stories and the person's own dates, kept on the phone. The privacy policy describes both, so change them together.
- `src/app/share/[id].tsx`: makes the share card, 1080 x 1920. It uses the drawings and never the photos.
- `src/components/TrailStrip.tsx`: the trail at the foot of every front card. An event that is a step of a trail links to that one. Every other day takes the next trail in turn (`trailFor` in `schedule.ts`).
- `src/widgets/layouts.tsx`: how the widgets look. `src/components/WidgetFeeder.tsx` fills them with 30 days of events each time the app is open, with pictures for the nearest 10. `src/lib/widgets.ts` loads them only where they exist, so Expo Go still runs. Their names, sizes and identifiers are in `app.json`.
- `src/lib/notifications.ts`: iOS allows 64 waiting notifications, so the app queues 60 and tops them up each time it's opened. That lasts 60 days.
- `src/data`, `assets/pictures`: all built by the scripts below, so don't edit them by hand.

## Changing the content

| What | Change this | Then run |
|---|---|---|
| Events | the events file; `tools/featured.json` and `tools/written.py` for 23 December to 6 January; `tools/drawn.json` when an event gets its own drawing | `python3 tools/build_events.py STARTER_EVENTS.json --picks LAUNCH_PICKS.json --wording LAUNCH_PICKS_WORDING.json --text LAUNCH_TEXT.json --long LONG_STORIES.json --checks FACT_CHECKS_FOLDER`. New picks, wording and longer stories stay out until they have been checked |
| Trails ("How we got here", called chains in the code) | the chains file; `src/lib/drawings/chains.ts` and `trails.ts` for their drawings | `python3 tools/build_chains.py CHAINS.json`, after the events. `HELD` in that script lists trails whose new wording isn't approved yet: the app keeps the version it has |
| Drawings | `src/lib/drawings`, `src/lib/draw.ts`, `src/lib/scenes.ts` | `npm i --no-save esbuild playwright`, then `node tools/build_layers.mjs`. It opens every drawing in a browser and splits it into layers by depth. A test fails if this is forgotten |
| Photos | the pictures folder with `pictures.json` | `python3 tools/build_pictures.py PICTURES_DIR BAD_PHOTOS.json` (needs Pillow) |
| Privacy, terms, credits, "How we make Pastember", corrections | `docs/policies.md`, exported from the policies document | `python3 tools/build_pages.py` |
| List of software licences | nothing: rerun it when packages change | `node tools/build_licences.mjs`; its first lines say how |

## Checking events before launch

`.claude/agents/event-checker.md` is an agent that checks a batch of events: facts against independent sources, writing, photo licence and legal risk.

1. `python3 tools/check_events.py prepare LAUNCH-BATCH.json BATCH.json --photos PICTURES.json --rights PHOTO-RIGHTS.json`
2. Ask Claude Code to run the event-checker agent on `BATCH.json` and write its findings to `FINDINGS.json`
3. `python3 tools/check_events.py validate BATCH.json FINDINGS.json --sources SOURCES.json`, where SOURCES.json lists which websites we may cite
4. `python3 tools/check_events.py page FINDINGS.json REVIEW.json` makes the short form for the page Andy reads

Before opening any web page, the agent runs `python3 tools/check_events.py may-open SOURCES.json URL...` and opens only pages from sites we may cite. Give it one batch per run.

It only reports. A person still reads every event and decides. It is not legal advice.

## Checks

`npm test` and `npm run typecheck`.

## Before release

- Fill in the square brackets in the policies and rebuild the pages. The app shows a draft notice on a page until its brackets are gone. The wording still needs approval.
- The identifier `com.pastember.app` can be changed freely until the first upload to a store, and never after that.
- `eas.json` is ready for `eas build --profile production --platform ios`. That needs the paid Apple membership and an Expo account. Raise `buildNumber` (iPhone) and `versionCode` (Android) in `app.json` for every upload.
- The privacy answers in `app.json` (`privacyManifests`) are copied from the packages' own files. Check them again when packages change.
- The licence list covers the npm packages and the iPhone libraries inside React Native. The extra Android libraries (such as OkHttp and Fresco) still need adding before an Android release.
- The Machu Picchu photo (24 July) is in UK copyright until 31 December 2026. Leave it out of any public release before 1 January 2027.
- Widgets: register the app group `group.com.pastember.app` and the identifier `com.pastember.app.widgets` with Apple (EAS offers to do both on the first signed build), then try every size on a real iPhone, including tinted and clear Home Screens. Check the pictures appear and the day changes at midnight.
- Test the finished builds to confirm they send nothing.
- Most event dates rest on Wikipedia alone.
