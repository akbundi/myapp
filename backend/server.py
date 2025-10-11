from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
import razorpay
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"

# Razorpay client (will be configured when keys are provided)
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
else:
    razorpay_client = None

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============== MODELS ==============

class UserRegister(BaseModel):
    name: str
    username: str
    password: str
    role: Literal["user", "operator"] = "user"

class UserLogin(BaseModel):
    username: str
    password: str

class User(BaseModel):
    id: str
    name: str
    username: str
    role: str
    created_at: datetime

class Location(BaseModel):
    lat: float
    lng: float
    address: str

class ParkingLotCreate(BaseModel):
    name: str
    location: Location
    total_slots: int
    price_per_hour: float
    amenities: List[str] = []
    image_base64: Optional[str] = None

class ParkingLot(BaseModel):
    id: str
    name: str
    location: Location
    total_slots: int
    available_slots: int
    price_per_hour: float
    amenities: List[str]
    operator_id: str
    image_base64: Optional[str] = None
    created_at: datetime
    prediction: Optional[dict] = None
    distance: Optional[float] = None

class ParkingLotUpdate(BaseModel):
    available_slots: int

class BookingCreate(BaseModel):
    parking_lot_id: str
    start_time: datetime
    duration_hours: float

class Booking(BaseModel):
    id: str
    user_id: str
    parking_lot_id: str
    slot_number: int
    start_time: datetime
    end_time: datetime
    duration_hours: float
    total_price: float
    status: Literal["pending", "confirmed", "active", "completed", "cancelled"]
    payment_status: Literal["pending", "completed", "failed"]
    payment_id: Optional[str] = None
    razorpay_order_id: Optional[str] = None
    created_at: datetime
    parking_lot: Optional[ParkingLot] = None

class PaymentOrderCreate(BaseModel):
    booking_id: str

class PaymentVerify(BaseModel):
    booking_id: str
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str

