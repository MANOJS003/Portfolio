# 🚀 Manoj's Portfolio

A modern, fully dynamic portfolio website built with **Vite + React + Tailwind CSS**, powered by **Firebase Firestore** for content management and **Cloudinary** for image uploads. All content (projects, skills, achievements, social links, etc.) is editable through a built-in admin panel.

---

## ✨ Features

- Fully dynamic — all content managed via admin panel, no code edits needed
- Firebase Firestore as the database
- Cloudinary for image/file uploads
- Contact form powered by FormSubmit (configurable recipient from admin)
- Admin panel with Google login (restricted to your email)
- Responsive design with animations (AOS, Framer Motion)

---

## 🛠️ Getting Started (Fork & Setup Guide)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your `.env` file

Copy the example file:

```bash
cp .env.example .env
```

Then open `.env` and fill in your credentials (see sections below).

---

## 🔑 Environment Variables Explained

### 🔥 Firebase (Database & Auth)

> Sign up free at [firebase.google.com](https://firebase.google.com) → Create a project → Add a Web App → Copy the config.

| Variable                            | Where to find it                                                       |
| ----------------------------------- | ---------------------------------------------------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase Console → Project Settings → Your apps → SDK setup → `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Same config → `authDomain`                                             |
| `VITE_FIREBASE_PROJECT_ID`          | Same config → `projectId`                                              |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Same config → `storageBucket`                                          |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Same config → `messagingSenderId`                                      |
| `VITE_FIREBASE_APP_ID`              | Same config → `appId`                                                  |
| `VITE_FIREBASE_MEASUREMENT_ID`      | Same config → `measurementId` (optional, for Analytics)                |

**Steps:**

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (or use existing)
3. Go to **Project Settings** → **Your apps** → **Web app** → copy the `firebaseConfig` object
4. Enable **Firestore Database** (Start in test mode, then update rules)
5. Enable **Authentication** → **Google** sign-in provider
6. Copy each value into your `.env`

---

### ☁️ Cloudinary (Image Uploads)

> Sign up free at [cloudinary.com](https://cloudinary.com) — 25 GB free storage.

| Variable                        | Where to find it                                                             |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `VITE_CLOUDINARY_CLOUD_NAME`    | Cloudinary Dashboard → **Cloud name** (top left)                             |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Settings → **Upload** → **Upload presets** → create one, set to **Unsigned** |
| `VITE_CLOUDINARY_API_KEY`       | Dashboard → **API Key**                                                      |
| `VITE_CLOUDINARY_API_SECRET`    | Dashboard → **API Secret** (click the eye icon to reveal)                    |

**Steps:**

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. From the Dashboard, copy your **Cloud name**, **API Key**, and **API Secret**
3. Go to **Settings → Upload → Upload Presets** → click **Add upload preset**
   - Set **Signing Mode** to `Unsigned`
   - Note the preset name (e.g. `portfolio`)
4. Copy all values into your `.env`

> ⚠️ `API_SECRET` is sensitive — never commit it. It's only used for deleting images (server-side signing).

---

### 🌐 Public Path

| Variable           | Value                                                |
| ------------------ | ---------------------------------------------------- |
| `VITE_PUBLIC_PATH` | `/` (leave as-is unless deploying to a subdirectory) |

---

### ✅ Final `.env` Example

```dotenv
# ── Firebase ──────────────────────────────────────────
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# ── App ────────────────────────────────────────────────
VITE_PUBLIC_PATH=/

# ── Cloudinary ────────────────────────────────────────
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
VITE_CLOUDINARY_API_KEY=your_api_key
VITE_CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🔐 Admin Panel Setup

1. In `src/admin/AdminApp.jsx`, update `ALLOWED_EMAIL` to your Google account email:

```js
const ALLOWED_EMAIL = "your-email@gmail.com";
```

2. In Firebase Console → **Authentication** → **Settings** → **Authorized domains**, add your deployment domain (e.g. `yoursite.web.app`).

3. Visit `/admin` in your browser → log in with Google → you're in!

---

## 🔒 Firestore Security Rules

After testing, update your Firestore rules at [console.firebase.google.com](https://console.firebase.google.com) → **Firestore → Rules**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for portfolio data
    match /portfolio/{document=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.email == 'your-email@gmail.com';
    }
  }
}
```

---

## 🚀 Running the project

```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

---

## 🧰 Tech Stack

| Layer         | Technology                   |
| ------------- | ---------------------------- |
| Frontend      | React 18, Vite, Tailwind CSS |
| Database      | Firebase Firestore           |
| Auth          | Firebase Auth (Google)       |
| Image hosting | Cloudinary                   |
| Contact form  | FormSubmit.co                |
| Animations    | AOS, Framer Motion           |
| UI components | MUI, Lucide React            |
| Drag & drop   | dnd-kit                      |

---

## 📄 License

MIT License — free to use and modify.
