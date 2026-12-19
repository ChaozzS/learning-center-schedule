# Learning Center Schedule
**Live demo:** https://chaozzs.github.io/learning-center-schedule/

A single-page web app for running the weekly timetable of a small after-school learning center: drag-and-drop schedule, conflict checks for rooms and teachers, an attendance register and a student database with subscriptions and payments.

It was built for a real center and is in daily use there. This repository is a **demo copy**: the database is replaced by an in-browser store with fictional data, so it runs with no backend, no account and no setup. The UI is in Ukrainian.

![Weekly grid with detected conflicts](docs/screenshots/01-week-conflicts.png)

## Features

- **Weekly schedule.** A Mon–Sun grid with 30-minute rows (09:00–19:30) and 80-minute lessons. Each card shows the subject, group, room, teacher and whether a computer room is needed.
- **Drag and drop.** Move lessons between days and time slots with a mouse or a finger. Add, edit and delete lessons, and park unscheduled ones in a storage area. A view mode protects the schedule from accidental edits.
- **Trajectories.** Learning tracks (for example Explorer, Communicator, Artist and Preschool) with their own colours and groups A/B/…. A separate view shows each group's week as a chain of lessons.
- **Conflict detection.** Conflicts are recalculated on every change:
  - a room booked by two groups at once;
  - a teacher needed in two places at once (by name, or one teacher per subject when no name is set);
  - too many lessons for one group on the same day, with a per-track limit (the preschool track may have two in a row).

  Conflicting cards are flagged and listed in a banner.
- **Attendance.** For any date, pick a lesson that day and mark each child present or absent, with a reason for absences. You can also record the lesson topic and comment, add a drop-in visitor, or hide a group from attendance for a period.
- **Database.** An Excel-like journal for each group, by month:
  - **Attendance checkboxes.** Each cell is coloured by subscription status: paid, last paid lesson, unpaid, beyond the subscription, or planned.
  - **Visitor zones.** Regular members, pay-per-visit visitors and trial lessons are kept in separate zones.
  - **Child cards.** Each card holds parent contacts and the child's payment history.
  - **Events.** Open lessons and master classes, each with its own participants and payments.
  - **Payments.** A list of every payment, with income for the month in total and per track.
  - **Reference lists.** Rooms, subjects and teachers.
- **Export and backups.** Show the schedule as JSON, download a full backup file, and restore from a file. A "reset to the original version" button is also included.
- **macOS-style UI.** Built with plain CSS. It has a light theme, a dark theme and an "auto" mode that follows the system, plus a responsive layout for phones.

| Trajectories | Group journal |
|---|---|
| ![Trajectories](docs/screenshots/02-trajectories.png) | ![Journal](docs/screenshots/03-journal.png) |

![Attendance, dark theme](docs/screenshots/04-attendance-dark.png)

## Tech stack

- Vanilla JavaScript (ES2020), HTML and CSS in one page, with no framework, bundler or dependencies.
- Data layer: plain `fetch()` calls in the **Firebase Realtime Database REST** format (`GET/PUT/PATCH/DELETE <path>.json`), plus a localStorage mirror as an offline fallback.
  - In production it talks to Firebase, with Firebase Authentication (REST) for staff sign-in and Firebase Hosting.
  - In this demo, [`demo-store.js`](demo-store.js) answers the same requests from `localStorage`.
  - [`demo-data.js`](demo-data.js) generates a fictional center: about 50 children, 8 groups and about 9 weeks of attendance, subscriptions, drop-ins, trials and events. Dates are relative to today, so the journal is never empty.

## Run locally

No build step. Any static file server works:

```bash
git clone https://github.com/ChaozzS/learning-center-schedule.git
cd learning-center-schedule
python -m http.server 8000
# open http://localhost:8000
```

You can also open `index.html` directly in a browser.

Everything you change is saved only in your browser. **↺ Скинути демо** (Reset demo) restores the original data.

## Project structure

```
index.html        app: markup, styles, schedule module and attendance/database module
macos-theme.css   macOS-style look, light and dark
theme.js          theme switcher (auto / light / dark)
demo-store.js     in-browser stand-in for the Realtime Database REST API
demo-data.js      generator of fictional demo data
docs/screenshots  images used in this README
```

## Note

All names, phone numbers, amounts and the schedule in this repository are fictional. No credentials, keys or data from the production deployment are included.

## License

[MIT](LICENSE)
