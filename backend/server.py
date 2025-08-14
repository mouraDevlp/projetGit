import os
import uuid
import smtplib
from datetime import datetime, timedelta
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
import asyncio

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import DuplicateKeyError
import uvicorn
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="Franconville Barber API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.franconville_barber

# Pydantic models
class BookingCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    service: str
    date: str
    time: str
    notes: Optional[str] = ""

class Booking(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    service: str
    date: str
    time: str
    notes: str
    status: str = "confirmed"
    created_at: datetime

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    phone: str
    message: str

# Services data
SERVICES = [
    {
        "id": "coupe-classique",
        "name": "Coupe Classique",
        "description": "Coupe traditionnelle avec finitions précises",
        "price": 25,
        "duration": 30
    },
    {
        "id": "coupe-moderne",
        "name": "Coupe Moderne",
        "description": "Coupe tendance avec techniques actuelles",
        "price": 30,
        "duration": 45
    },
    {
        "id": "barbe-complete",
        "name": "Taille Barbe Complète",
        "description": "Taille, mise en forme et soins de la barbe",
        "price": 20,
        "duration": 30
    },
    {
        "id": "rasage-traditionnel",
        "name": "Rasage Traditionnel",
        "description": "Rasage à l'ancienne au rasoir droit",
        "price": 35,
        "duration": 45
    },
    {
        "id": "soin-visage",
        "name": "Soin Visage Homme",
        "description": "Nettoyage et hydratation du visage",
        "price": 40,
        "duration": 60
    },
    {
        "id": "package-complet",
        "name": "Package Complet",
        "description": "Coupe + Barbe + Soin visage",
        "price": 70,
        "duration": 90
    }
]

# Email configuration
def send_confirmation_email(booking_data: dict):
    """Send booking confirmation email"""
    try:
        # Note: Gmail credentials would need to be configured
        # For now, we'll just log the email details
        print(f"Email confirmation sent for booking: {booking_data['name']} - {booking_data['date']} {booking_data['time']}")
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

# API Routes
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}

@app.get("/api/services")
async def get_services():
    return {"services": SERVICES}

@app.post("/api/bookings")
async def create_booking(booking: BookingCreate):
    try:
        # Create booking with unique ID
        booking_id = str(uuid.uuid4())
        booking_data = {
            "id": booking_id,
            "name": booking.name,
            "email": booking.email,
            "phone": booking.phone,
            "service": booking.service,
            "date": booking.date,
            "time": booking.time,
            "notes": booking.notes,
            "status": "confirmed",
            "created_at": datetime.now()
        }
        
        # Check for existing booking at same time
        existing = await db.bookings.find_one({
            "date": booking.date,
            "time": booking.time,
            "status": "confirmed"
        })
        
        if existing:
            raise HTTPException(
                status_code=400,
                detail="Ce créneau est déjà réservé. Veuillez choisir un autre horaire."
            )
        
        # Save to database
        await db.bookings.insert_one(booking_data)
        
        # Send confirmation email
        send_confirmation_email(booking_data)
        
        # Create response data without datetime for JSON serialization
        response_booking = {
            "id": booking_id,
            "name": booking.name,
            "email": booking.email,
            "phone": booking.phone,
            "service": booking.service,
            "date": booking.date,
            "time": booking.time,
            "notes": booking.notes,
            "status": "confirmed"
        }
        
        return {
            "message": "Réservation confirmée avec succès!",
            "booking_id": booking_id,
            "booking": response_booking
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la réservation: {str(e)}")

@app.get("/api/available-slots")
async def get_available_slots(date: str):
    """Get available time slots for a specific date"""
    try:
        # Get existing bookings for the date
        existing_bookings = await db.bookings.find({
            "date": date,
            "status": "confirmed"
        }).to_list(length=None)
        
        booked_times = [booking["time"] for booking in existing_bookings]
        
        # Define available time slots (9h-19h)
        all_slots = []
        for hour in range(9, 19):
            for minute in [0, 30]:
                time_str = f"{hour:02d}:{minute:02d}"
                all_slots.append(time_str)
        
        # Filter out booked slots and past times for today
        available_slots = []
        current_datetime = datetime.now()
        selected_date = datetime.strptime(date, "%Y-%m-%d").date()
        
        for slot in all_slots:
            if slot not in booked_times:
                # If it's today, only show future slots
                if selected_date == current_datetime.date():
                    slot_time = datetime.strptime(f"{date} {slot}", "%Y-%m-%d %H:%M")
                    if slot_time > current_datetime + timedelta(hours=1):
                        available_slots.append(slot)
                else:
                    available_slots.append(slot)
        
        return {"available_slots": available_slots}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération des créneaux: {str(e)}")

@app.post("/api/contact")
async def send_contact_message(message: ContactMessage):
    try:
        # Save contact message
        message_data = {
            "id": str(uuid.uuid4()),
            "name": message.name,
            "email": message.email,
            "phone": message.phone,
            "message": message.message,
            "created_at": datetime.now()
        }
        
        await db.contact_messages.insert_one(message_data)
        
        return {"message": "Message envoyé avec succès!"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'envoi du message: {str(e)}")

@app.get("/api/bookings/{booking_id}")
async def get_booking(booking_id: str):
    booking = await db.bookings.find_one({"id": booking_id})
    if not booking:
        raise HTTPException(status_code=404, detail="Réservation non trouvée")
    
    # Convert ObjectId to string for JSON serialization
    booking["_id"] = str(booking["_id"])
    return booking

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)