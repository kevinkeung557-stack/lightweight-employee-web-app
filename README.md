# Lightweight Employee Web App

**TeamDesk Starter** is a configurable employee workspace intended to be freely available to small businesses, charities and schools. The goal is to give small teams with limited technical resources a practical starting point for their staff portal. This repository includes a showcase and a working sample app for a fictional studio.

- [Project showcase](https://kevinkeung557-stack.github.io/lightweight-employee-web-app/)
- [Open the workspace](https://kevinkeung557-stack.github.io/lightweight-employee-web-app/app.html)
- [Try the inbox](https://kevinkeung557-stack.github.io/lightweight-employee-web-app/app.html#inbox)
- [Engineering notes](./ENGINEERING.md)

## Run it locally

With Python 3 installed, run this from the repository root:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080/ for the showcase, or http://localhost:8080/app.html for the workspace. The project uses plain HTML, CSS and JavaScript. It needs no package installation.

## Review the working app

1. Open Inbox and read **Spring review · agenda and notes**.
2. Type a short Quick reply and select **Save reply to Sent**. The original stays visible.
3. Close the message, open **Sent**, and verify the reply there.
4. Add a task and mark it done. In Calendar, schedule a meeting and switch weeks.
5. Reload. Your locally saved changes remain. After an online visit, try reopening the inbox with the network disabled.

Email, meetings and task edits in the preview are browser-local. There is no real email delivery, company authentication or cross-device sync.

## Configure a company

| File or setting | Change it to |
| --- | --- |
| `config.js` → `company` | Workspace name, accent as a six-digit hex color, and IANA time zone |
| `config.js` → `employee`, `people` | Sample employee and directory profiles |
| `config.js` → `tasks`, `events`, `mail` | Starter workflows and sample records. Use unique stable IDs |
| `config.js` → `announcements`, `resources` | Workplace updates and short guides |
| `manifest.webmanifest` and icon files | Install name, theme, and app icons |
| `sw.js` → cache version | Increment when publishing a new offline shell |

Deploy the files on an HTTPS static host. Paths are relative so a GitHub Pages repository path works. The public example uses only fictional people and reserved example.com addresses. For internal deployment, use your organization's approved hosting and access controls.

### Adapt the same starter for different teams

- **Small business.** Add onboarding notes, company updates, role-based contacts and meeting times.
- **Charity.** Add volunteer briefings, coordinator contacts and a schedule of public activities.
- **School.** Add staff guidance, meeting dates and internal resource links using fictional records for a public preview.

## Where to start in the code

- `index.html` presents the showcase, walkthrough and case notes.
- `app.html` and `app.js` render the workspace and hold its browser-local interaction logic.
- `config.js` supplies the organization settings and sample content.
- `sw.js` caches assets and provides an offline reopen path.
