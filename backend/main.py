import os
from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import datetime
import random
import string
import smtplib
from email.mime.text import MIMEText
from firebase_admin import firestore, auth as firebase_auth

# Import your other local files
import database  # Connects to database.py
import reports   # Connects to reports.py

load_dotenv()


app = FastAPI()

# 1. ENABLE CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. CONNECT THE REPORTS ROUTER
app.include_router(reports.router)

# --- CONFIGURATION ---
SENDER_EMAIL = os.getenv("SENDER_EMAIL")
APP_PASSWORD = os.getenv("APP_PASSWORD")

# --- OTP STORAGE ---
otp_storage = {}

# --- DATA MODELS ---

class SensorData(BaseModel):
    machine_id: str
    voltage: float
    current: float

class Machine(BaseModel):
    name: str
    location: str
    type: str

class ResetPasswordData(BaseModel):
    email: str
    new_password: str

# --- EMAIL HELPER FUNCTION ---

def send_otp_via_email(receiver_email, otp):
    subject = "SmartEnergy - Security Verification Code"
    body = f"""
    <html>
        <body style="font-family: sans-serif; background-color: #0f172a; color: white; padding: 20px;">
            <div style="max-width: 400px; margin: auto; background: #1e293b; padding: 30px; border-radius: 20px; border: 1px solid #3b82f6;">
                <h2 style="color: #3b82f6; text-align: center;">SmartEnergy Security</h2>
                <p style="font-size: 14px; color: #cbd5e1;">Verification code requested for your account. Use the code below to verify your identity:</p>
                <div style="background: #0f172a; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #60a5fa; border-radius: 10px; margin: 20px 0;">
                    {otp}
                </div>
                <p style="font-size: 11px; color: #64748b; text-align: center;">If you did not request this, please ignore this email.</p>
            </div>
        </body>
    </html>
    """
    
    msg = MIMEText(body, "html")
    msg["Subject"] = subject
    msg["From"] = SENDER_EMAIL
    msg["To"] = receiver_email

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(SENDER_EMAIL, APP_PASSWORD)
            server.sendmail(SENDER_EMAIL, receiver_email, msg.as_string())
        return True
    except Exception as e:
        print(f"SMTP Error: {e}")
        return False

# --- AUTHENTICATION & RECOVERY APIs ---

@app.post("/send-otp/{email}")
async def send_otp(email: str):
    try:
        # Check if user exists (for password reset)
        firebase_auth.get_user_by_email(email)
        
        # Generate 6-digit OTP
        otp = ''.join(random.choices(string.digits, k=6))
        otp_storage[email] = otp
        
        # Send Real Email
        email_sent = send_otp_via_email(email, otp)
        print(f"\n[RESET] OTP for {email} is: {otp}\n")
        
        if email_sent:
            return {"message": "Verification code sent to your Gmail"}
        else:
            return {"message": "Email failed, but code printed to terminal"}
            
    except Exception as e:
        raise HTTPException(status_code=404, detail="Email not registered")

@app.post("/send-signup-otp/{email}")
async def send_signup_otp(email: str):
    try:
        # Generate 6-digit OTP (No check if user exists yet)
        otp = ''.join(random.choices(string.digits, k=6))
        otp_storage[email] = otp
        
        # Send Real Email
        email_sent = send_otp_via_email(email, otp)
        print(f"\n[SIGNUP] OTP for {email} is: {otp}\n")
        
        if email_sent:
            return {"message": "Signup code sent to your Gmail"}
        else:
            return {"message": "OTP printed to terminal"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/verify-otp/{email}/{otp}")
async def verify_otp(email: str, otp: str):
    if email in otp_storage and otp_storage[email] == otp:
        return {"message": "Identity Verified"}
    raise HTTPException(status_code=400, detail="Invalid Security Code")

# Add this endpoint to handle the "Continue" (Login without password change)
@app.post("/login-via-otp/{email}")
async def login_via_otp(email: str):
    try:
        # 1. Get user details from Firebase
        user = firebase_auth.get_user_by_email(email)
        
        # 2. Create a "Custom Token" that allows instant login
        custom_token = firebase_auth.create_custom_token(user.uid)
        
        # 3. Clean up OTP
        if email in otp_storage: del otp_storage[email]
        
        return {"token": custom_token.decode('utf-8')}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Update the password reset to also return a login token
@app.post("/update-password")
async def update_password(data: ResetPasswordData):
    try:
        user = firebase_auth.get_user_by_email(data.email)
        
        # Update the password
        firebase_auth.update_user(user.uid, password=data.new_password)
        
        # Create a "Custom Token" for auto-login
        custom_token = firebase_auth.create_custom_token(user.uid)
        
        if data.email in otp_storage: del otp_storage[data.email]
        
        return {"message": "Success", "token": custom_token.decode('utf-8')}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# --- SENSOR API & ENERGY ENGINE ---

@app.post("/log_data")
async def log_data(data: SensorData):
    try:
        power = data.voltage * data.current 
        timestamp = datetime.datetime.now()
        energy_kwh = (power * 10) / 3600000
        tariff_rate = 8.50 
        cost = energy_kwh * tariff_rate
        
        data_dict = {
            "machine_id": data.machine_id,
            "voltage": round(data.voltage, 2),
            "current": round(data.current, 2),
            "power": round(power, 2),
            "energy_kwh": energy_kwh,
            "timestamp": timestamp
        }
        
        database.db.collection("sensor_data").add(data_dict)
        
        if power > 3500:
            alert_payload = {
                "machine_id": data.machine_id,
                "type": "Critical",
                "title": "High Load Detected",
                "message": f"Anomalous load of {round(power, 1)}W on {data.machine_id}.",
                "time": timestamp
            }
            database.db.collection("alerts").add(alert_payload)

        database.db.collection("machines").document(data.machine_id).set({
            "name": data.machine_id,
            "last_reading": round(power, 2),
            "total_energy": firestore.Increment(energy_kwh),
            "total_cost": firestore.Increment(cost),
            "status": "Active" if power > 10 else "Idle",
            "last_updated": timestamp
        }, merge=True)
        
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- MACHINE MANAGEMENT APIs ---

@app.post("/add_machine")
async def add_machine(machine: Machine):
    try:
        new_machine = {
            "name": machine.name, "location": machine.location, "type": machine.type,
            "status": "Idle", "total_energy": 0.0, "total_cost": 0.0, "added_on": datetime.datetime.now()
        }
        database.db.collection("machines").document(machine.name).set(new_machine)
        return {"message": "Success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/get_machines")
async def get_machines():
    docs = database.db.collection("machines").stream()
    return [doc.to_dict() for doc in docs]

# --- ANALYTICS API ---

@app.get("/get_analytics/{machine_id}")
async def get_analytics(machine_id: str):
    docs = (database.db.collection("sensor_data")
            .where("machine_id", "==", machine_id)
            .order_by("timestamp", direction=firestore.Query.DESCENDING)
            .limit(30).stream())
    analytics_data = [doc.to_dict() for doc in docs]
    return analytics_data[::-1] 

@app.get("/")
def health_check():
    return {"status": "Online", "version": "1.5.0", "engine": "Signup OTP support added"}