def get_recommendation(machine_id, avg_power, current_power):
    # If current power is 30% higher than average, suggest maintenance
    if current_power > (avg_power * 1.3):
        return {
            "alert": "High Consumption Detected",
            "suggestion": f"Machine {machine_id} is consuming 30% more than usual. Schedule bearing lubrication."
        }
    
    # Peak Hour Detection
    hour = datetime.datetime.now().hour
    if 10 <= hour <= 16:
        return {"suggestion": "Peak hours active. Shift non-critical heavy loads to after 6 PM."}
        
    return {"suggestion": "System running optimally."}