# MindMate-Mental Health App

A full-stack mental wellness application that helps users track daily well-being, receive personalized wellness recommendations, and access self-care resources. The project consists of a **React Native (Expo)** mobile app and a **Flask** backend integrated with **Firebase** (Authentication + Firestore).

## Features

### User Management
- Multi-step onboarding registration (demographics, lifestyle, sleep, mood, stress profile)
- Sign in / sign out with session persistence via AsyncStorage
- User profile viewing and updates

### Daily Wellness Survey
- Interactive daily check-in covering mood, sleep, screen time, stress, hydration, exercise, social interaction, and workload
- Survey data synced to Firebase Firestore via the backend
- Activity streak tracking on the home screen

### Personalized Recommendations
- CSV-based recommendation engine matching user survey data to similar profiles
- Suggests activities such as exercise, meditation, music, journaling, expert therapy, podcasts, quotes, and motivational stories
- Category filtering and search

### Wellness Resources
- **Meditation** — Guided audio sessions with timer
- **Music** — Relaxing audio tracks
- **Quotes** — Inspirational quotes by category
- **Good Reads** — Motivational life stories
- **Exercise** — Yoga asana guides with step-by-step instructions
- **Self Journal** — Guided journaling prompts
- **Expert Talk** — Directory of mental health professionals

### Progress Tracking
- Visual charts (line and bar) for wellness metrics over time
- Historical survey data from the API with local fallback storage
- Pull-to-refresh support

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Mobile App | React Native, Expo 52, React Navigation, AsyncStorage |
| Charts & UI | react-native-chart-kit, Victory Native, Expo AV |
| Backend | Python, Flask, Flask-CORS |
| Database & Auth | Firebase Admin SDK (Firestore + Authentication) |
| Data | CSV-based recommendation dataset |

## Project Structure

```
Final/
├── app/                          # React Native (Expo) mobile application
│   ├── App.js                    # Root navigator and screen routing
│   ├── src/
│   │   ├── screens/              # App screens (Home, Track, Profile, etc.)
│   │   ├── components/           # Shared UI components (BottomNavBar)
│   │   ├── services/             # API client with retry logic
│   │   ├── utils/                # File utilities (CSV copy to device)
│   │   └── config.js             # API URL and timeout configuration
│   ├── assets/                   # Images, audio, and media files
│   └── package.json
├── server/                       # Flask backend
│   ├── app.py                    # API routes and Firebase integration
│   ├── requirements.txt          # Python dependencies
│   ├── .env                      # Firebase credentials (not committed)
│   └── README.md                 # Server-specific setup notes
└── data/
    └── updated_recommendations_merged.csv   # Recommendation dataset
```

## Prerequisites

- **Node.js** (v18+) and npm
- **Python** (v3.8+)
- **Expo CLI** (`npx expo` is sufficient)
- **Firebase project** with Authentication and Firestore enabled
- **Expo Go** app on a physical device, or an Android/iOS emulator

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Final
```

### 2. Backend Setup

```bash
cd server
pip install -r requirements.txt
```

#### Firebase Configuration

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable **Authentication** (Email/Password provider)
4. Enable **Cloud Firestore**
5. Go to **Project Settings → Service Accounts**
6. Click **Generate New Private Key** and download the JSON file
7. Create a `.env` file in the `server/` directory with the following variables:

```env
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=your_private_key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_CLIENT_ID=your_client_id
FIREBASE_CLIENT_CERT_URL=your_client_cert_url
```

> **Note:** The private key must preserve `\n` newline characters as shown above.

#### Run the Server

```bash
python app.py
```

The server starts at `http://localhost:5000` and listens on all interfaces (`0.0.0.0`).

### 3. Mobile App Setup

```bash
cd app
npm install
```

#### Configure API URL

Update `app/src/config.js` with your machine's local IP address so the mobile device can reach the backend:

```javascript
const DEV_API_URL = 'http://YOUR_LOCAL_IP:5000';
```

Find your IP with:
- **Windows:** `ipconfig`
- **macOS/Linux:** `ifconfig` or `ip addr`

Alternatively, set the environment variable `REACT_NATIVE_API_URL`.

#### Run the App

```bash
npx expo start
```

Then press:
- `a` — Open on Android emulator
- `i` — Open on iOS simulator
- Scan the QR code — Open in Expo Go on a physical device

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/test` | Health check |
| `POST` | `/api/register` | Register a new user |
| `POST` | `/api/login` | Log in and retrieve user profile |
| `GET` | `/api/user/<uid>` | Get user profile |
| `PUT` | `/api/user/<uid>` | Update user profile |
| `POST` | `/api/survey` | Submit daily survey data |
| `GET` | `/api/survey/<userId>` | Get survey history (optional `startDate`, `endDate` query params) |
| `GET` | `/api/data` | Example Firestore data fetch |

### Registration Payload Example

```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "Jane Doe",
  "age": 25,
  "gender": "female",
  "occupation": "student",
  "lifestyle_type": "balanced",
  "medication": false,
  "sleep_type": "regular",
  "physical_activity": "moderate",
  "mood_tendency": "stable",
  "stress_sensitivity": "medium"
}
```

### Survey Payload Example

```json
{
  "userId": "firebase_uid",
  "mood": "Happy",
  "sleepHours": "6-7",
  "sleepQuality": "Good",
  "screenTime": "2-4",
  "stressLevel": "Low",
  "waterIntake": "2-3",
  "exerciseHours": "1",
  "socialInteraction": "2-3",
  "workload": "4-6",
  "date": "2026-06-27"
}
```

## App Screens

| Screen | Description |
|--------|-------------|
| Get Started | Landing / onboarding entry |
| Sign In | Email/password authentication |
| Register | Multi-step user onboarding |
| Home | Dashboard, daily survey, wellness shortcuts, streak |
| Track | Charts and historical wellness metrics |
| Recommendation | Personalized wellness suggestions |
| Profile | User profile and settings |
| Meditation | Guided meditation with audio |
| Music | Relaxing music player |
| Quotes | Random inspirational quotes |
| Good Reads | Motivational stories |
| Exercise | Yoga asana guides |
| Self Journal | Guided journaling prompts |
| Expert Talk | Mental health professional directory |

## Recommendation Engine

Recommendations are driven by `data/updated_recommendations_merged.csv`, which maps lifestyle metrics (sleep, stress, exercise, screen time, etc.) to up to four wellness activity suggestions per profile.

On first use, the CSV is copied to the device's document directory via `app/src/utils/fileUtils.js`. The app matches the user's latest survey responses to the closest profile in the dataset and surfaces tailored recommendations.

## Firestore Collections

| Collection | Purpose |
|------------|---------|
| `users` | User profile data (keyed by Firebase UID) |
| `surveys` | Daily wellness survey submissions |

## Environment Variables

### Server (`server/.env`)

| Variable | Description |
|----------|-------------|
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_PRIVATE_KEY_ID` | Service account private key ID |
| `FIREBASE_PRIVATE_KEY` | Service account private key |
| `FIREBASE_CLIENT_EMAIL` | Service account email |
| `FIREBASE_CLIENT_ID` | Service account client ID |
| `FIREBASE_CLIENT_CERT_URL` | Service account certificate URL |

### Mobile App

| Variable | Description |
|----------|-------------|
| `REACT_NATIVE_API_URL` | Backend API base URL (overrides `config.js`) |
