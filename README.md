# Pastember

A phone app that shows how the past shaped today: one event for the date, the line that links it to now, and a picture to match. Built with Expo, so the same code runs on iPhone and Android.

## Try it on an iPhone from a Windows PC (free)

1. Make a free account at https://expo.dev/signup.
2. Install **Expo Go** from the App Store and sign in with that account.
3. On the PC, double-click `start-on-iphone.bat` and sign in with the same account when it asks.
4. Point the iPhone's camera at the square code. The phone and PC must be on the same Wi-Fi.

If the iPhone says "The request timed out", it can't reach the PC over the Wi-Fi. Close that window and use `start-on-iphone-any-network.bat` instead. It goes through an Expo tunnel, which gives the test app a public web address while it runs.

## What works where

| | iPhone, free (Expo Go) | iPhone, paid Apple membership | Android |
|---|---|---|---|
| Today's card, stories, pace | Yes | Yes | Yes |
| Lock screen notifications | Yes | Yes | Yes |
| Lock screen widget | No | Yes, not built yet | No |
| Change the lock screen wallpaper | No, Apple doesn't allow it | No | Yes, not built yet |

## Where things are

- `app.json`: the app's name (`name`, `slug`, `scheme`). `package.json` has its own copy, which users never see.
- `src/app`: the three screens. `src/lib/schedule.ts` decides which event shows when.
- `src/lib/scenes.ts`: every drawing. Each event from 23 December to 6 January has its own; the others use one for their category for now.
- `src/lib/notifications.ts`: iOS allows 64 waiting notifications, so the app queues 60 and tops them up each time it's opened. That lasts 60 days at one a day, 20 days at three a day and about 4 days at every hour.
- `src/data/events.json`: made by `tools/build_events.py`; don't edit it by hand. Its header says where each kind of event comes from.
- `assets/pictures` and `src/data/pictures.ts`: the real photos on the story pages, with their credits. Made by `tools/build_pictures.py`.

## Checks

`npm test` and `npm run typecheck`.

## Before release

- Check the wording and facts of every event with a `lead` or `today` line.
- Events without a `lead` are plain Wikipedia text under CC BY-SA 4.0. Keep the credit on the story page.
- Set the iOS bundle identifier and the Android package.
