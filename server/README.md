# Flask Server with Firebase Integration

This is a Flask server that integrates with Firebase Firestore for data storage.

## Setup Instructions

1. Install the required dependencies:
```bash
pip install -r requirements.txt
```

2. Set up Firebase:
   - Go to the Firebase Console (https://console.firebase.google.com/)
   - Create a new project or select an existing one
   - Go to Project Settings > Service Accounts
   - Click "Generate New Private Key"
   - Save the downloaded JSON file
   - Copy the values from the JSON file to the `.env` file

3. Update the `.env` file with your Firebase credentials

4. Run the server:
```bash
python app.py
```

The server will start on `http://localhost:5000`

## Available Endpoints

- `GET /api/test`: Test endpoint to verify server is running
- `GET /api/data`: Example endpoint to fetch data from Firestore

## Environment Variables

Make sure to set the following environment variables in your `.env` file:
- FIREBASE_PROJECT_ID
- FIREBASE_PRIVATE_KEY_ID
- FIREBASE_PRIVATE_KEY
- FIREBASE_CLIENT_EMAIL
- FIREBASE_CLIENT_ID
- FIREBASE_CLIENT_CERT_URL 