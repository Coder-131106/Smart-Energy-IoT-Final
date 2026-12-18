import requests
import time
import random

# --- CONFIGURATION ---
# We talk to our Backend API, not Firebase directly. 
# This bypasses the DLL/grpc error.
BASE_URL = "http://127.0.0.1:8000"

def run_simulation():
    print("--- [ULTRA-LIGHT DYNAMIC SIMULATOR STARTED] ---")
    print(f"Targeting Backend at: {BASE_URL}")
    print("Sampling Interval: 10 Seconds")
    print("-----------------------------------------------")
    
    while True:
        try:
            # 1. Ask the Backend for the list of machines registered in the Dashboard
            response = requests.get(f"{BASE_URL}/get_machines")
            
            if response.status_code == 200:
                machines = response.json()
                # Get the 'name' field from each machine document
                machine_list = [m['name'] for m in machines]
            else:
                print(f"[{time.strftime('%H:%M:%S')}] Error fetching machines: {response.status_code}")
                machine_list = []

            if not machine_list:
                print(f"[{time.strftime('%H:%M:%S')}] NO MACHINES FOUND. Please add one via the Dashboard UI.")
            
            for m_id in machine_list:
                # 2. Generate random electrical data
                # Voltage: 210V - 240V
                # Current: 0.5A - 25.0A (High range to trigger Alerts)
                payload = {
                    "machine_id": m_id,
                    "voltage": round(random.uniform(210, 240), 2),
                    "current": round(random.uniform(0.5, 25.0), 2)
                }
                
                # 3. Send the data to the Backend API
                post_res = requests.post(f"{BASE_URL}/log_data", json=payload)
                
                if post_res.status_code == 200:
                    power = round(payload['voltage'] * payload['current'], 2)
                    print(f"[{time.strftime('%H:%M:%S')}] SUCCESS | {m_id} | {payload['voltage']}V | {payload['current']}A | {power}W")
                else:
                    print(f"[{time.strftime('%H:%M:%S')}] FAILED to log data for {m_id}")

        except requests.exceptions.ConnectionError:
            print(f"[{time.strftime('%H:%M:%S')}] CONNECTION ERROR: Is 'main.py' running at {BASE_URL}?")
        except Exception as e:
            print(f"[{time.strftime('%H:%M:%S')}] ERROR: {str(e)}")
        
        # 4. Wait 10 seconds before the next reading cycle
        time.sleep(10)

if __name__ == "__main__":
    run_simulation()