# Engineering notes

TeamDesk Starter is a public showcase of techniques developed while building and maintaining a series of small employee portals. The public-interest goal is to make a staff-portal starter freely available to small businesses, charities and schools with limited technical capacity. The earlier projects supplied lessons about mobile layouts, configuration, mail state, offline behavior and release checks. This repository is a new implementation with an original interface and a fictional company.

## Project history in this repository

| Stage | What changed | Why it matters |
| --- | --- | --- |
| Product scope | Narrowed a larger workplace suite into home, inbox, tasks, calendar, people and resources | A small team can present common employee workflows from one URL |
| Configuration | Moved company branding, local time zone, people and sample content into one JavaScript object | A new company can replace data without modifying navigation or rendering |
| Inbox | Separated received messages, read state, replies and sent records | Reading does not rewrite a message. A reviewer can see the reply both in the original thread and in Sent |
| Calendar and tasks | Added local dates, week navigation and persisted user-created items | New events keep the date selected in the form. Tasks keep their completion state |
| Mobile shell | Added five reachable navigation tabs, responsive panels, native dialogs and bottom clearance | The same workflow works on a phone viewport and a desktop |
| Deployment | Added a public showcase, runnable static app and repeatable acceptance checks | Reviewers can try the project before deciding whether to inspect or reuse the source |

## Earlier problems that informed the starter

### Preserving received mail

**Problem.** Quick reply in an earlier mail prototype could overwrite the text displayed for the original received message. Saving the reply only in the thread also made it hard to locate afterwards.

**Change.** Keep received messages immutable. Track read state independently. Append a sent record with a pointer back to the source message. Render the original first and its replies below.

**Evidence in this starter.** Reply to the spring review message. The original and reply remain visible in the conversation. Open Sent, open the same reply, and reload to verify that it remains there. This app stores the preview locally.

### Calendar dates across reopen and navigation

**Problem.** Relative offsets made sample meetings convenient but also shifted user-created meetings as “today” changed. The error could stay hidden while testing only on the date the item was created.

**Change.** Use an absolute calendar date and local start time for new meetings. Derive the application's “today” from the configured company time zone. Reserve relative offsets for seeded examples. Move through the week using date arithmetic that operates on calendar dates.

**Evidence in this starter.** Create a dated event and reload. Select the same day again and verify that the meeting remains associated with that date.

### iPhone home-screen mode

**Problem.** Earlier employee portals looked right in a normal Safari tab but showed blurred top chrome, clipped bottom navigation, or unexpected blank space when opened from the home screen. An older installed shortcut could retain status-bar settings and hide a regression.

**Change.** Separate regular browser tests from fresh installation tests. Earlier experiments compared viewport coverage, opaque surface layers, root scroll locking, and measured viewport offsets. The eventual device check used a fresh shortcut and conventional status-bar defaults. TeamDesk avoids painting underneath the system status bar and leaves clearance for the fixed mobile navigation.

**Evidence in this starter.** Phone viewport testing checks navigation access, no horizontal overflow and no overlap at the end of the document. Physical-device installation is a separate verification step for downstream deployments.

### Reopen offline and avoid stale assets

**Problem.** Earlier cached builds sometimes opened an old route or showed a missing avatar or icon. Checking whether the service worker registered was insufficient.

**Change.** Precache the explicit app shell, configuration, styles, icons and showcase assets. Cache names include the service worker's scope, which lets multiple project pages share an origin without deleting each other's caches. Prefer the network while online and fall back to a cached document if the network is unavailable.

**Evidence in this starter.** Visit the app online, wait for the worker, then reload directly into the inbox with the network disabled. The inbox and previously saved local state must still be available.

### Validate the rendered workflow

**Problem.** A previous inventory script produced false positives for URL-encoded links, hidden image elements and file names used as display labels. Conversely, a selector that matched zero controls could report zero failures without testing anything.

**Change.** Verify visible screens and meaningful results after interactions. Inspect response failures and browser errors. Use direct navigation to high-value views and cross-check the same records through independent routes. On release, compare public file bytes against local release files.

**Evidence in this starter.** The reviewer route opens directly into the inbox. Walk through reading, replying, Sent, task persistence, calendar creation and workspace search. Validate the primary workflow at both a small phone width and a wider viewport.

### Separate public previews from internal data

**Problem.** A fuller app collection can mix company-specific configurations, operating notes and snapshots. Publishing the whole working tree would make the project harder to evaluate and maintain.

**Change.** This public project contains a standalone implementation, example.com contact addresses, a configuration contract and practical setup instructions. It uses standard browser APIs and can be served directly without a build pipeline.

## Validation for this release

- Chromium and WebKit passed the showcase-to-inbox path, original-message preservation, quick reply and Sent, task completion persistence, calendar navigation and workspace search.
- Checked the six workspace views at 320, 390, 430 and 1280 CSS pixels for horizontal overflow.
- Chromium reopened the inbox with its saved reply after switching the browser context offline.

## Next experiments with Grok

Use Grok Build to tighten cross-browser tests and test alternate configurations such as long organization names, empty lists and compact phones. Prototype a local-first announcement summary using written approval before connecting any real company content to a model. The current release demonstrates the underlying app and contains no AI service dependency.
