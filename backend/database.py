import firebase_admin
from firebase_admin import credentials, firestore
import os

# Check if firebase is already initialized to prevent errors
if not firebase_admin._apps:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)

db = firestore.client()