from flask import Flask, jsonify, request
from flask_cors import CORS
import firebase_admin
from firebase_admin import credentials, firestore, auth
import os
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})  # Allow all origins for API routes

# Initialize Firebase Admin
cred = credentials.Certificate({
    "type": "service_account",
    "project_id": os.getenv("FIREBASE_PROJECT_ID"),
    "private_key_id": os.getenv("FIREBASE_PRIVATE_KEY_ID"),
    "private_key": os.getenv("FIREBASE_PRIVATE_KEY").replace("\\n", "\n"),
    "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
    "client_id": os.getenv("FIREBASE_CLIENT_ID"),
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    "client_x509_cert_url": os.getenv("FIREBASE_CLIENT_CERT_URL")
})

firebase_admin.initialize_app(cred)
db = firestore.client()

# Register new user
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        print("Received registration data:", data)  # Debug log
        
        # Required fields
        required_fields = ['email', 'password', 'name', 'age', 'gender', 'occupation']
        for field in required_fields:
            if not data.get(field):
                print(f"Missing required field: {field}")  # Debug log
                return jsonify({"error": f"Missing required field: {field}"}), 400

        # Create user in Firebase Authentication
        try:
            user = auth.create_user(
                email=data['email'],
                password=data['password'],
                display_name=data['name']
            )
            print(f"Firebase user created with UID: {user.uid}")  # Debug log
        except Exception as e:
            print(f"Firebase auth error: {str(e)}")  # Debug log
            raise

        # Store additional user data in Firestore
        user_data = {
            'uid': user.uid,
            'email': data['email'],
            'name': data['name'],
            'age': data['age'],
            'gender': data['gender'],
            'occupation': data['occupation'],
            'lifestyle_type': data.get('lifestyle_type'),
            'medication': data.get('medication', False),
            'sleep_type': data.get('sleep_type'),
            'physical_activity': data.get('physical_activity'),
            'mood_tendency': data.get('mood_tendency'),
            'stress_sensitivity': data.get('stress_sensitivity'),
            'created_at': firestore.SERVER_TIMESTAMP
        }

        # Remove None values
        user_data = {k: v for k, v in user_data.items() if v is not None}
        print("Prepared user data for Firestore:", user_data)  # Debug log

        try:
            db.collection('users').document(user.uid).set(user_data)
            print("User data stored in Firestore successfully")  # Debug log
        except Exception as e:
            print(f"Firestore error: {str(e)}")  # Debug log
            # If Firestore fails, we should clean up the Firebase Auth user
            auth.delete_user(user.uid)
            raise

        return jsonify({
            "message": "User registered successfully",
            "user": {
                "uid": user.uid,
                "email": user.email,
                "name": user.display_name
            }
        }), 201

    except auth.EmailAlreadyExistsError:
        print("Email already exists error")  # Debug log
        return jsonify({"error": "Email already registered"}), 400
    except Exception as e:
        print(f"Unexpected error: {str(e)}")  # Debug log
        return jsonify({"error": str(e)}), 500

# Login user
@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({"error": "Missing email or password"}), 400

        # Sign in user with Firebase Authentication
        user = auth.get_user_by_email(email)

        # Get user data from Firestore
        user_doc = db.collection('users').document(user.uid).get()
        user_data = user_doc.to_dict()

        return jsonify({
            "message": "Login successful",
            "user": {
                "uid": user.uid,
                "email": user.email,
                "name": user_data.get('name'),
                "age": user_data.get('age'),
                "gender": user_data.get('gender'),
                "occupation": user_data.get('occupation'),
                "lifestyle_type": user_data.get('lifestyle_type'),
                "medication": user_data.get('medication'),
                "sleep_type": user_data.get('sleep_type'),
                "physical_activity": user_data.get('physical_activity'),
                "mood_tendency": user_data.get('mood_tendency'),
                "stress_sensitivity": user_data.get('stress_sensitivity')
            }
        }), 200

    except auth.UserNotFoundError:
        return jsonify({"error": "User not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Get user profile
@app.route('/api/user/<uid>', methods=['GET'])
def get_user_profile(uid):
    try:
        user_doc = db.collection('users').document(uid).get()
        if not user_doc.exists:
            return jsonify({"error": "User not found"}), 404

        user_data = user_doc.to_dict()
        return jsonify(user_data), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Update user profile
@app.route('/api/user/<uid>', methods=['PUT'])
def update_user_profile(uid):
    try:
        data = request.get_json()
        user_doc = db.collection('users').document(uid)
        
        if not user_doc.get().exists:
            return jsonify({"error": "User not found"}), 404

        # Update only allowed fields
        allowed_fields = [
            'name', 'age', 'gender', 'occupation', 'lifestyle_type',
            'medication', 'sleep_type', 'physical_activity',
            'mood_tendency', 'stress_sensitivity'
        ]
        update_data = {k: v for k, v in data.items() if k in allowed_fields}
        
        if not update_data:
            return jsonify({"error": "No valid fields to update"}), 400

        user_doc.update(update_data)
        updated_user = user_doc.get().to_dict()

        return jsonify({
            "message": "Profile updated successfully",
            "user": updated_user
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Add new endpoints for daily survey data
@app.route('/api/survey', methods=['POST'])
def add_survey_data():
    try:
        data = request.get_json()
        
        # Validate required data
        required_fields = ['userId', 'mood', 'sleepHours', 'sleepQuality', 
                          'screenTime', 'stressLevel', 'waterIntake', 
                          'exerciseHours', 'socialInteraction', 'workload', 'date']
        
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Missing required field: {field}"}), 400
        
        # Add timestamp 
        data['timestamp'] = firestore.SERVER_TIMESTAMP
        
        # Store in Firestore
        doc_ref = db.collection('surveys').document()
        doc_ref.set(data)
        
        return jsonify({
            "message": "Survey data stored successfully",
            "surveyId": doc_ref.id
        }), 201
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/survey/<userId>', methods=['GET'])
def get_user_surveys(userId):
    try:
        # Get optional date range parameters
        start_date = request.args.get('startDate')
        end_date = request.args.get('endDate')
        
        # Query surveys for the user (simplified query that doesn't require composite index)
        query = db.collection('surveys').where('userId', '==', userId)
        
        # Execute query
        surveys = [doc.to_dict() for doc in query.stream()]
        
        # Apply date filters in Python if provided
        if start_date:
            surveys = [s for s in surveys if s['date'] >= start_date]
        if end_date:
            surveys = [s for s in surveys if s['date'] <= end_date]
            
        # Sort by date descending in Python
        surveys.sort(key=lambda x: x['date'], reverse=True)
        
        return jsonify(surveys), 200
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Error fetching surveys for user {userId}: {str(e)}")
        print(f"Detailed traceback: {error_details}")
        return jsonify({"error": str(e)}), 500

# Test route
@app.route('/api/test', methods=['GET'])
def test():
    return jsonify({"message": "Server is running!"})

# Example route to get data from Firestore
@app.route('/api/data', methods=['GET'])
def get_data():
    try:
        # Example: Get all documents from a collection
        docs = db.collection('your_collection').stream()
        data = [doc.to_dict() for doc in docs]
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Run the server on all interfaces and allow external access
    app.run(host='0.0.0.0', port=5000, debug=True) 