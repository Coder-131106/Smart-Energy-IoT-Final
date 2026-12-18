from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from database import db
import pandas as pd
import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
import os

router = APIRouter()

@router.get("/generate_report/{timeframe}/{file_format}")
async def generate_global_report(timeframe: str, file_format: str):
    try:
        now = datetime.datetime.now()
        
        # 1. Flexible Time Calculation
        if timeframe == 'daily':
            # Look back 24 hours from right now
            start_date = now - datetime.timedelta(hours=24)
        elif timeframe == 'weekly':
            start_date = now - datetime.timedelta(days=7)
        else: # monthly
            start_date = now - datetime.timedelta(days=30)

        # 2. Fetch Data
        docs = db.collection("sensor_data").where("timestamp", ">=", start_date).stream()
        data_list = []
        for doc in docs:
            d = doc.to_dict()
            # Convert timestamp for the report
            if 'timestamp' in d:
                d['timestamp'] = d['timestamp'].strftime("%Y-%m-%d %H:%M:%S")
            data_list.append(d)

        # 3. Critical Fix: If no data in range, get the last 20 readings regardless of time
        if not data_list:
            fallback_docs = db.collection("sensor_data").order_by("timestamp", direction="desc").limit(20).stream()
            for doc in fallback_docs:
                d = doc.to_dict()
                d['timestamp'] = d['timestamp'].strftime("%Y-%m-%d %H:%M:%S")
                data_list.append(d)

        if not data_list:
            raise HTTPException(status_code=404, detail="No data exists in database yet.")

        df = pd.DataFrame(data_list)
        df = df.sort_values(by='timestamp')
        
        file_name = f"Industrial_Audit_{timeframe}.{file_format if file_format != 'excel' else 'xlsx'}"
        file_path = f"./{file_name}"

        # 4. Generate Files
        if file_format == "csv":
            df.to_csv(file_path, index=False)
            media = "text/csv"
        
        elif file_format == "excel":
            df.to_excel(file_path, index=False)
            media = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

        elif file_format == "pdf":
            doc = SimpleDocTemplate(file_path, pagesize=letter)
            elements = []
            styles = getSampleStyleSheet()
            elements.append(Paragraph(f"SmartEnergy Audit: {timeframe.upper()}", styles['Title']))
            
            # PDF can't handle thousands of rows, limit to last 40 for the document
            pdf_subset = df.tail(40)
            table_data = [pdf_subset.columns.values.tolist()] + pdf_subset.values.tolist()
            
            t = Table(table_data)
            t.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3b82f6')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('GRID', (0,0), (-1,-1), 0.5, colors.grey),
                ('FONTSIZE', (0,0), (-1,-1), 8)
            ]))
            elements.append(t)
            doc.build(elements)
            media = "application/pdf"

        return FileResponse(path=file_path, filename=file_name, media_type=media)

    except Exception as e:
        print(f"REPORT ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))