# ============== HELPER FUNCTIONS ==============

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=30)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_operator(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operator access required")
    return current_user

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km using Haversine formula"""
    R = 6371  # Earth's radius in km
    
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    
    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    return R * c

async def calculate_prediction(parking_lot_id: str, target_time: datetime = None) -> dict:
    """Calculate parking availability prediction based on historical data"""
    if target_time is None:
        target_time = datetime.utcnow()
    
    hour = target_time.hour
    day_of_week = target_time.weekday()
    
    # Get historical data for same hour and day of week
    historical = await db.historical_data.find({
        "parking_lot_id": parking_lot_id,
        "hour": hour,
        "day_of_week": day_of_week
    }).to_list(100)
    
    if not historical:
        return {
            "available": True,
            "confidence": "low",
            "typical_occupancy": 50,
            "message": "Limited historical data"
        }
    
    # Calculate average occupancy
    avg_occupancy = sum(h["occupancy_percentage"] for h in historical) / len(historical)
    
    confidence = "high" if len(historical) >= 10 else "medium" if len(historical) >= 5 else "low"
    
    return {
        "available": avg_occupancy < 90,
        "confidence": confidence,
        "typical_occupancy": round(avg_occupancy),
        "message": f"Usually {round(avg_occupancy)}% full at this time"
    }

async def record_historical_data(parking_lot_id: str, total_slots: int, available_slots: int):
    """Record historical occupancy data for predictions"""
    now = datetime.utcnow()
    occupancy_percentage = ((total_slots - available_slots) / total_slots) * 100
    
    await db.historical_data.insert_one({
        "id": str(uuid.uuid4()),
        "parking_lot_id": parking_lot_id,
        "timestamp": now,
        "hour": now.hour,
        "day_of_week": now.weekday(),
        "occupancy_percentage": occupancy_percentage,
        "total_slots": total_slots,
        "available_slots": available_slots
    })

# ============== AUTH ENDPOINTS ==============

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if username exists
    existing = await db.users.find_one({"username": user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "name": user_data.name,
        "username": user_data.username,
        "password_hash": hash_password(user_data.password),
        "role": user_data.role,
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(user)
    
    token = create_access_token({"sub": user_id, "role": user_data.role})
    
    return {
        "token": token,
        "user": User(
            id=user_id,
            name=user_data.name,
            username=user_data.username,
            role=user_data.role,
            created_at=user["created_at"]
        )
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"username": credentials.username})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user["id"], "role": user["role"]})
    
    return {
        "token": token,
        "user": User(
            id=user["id"],
            name=user["name"],
            username=user["username"],
            role=user["role"],
            created_at=user["created_at"]
        )
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return User(
        id=current_user["id"],
        name=current_user["name"],
        username=current_user["username"],
        role=current_user["role"],
        created_at=current_user["created_at"]
    )

# ============== PARKING LOT ENDPOINTS ==============

@api_router.post("/parking-lots")
async def create_parking_lot(lot_data: ParkingLotCreate, operator: dict = Depends(require_operator)):
    lot_id = str(uuid.uuid4())
    parking_lot = {
        "id": lot_id,
        "name": lot_data.name,
        "location": lot_data.location.dict(),
        "total_slots": lot_data.total_slots,
        "available_slots": lot_data.total_slots,
        "price_per_hour": lot_data.price_per_hour,
        "amenities": lot_data.amenities,
        "operator_id": operator["id"],
        "image_base64": lot_data.image_base64,
        "created_at": datetime.utcnow()
    }
    
    await db.parking_lots.insert_one(parking_lot)
    return {"id": lot_id, "message": "Parking lot created successfully"}

@api_router.get("/parking-lots/nearby")
async def get_nearby_parking(lat: float, lng: float, radius: float = 10, current_user: dict = Depends(get_current_user)):
    """Get parking lots near user location with predictions"""
    all_lots = await db.parking_lots.find().to_list(1000)
    
    nearby_lots = []
    for lot in all_lots:
        distance = calculate_distance(lat, lng, lot["location"]["lat"], lot["location"]["lng"])
        
        if distance <= radius:
            # Get prediction for this lot
            prediction = await calculate_prediction(lot["id"])
            
            nearby_lots.append(ParkingLot(
                id=lot["id"],
                name=lot["name"],
                location=Location(**lot["location"]),
                total_slots=lot["total_slots"],
                available_slots=lot["available_slots"],
                price_per_hour=lot["price_per_hour"],
                amenities=lot["amenities"],
                operator_id=lot["operator_id"],
                image_base64=lot.get("image_base64"),
                created_at=lot["created_at"],
                prediction=prediction,
                distance=round(distance, 2)
            ))
    
    # Sort by distance
    nearby_lots.sort(key=lambda x: x.distance if x.distance else float('inf'))
    
    return nearby_lots

@api_router.get("/parking-lots/my-lots")
async def get_my_parking_lots(operator: dict = Depends(require_operator)):
    """Get parking lots owned by operator"""
    lots = await db.parking_lots.find({"operator_id": operator["id"]}).to_list(1000)
    
    result = []
    for lot in lots:
        prediction = await calculate_prediction(lot["id"])
        result.append(ParkingLot(
            id=lot["id"],
            name=lot["name"],
            location=Location(**lot["location"]),
            total_slots=lot["total_slots"],
            available_slots=lot["available_slots"],
            price_per_hour=lot["price_per_hour"],
            amenities=lot["amenities"],
            operator_id=lot["operator_id"],
            image_base64=lot.get("image_base64"),
            created_at=lot["created_at"],
            prediction=prediction
        ))
    
    return result

@api_router.put("/parking-lots/{lot_id}/availability")
async def update_availability(lot_id: str, update: ParkingLotUpdate, operator: dict = Depends(require_operator)):
    """Update available slots for a parking lot"""
    lot = await db.parking_lots.find_one({"id": lot_id, "operator_id": operator["id"]})
    if not lot:
        raise HTTPException(status_code=404, detail="Parking lot not found")
    
    if update.available_slots < 0 or update.available_slots > lot["total_slots"]:
        raise HTTPException(status_code=400, detail="Invalid slot count")
    
    await db.parking_lots.update_one(
        {"id": lot_id},
        {"$set": {"available_slots": update.available_slots}}
    )
    
    # Record historical data
    await record_historical_data(lot_id, lot["total_slots"], update.available_slots)
    
    return {"message": "Availability updated"}

@api_router.get("/parking-lots/{lot_id}")
async def get_parking_lot(lot_id: str, current_user: dict = Depends(get_current_user)):
    """Get detailed parking lot information"""
    lot = await db.parking_lots.find_one({"id": lot_id})
    if not lot:
        raise HTTPException(status_code=404, detail="Parking lot not found")
    
    prediction = await calculate_prediction(lot_id)
    
    return ParkingLot(
        id=lot["id"],
        name=lot["name"],
        location=Location(**lot["location"]),
        total_slots=lot["total_slots"],
        available_slots=lot["available_slots"],
        price_per_hour=lot["price_per_hour"],
        amenities=lot["amenities"],
        operator_id=lot["operator_id"],
        image_base64=lot.get("image_base64"),
        created_at=lot["created_at"],
        prediction=prediction
    )

# ============== BOOKING ENDPOINTS ==============

@api_router.post("/bookings")
async def create_booking(booking_data: BookingCreate, current_user: dict = Depends(get_current_user)):
    """Create a new parking booking"""
    # Check parking lot availability
    lot = await db.parking_lots.find_one({"id": booking_data.parking_lot_id})
    if not lot:
        raise HTTPException(status_code=404, detail="Parking lot not found")
    
    if lot["available_slots"] <= 0:
        raise HTTPException(status_code=400, detail="No slots available")
    
    # Calculate end time and price
    end_time = booking_data.start_time + timedelta(hours=booking_data.duration_hours)
    total_price = lot["price_per_hour"] * booking_data.duration_hours
    
    # Create booking
    booking_id = str(uuid.uuid4())
    booking = {
        "id": booking_id,
        "user_id": current_user["id"],
        "parking_lot_id": booking_data.parking_lot_id,
        "slot_number": lot["total_slots"] - lot["available_slots"] + 1,
        "start_time": booking_data.start_time,
        "end_time": end_time,
        "duration_hours": booking_data.duration_hours,
        "total_price": total_price,
        "status": "pending",
        "payment_status": "pending",
        "payment_id": None,
        "razorpay_order_id": None,
        "created_at": datetime.utcnow()
    }
    
    await db.bookings.insert_one(booking)
    
    # Reserve the slot
    await db.parking_lots.update_one(
        {"id": booking_data.parking_lot_id},
        {"$inc": {"available_slots": -1}}
    )
    
    # Record historical data
    await record_historical_data(booking_data.parking_lot_id, lot["total_slots"], lot["available_slots"] - 1)
    
    return {"booking_id": booking_id, "total_price": total_price}

@api_router.get("/bookings/my-bookings")
async def get_my_bookings(current_user: dict = Depends(get_current_user)):
    """Get user's bookings"""
    bookings = await db.bookings.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(1000)
    
    result = []
    for booking in bookings:
        # Get parking lot details
        lot = await db.parking_lots.find_one({"id": booking["parking_lot_id"]})
        parking_lot = None
        if lot:
            parking_lot = ParkingLot(
                id=lot["id"],
                name=lot["name"],
                location=Location(**lot["location"]),
                total_slots=lot["total_slots"],
                available_slots=lot["available_slots"],
                price_per_hour=lot["price_per_hour"],
                amenities=lot["amenities"],
                operator_id=lot["operator_id"],
                image_base64=lot.get("image_base64"),
                created_at=lot["created_at"]
            )
        
        result.append(Booking(
            id=booking["id"],
            user_id=booking["user_id"],
            parking_lot_id=booking["parking_lot_id"],
            slot_number=booking["slot_number"],
            start_time=booking["start_time"],
            end_time=booking["end_time"],
            duration_hours=booking["duration_hours"],
            total_price=booking["total_price"],
            status=booking["status"],
            payment_status=booking["payment_status"],
            payment_id=booking.get("payment_id"),
            razorpay_order_id=booking.get("razorpay_order_id"),
            created_at=booking["created_at"],
            parking_lot=parking_lot
        ))
    
    return result

@api_router.put("/bookings/{booking_id}/cancel")
async def cancel_booking(booking_id: str, current_user: dict = Depends(get_current_user)):
    """Cancel a booking"""
    booking = await db.bookings.find_one({"id": booking_id, "user_id": current_user["id"]})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if booking["status"] in ["completed", "cancelled"]:
        raise HTTPException(status_code=400, detail="Cannot cancel this booking")
    
    # Update booking status
    await db.bookings.update_one(
        {"id": booking_id},
        {"$set": {"status": "cancelled"}}
    )
    
    # Release the slot
    await db.parking_lots.update_one(
        {"id": booking["parking_lot_id"]},
        {"$inc": {"available_slots": 1}}
    )
    
    return {"message": "Booking cancelled"}

# ============== PAYMENT ENDPOINTS ==============

@api_router.post("/payments/create-order")
async def create_payment_order(payment_data: PaymentOrderCreate, current_user: dict = Depends(get_current_user)):
    """Create Razorpay order for booking payment"""
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Payment service not configured. Please add Razorpay credentials.")
    
    booking = await db.bookings.find_one({"id": payment_data.booking_id, "user_id": current_user["id"]})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if booking["payment_status"] == "completed":
        raise HTTPException(status_code=400, detail="Payment already completed")
    
    # Create Razorpay order
    amount_paise = int(booking["total_price"] * 100)  # Convert to paise
    
    try:
        order = razorpay_client.order.create({
            "amount": amount_paise,
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "booking_id": payment_data.booking_id,
                "user_id": current_user["id"]
            }
        })
        
        # Update booking with order ID
        await db.bookings.update_one(
            {"id": payment_data.booking_id},
            {"$set": {"razorpay_order_id": order["id"]}}
        )
        
        return {
            "order_id": order["id"],
            "amount": amount_paise,
            "currency": "INR",
            "key_id": RAZORPAY_KEY_ID
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Payment order creation failed: {str(e)}")

@api_router.post("/payments/verify")
async def verify_payment(payment_data: PaymentVerify, current_user: dict = Depends(get_current_user)):
    """Verify Razorpay payment"""
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Payment service not configured")
    
    booking = await db.bookings.find_one({"id": payment_data.booking_id, "user_id": current_user["id"]})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Verify signature
    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': payment_data.razorpay_order_id,
            'razorpay_payment_id': payment_data.razorpay_payment_id,
            'razorpay_signature': payment_data.razorpay_signature
        })
        
        # Update booking
        await db.bookings.update_one(
            {"id": payment_data.booking_id},
            {"$set": {
                "payment_status": "completed",
                "payment_id": payment_data.razorpay_payment_id,
                "status": "confirmed"
            }}
        )
        
        return {"message": "Payment verified successfully", "status": "success"}
    except Exception as e:
        # Mark payment as failed
        await db.bookings.update_one(
            {"id": payment_data.booking_id},
            {"$set": {"payment_status": "failed"}}
        )
        raise HTTPException(status_code=400, detail=f"Payment verification failed: {str(e)}")

@api_router.get("/config/razorpay")
async def get_razorpay_config():
    """Get Razorpay configuration status"""
    return {
        "configured": bool(RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET),
        "key_id": RAZORPAY_KEY_ID if RAZORPAY_KEY_ID else None
    }

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
