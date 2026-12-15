# Dayfold

A mobile workout journal for one introductory week. Open the [web app](https://enochpage.github.io/health-tracker/) in Safari and choose Share → Add to Home Screen → Open as Web App. Open it once from the icon while online to load offline assets.

## Using the journal

Dayfold follows your device calendar. The weekday view defaults to Morning before 4 pm and Evening from 4 pm. Weekends have one flexible session. Use the week arrows to browse and Today to return. The introductory schedule repeats until you change it in `plan.js`. Each date has separate records.

Tap a movement to see instructions, a cue and a countdown. For repeated holds, tap Next side after each interval. Timers share one active countdown and never check off a movement. Times include transitions and rest. Shorter alternatives have separate checkmarks and share the session note. Each checkmark updates the summary above your notes. Tap the completion count to see which movements you finished and which are left. Copy note and the weekly journal include the selected version, count, percentage, both lists and any text you wrote. The percentage counts movements equally. Untouched workouts appear as “Not logged” and rest sessions have no score.

The journal saves the selected session title and movement lists in `completion` alongside your own `note`. Earlier entries without a summary use the current schedule to reconstruct it. Editing only your text preserves the saved lists. When automatic sync is enabled these fields are included in the public journal.

| Day | Morning | Evening or flexible daytime |
| --- | --- | --- |
| Monday | Mobility A, 10 min | Rest |
| Tuesday | Mobility B, 10 min | Strength A, 15 min |
| Wednesday | Rest | Optional walk, 15 min |
| Thursday | Mobility A, 10 min | Strength B, 15 min |
| Friday | Mobility B, 10 min | Rest |
| Saturday | Flexible | Full body, 20 min |
| Sunday | Flexible | Walk and stretch, 20 min |

The eight scheduled workouts total 110 minutes. The shortened movement selections and time allocations are estimates. For light resistance, choose an easy weight and leave several repetitions in reserve. Rest as needed. Stop if an exercise hurts. This is a tracker, not a clinical assessment.

## Data

Notes and progress are saved to this installation's browser storage. Opening in another browser, reinstalling or clearing site data may leave that copy unavailable. Journal → Copy week or Share lets you bring a report into a separate conversation.

**Public sync is optional.** Anyone can read [published entries](https://github.com/enochpage/dayfold-journal) and their Git history, even after edits. Only connect if you intend to publish all your notes and progress. Keep identifying and sensitive information out of public entries.

The owner can enable sync from Journal → GitHub sync. Use a [fine-grained token](https://github.com/settings/personal-access-tokens/new?name=Dayfold&target_name=enochpage&contents=write) limited to the data repository alone, with Contents read/write and a short expiration. Never paste it into chat, code or a journal entry. Open Dayfold from its Home Screen icon, enter the token there once, check the public sharing box, and tap Enable automatic sync. This includes existing entries. GitHub · Synced confirms the latest upload. Pending means the app will try again after connectivity returns or the app reopens. iOS may suspend uploads while the app is closed. If you need confirmation before leaving, wait for Synced.

The token is encrypted with a non-exportable Web Crypto key. Both are stored in IndexedDB on this device. Code running under the same web origin (including other projects on this GitHub Pages host) can still use that key. Only use a trusted device and a token limited to this journal. Disconnect removes the saved credential from this installation and leaves your journal intact. Revoke access on GitHub if you lose your device. Reconnect after expiration, revocation or clearing app storage.

The most recently edited session wins by device timestamp. Avoid editing the same session on multiple devices simultaneously. If a write conflicts, check the journal and retry. GitHub's Contents API supports this implementation up to a 1 MB journal.

Forks should change the repository in `sync.js`, the setup text in `index.html`, and these links. Do not share a token with other users.

## Development

No installation required. Serve this directory with `python3 -m http.server 5174 --bind 127.0.0.1` and open http://127.0.0.1:5174. Run `node --test` on Node 22+ for schedule, date and mocked sync checks. GitHub Pages serves the main branch from the root. The service worker caches the local application and artwork only.

Type uses [Fraunces](fonts/OFL.txt). General movement references include [NHS strength exercises](https://www.nhs.uk/live-well/exercise/strength-exercises/), [balance exercises](https://www.nhs.uk/live-well/exercise/balance-exercises/) and the [CDC talk test](https://www.cdc.gov/physical-activity/php/about/measuring-physical-activity-intensity.html).
