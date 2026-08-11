# SmartFace AI — Attendance Management System

A full-stack MERN attendance system with real, browser-based face recognition (no external
face-recognition API or cloud ML service required), role-based access (admin/teacher/student/
employee), a live dashboard, manual + face-based attendance marking, and exportable reports.

```
smartface-ai/
├── server/     Express + MongoDB API
└── client/     React (Vite) + Tailwind frontend, face-api.js for recognition
```

## 1. Prerequisites

- Node.js 18+
- A MongoDB database — [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) or local `mongod`
- A webcam, for the face attendance and face-registration features

## 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` — at minimum set `MONGO_URI` and `JWT_SECRET`. Leave `SMTP_*` blank to have
password-reset emails logged to the console instead of actually sent (fine for local dev).

```bash
npm run dev
```

API live at `http://localhost:5000/api`. Check `GET /api/health`.

## 3. Frontend setup

```bash
cd client
npm install
cp .env.example .env
```

### ⚠️ Required one-time step: download the face-api.js models

Face detection/recognition runs **in the browser** using [face-api.js](https://github.com/justadudewhohacks/face-api.js),
which needs its pretrained model weight files present locally at `client/public/models/`.
They're not included in this repo (a few MB of binary weights) — download them once:

```bash
cd client/public/models
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-weights_manifest.json
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard1
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard2
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-weights_manifest.json
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-shard1
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-weights_manifest.json
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard1
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard2
cd ../../..
```

Without these files, the Face Attendance page and face registration modal will fail to start
the scanner (you'll see a "could not start scanner / models not found" error, by design —
better to fail loudly than silently skip recognition).

### Run the frontend

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## 4. Using it

1. Register the first account — it will be a `student` or `employee` role (self sign-up is
   intentionally limited to those roles; see step 2).
2. To get an admin account, either register normally then manually update that user's `role`
   field to `admin` directly in MongoDB (Atlas UI or `mongosh`), or have an existing admin
   create one from **Manage Users → Add user**.
3. As admin/teacher: go to **Manage Users**, add students/employees, and click the face icon
   next to each to register their face (a short webcam capture).
4. Go to **Face Attendance** and let it run — anyone with a registered face who steps in front
   of the camera gets marked present automatically (or late, after 9:15am server time) once
   the match confidence clears the threshold.
5. **Attendance** and **Reports** show records with filters, and Reports can export to PDF or
   Excel.

## 5. API reference

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | No | Self sign-up (student/employee only) |
| POST | /api/auth/login | No | Log in |
| GET | /api/auth/me | Yes | Current user |
| POST | /api/auth/forgot-password | No | Request reset link |
| PUT | /api/auth/reset-password/:token | No | Set new password |
| GET | /api/users | Admin/Teacher | List users, with search/role/department filters |
| POST | /api/users | Admin | Create a user directly |
| GET | /api/users/:id | Any authed | Get one user |
| PUT | /api/users/:id | Self or Admin | Update profile / avatar |
| PUT | /api/users/:id/password | Self | Change own password |
| PUT | /api/users/:id/face-descriptor | Self, Admin, Teacher | Save a captured face descriptor |
| GET | /api/users/face-data | Admin/Teacher | All registered descriptors, for the client-side matcher |
| DELETE | /api/users/:id | Admin | Delete a user |
| GET | /api/attendance | Any authed | List records (students/employees see only their own) |
| POST | /api/attendance | Admin/Teacher | Manually mark/correct a record |
| POST | /api/attendance/mark-face | Admin/Teacher | Log a face-matched attendance event |
| GET | /api/attendance/stats | Admin/Teacher | Dashboard counts + 7-day trend |
| GET | /api/attendance/report | Admin/Teacher | Report data (daily/weekly/monthly, optional per-user) |

## 6. How face recognition works here

This is genuinely functional, not a mock:

1. **Enrollment** — an admin/teacher (or the user themself, from Profile) captures a webcam
   frame. `face-api.js` runs face detection + landmark + recognition models **in the browser**
   and produces a 128-number descriptor, which is sent to the API and stored on that user's
   record.
2. **Matching** — the Face Attendance page downloads all registered descriptors once, builds a
   `face-api.js` `FaceMatcher` client-side, and every ~1.2 seconds runs detection on the live
   video feed, compares descriptors, and draws a bounding box + confidence label.
3. **Marking** — on a confident match (≥55% similarity, configurable in `FaceAttendance.jsx`),
   the browser calls `POST /api/attendance/mark-face` with the matched user ID and confidence
   score. The server marks one attendance record per user per day and won't double-mark within
   the same request cycle (each match is also throttled client-side to once per 15s per person
   to avoid spamming the API while someone lingers in frame).

No images ever leave the browser — only the numeric descriptor (enrollment) and a match result
(attendance marking) are sent to the server.

## 7. Deployment

**Database — MongoDB Atlas**: same as any MERN app — free cluster, database user, allow network access, copy the connection string into `MONGO_URI`.

**Backend — Render/Railway**: root directory `server`, build `npm install`, start `npm start`.
Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend origin), and optionally
`SMTP_*` for real password-reset emails and `CLOUDINARY_*` if you swap the upload storage (see
note below).

**Frontend — Vercel/Netlify**: root directory `client`, build `npm run build`, output `dist`.
Set `VITE_API_URL` and `VITE_API_ORIGIN` to your deployed backend. **Make sure `public/models/`
(the face-api.js weight files) are committed to your repo** — they're static assets the deployed
frontend needs at the same path, `curl`-ing them at build time works too if you'd rather not
commit binaries.

**Important — file storage**: profile images are saved to local disk (`server/uploads/`) by
default. Render/Railway's free tiers have an *ephemeral* filesystem — uploaded images will
disappear on redeploy/restart. `config/cloudinary.js` has a stub ready for Cloudinary; wire it
into `middleware/uploadMiddleware.js` before relying on profile images in production.

## 8. Notes on scope

- **PDF/Excel export** happens client-side (`jspdf` + `xlsx`) from the same report JSON the
  dashboard already fetches — no separate export service needed.
- **Late threshold** is hardcoded to 9:15am server time in `attendanceController.js` — change
  `isLate` there (or make it configurable per department) if your hours differ.
- **Notifications/reminders** aren't wired to email/push in this build — the dashboard's
  Absent/Late counters and each user's Attendance page are the current "notification" surface.
- **Multi-face-per-frame**: the scanner detects and matches every face in view, not just one,
  so a group walking past the camera together each get evaluated independently.
