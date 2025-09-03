from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date, time
from enum import Enum
import shutil
import mimetypes

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper functions for MongoDB serialization
def prepare_for_mongo(data):
    if isinstance(data.get('date'), date):
        data['date'] = data['date'].isoformat()
    if isinstance(data.get('time'), time):
        data['time'] = data['time'].strftime('%H:%M:%S')
    if isinstance(data.get('birth_date'), date):
        data['birth_date'] = data['birth_date'].isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item.get('date'), str):
        item['date'] = datetime.fromisoformat(item['date']).date()
    if isinstance(item.get('time'), str):
        item['time'] = datetime.strptime(item['time'], '%H:%M:%S').time()
    if isinstance(item.get('birth_date'), str):
        item['birth_date'] = datetime.fromisoformat(item['birth_date']).date()
    return item

# Enums
class PlayerPosition(str, Enum):
    GOALKEEPER = "Portiere"
    DEFENDER = "Difensore"
    MIDFIELDER = "Centrocampista"
    FORWARD = "Attaccante"

class PlayerStatus(str, Enum):
    RECOVERY = "Recupero"
    INJURED = "Infortunato"
    GOOD_CONDITION = "Buono stato"
    AVERAGE_CONDITION = "Stato mediocre"
    OUT_OF_FORM = "Fuori forma"

class TrainingStatus(str, Enum):
    SCHEDULED = "Programmato"
    COMPLETED = "Completato"
    CANCELLED = "Annullato"

class AttendanceStatus(str, Enum):
    PRESENT = "Presente"
    ABSENT = "Assente"
    LATE = "Ritardo"
    EXCUSED = "Giustificato"

# Models
class Player(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    surname: str
    birth_date: date
    position: PlayerPosition
    jersey_number: Optional[int] = None
    parent_email: Optional[str] = None
    parent_phone: Optional[str] = None
    notes: Optional[str] = None
    # New status and physical fields
    status: PlayerStatus = PlayerStatus.GOOD_CONDITION
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    jump_cm: Optional[float] = None
    sprint_10m_seconds: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PlayerCreate(BaseModel):
    name: str
    surname: str
    birth_date: date
    position: PlayerPosition
    jersey_number: Optional[int] = None
    parent_email: Optional[str] = None
    parent_phone: Optional[str] = None
    notes: Optional[str] = None
    status: PlayerStatus = PlayerStatus.GOOD_CONDITION
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    jump_cm: Optional[float] = None
    sprint_10m_seconds: Optional[float] = None

class Exercise(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    duration_minutes: int
    equipment_needed: Optional[str] = None
    difficulty_level: int = Field(ge=1, le=5)
    file_path: Optional[str] = None
    file_name: Optional[str] = None
    file_type: Optional[str] = None

class ExerciseCreate(BaseModel):
    name: str
    description: str
    duration_minutes: int
    equipment_needed: Optional[str] = None
    difficulty_level: int = Field(ge=1, le=5)

class Training(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    date: date
    time: time
    duration_minutes: int
    location: str
    exercises: List[str] = []  # Exercise IDs
    notes: Optional[str] = None
    status: TrainingStatus = TrainingStatus.SCHEDULED
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TrainingCreate(BaseModel):
    title: str
    date: date
    time: time
    duration_minutes: int
    location: str
    exercises: List[str] = []
    notes: Optional[str] = None

class Attendance(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    training_id: str
    player_id: str
    status: AttendanceStatus
    notes: Optional[str] = None
    recorded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AttendanceCreate(BaseModel):
    training_id: str
    player_id: str
    status: AttendanceStatus
    notes: Optional[str] = None

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    recipients: List[str] = []  # Player IDs whose parents will receive the message
    sent_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    sender: str = "Allenatore"

class MessageCreate(BaseModel):
    title: str
    content: str
    recipients: List[str] = []

# Player endpoints
@api_router.post("/players", response_model=Player)
async def create_player(player_data: PlayerCreate):
    player_dict = player_data.dict()
    player_obj = Player(**player_dict)
    player_dict = prepare_for_mongo(player_obj.dict())
    await db.players.insert_one(player_dict)
    return player_obj

@api_router.get("/players", response_model=List[Player])
async def get_players():
    players = await db.players.find().to_list(1000)
    return [Player(**parse_from_mongo(player)) for player in players]

@api_router.get("/players/{player_id}", response_model=Player)
async def get_player(player_id: str):
    player = await db.players.find_one({"id": player_id})
    if not player:
        raise HTTPException(status_code=404, detail="Giocatore non trovato")
    return Player(**parse_from_mongo(player))

@api_router.put("/players/{player_id}", response_model=Player)
async def update_player(player_id: str, player_data: PlayerCreate):
    player_dict = player_data.dict()
    updated_player = Player(id=player_id, **player_dict)
    player_dict = prepare_for_mongo(updated_player.dict())
    
    result = await db.players.replace_one({"id": player_id}, player_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Giocatore non trovato")
    return updated_player

@api_router.delete("/players/{player_id}")
async def delete_player(player_id: str):
    result = await db.players.delete_one({"id": player_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Giocatore non trovato")
    return {"message": "Giocatore eliminato con successo"}

# Exercise endpoints
@api_router.post("/exercises", response_model=Exercise)
async def create_exercise(exercise_data: ExerciseCreate):
    exercise_dict = exercise_data.dict()
    exercise_obj = Exercise(**exercise_dict)
    await db.exercises.insert_one(exercise_obj.dict())
    return exercise_obj

@api_router.post("/exercises/{exercise_id}/upload")
async def upload_exercise_file(exercise_id: str, file: UploadFile = File(...)):
    # Check if exercise exists
    exercise = await db.exercises.find_one({"id": exercise_id})
    if not exercise:
        raise HTTPException(status_code=404, detail="Esercizio non trovato")
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "application/pdf"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400, 
            detail="Tipo di file non supportato. Sono consentiti solo JPEG, PNG, GIF e PDF"
        )
    
    # Create unique filename
    file_extension = file.filename.split(".")[-1] if "." in file.filename else ""
    unique_filename = f"{exercise_id}_{uuid.uuid4().hex[:8]}.{file_extension}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Errore nel salvataggio del file: {str(e)}")
    
    # Update exercise with file info
    await db.exercises.update_one(
        {"id": exercise_id},
        {
            "$set": {
                "file_path": str(file_path),
                "file_name": file.filename,
                "file_type": file.content_type
            }
        }
    )
    
    return {
        "message": "File caricato con successo",
        "filename": file.filename,
        "file_type": file.content_type
    }

@api_router.get("/exercises/{exercise_id}/file")
async def get_exercise_file(exercise_id: str):
    exercise = await db.exercises.find_one({"id": exercise_id})
    if not exercise or not exercise.get("file_path"):
        raise HTTPException(status_code=404, detail="File non trovato")
    
    file_path = Path(exercise["file_path"])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File non trovato sul server")
    
    # Determine media type
    media_type = exercise.get("file_type", "application/octet-stream")
    
    return FileResponse(
        path=file_path,
        media_type=media_type,
        filename=exercise.get("file_name", "file")
    )

@api_router.delete("/exercises/{exercise_id}/file")
async def delete_exercise_file(exercise_id: str):
    exercise = await db.exercises.find_one({"id": exercise_id})
    if not exercise:
        raise HTTPException(status_code=404, detail="Esercizio non trovato")
    
    if exercise.get("file_path"):
        file_path = Path(exercise["file_path"])
        if file_path.exists():
            file_path.unlink()
    
    # Remove file info from database
    await db.exercises.update_one(
        {"id": exercise_id},
        {
            "$unset": {
                "file_path": "",
                "file_name": "",
                "file_type": ""
            }
        }
    )
    
    return {"message": "File eliminato con successo"}

@api_router.get("/exercises", response_model=List[Exercise])
async def get_exercises():
    exercises = await db.exercises.find().to_list(1000)
    return [Exercise(**exercise) for exercise in exercises]

@api_router.delete("/exercises/{exercise_id}")
async def delete_exercise(exercise_id: str):
    # First, delete associated file if exists
    exercise = await db.exercises.find_one({"id": exercise_id})
    if exercise and exercise.get("file_path"):
        file_path = Path(exercise["file_path"])
        if file_path.exists():
            file_path.unlink()
    
    # Delete exercise from database
    result = await db.exercises.delete_one({"id": exercise_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Esercizio non trovato")
    return {"message": "Esercizio eliminato con successo"}

# Training endpoints
@api_router.post("/trainings", response_model=Training)
async def create_training(training_data: TrainingCreate):
    training_dict = training_data.dict()
    training_obj = Training(**training_dict)
    training_dict = prepare_for_mongo(training_obj.dict())
    await db.trainings.insert_one(training_dict)
    return training_obj

@api_router.get("/trainings", response_model=List[Training])
async def get_trainings():
    trainings = await db.trainings.find().to_list(1000)
    return [Training(**parse_from_mongo(training)) for training in trainings]

@api_router.get("/trainings/{training_id}", response_model=Training)
async def get_training(training_id: str):
    training = await db.trainings.find_one({"id": training_id})
    if not training:
        raise HTTPException(status_code=404, detail="Allenamento non trovato")
    return Training(**parse_from_mongo(training))

@api_router.put("/trainings/{training_id}", response_model=Training)
async def update_training(training_id: str, training_data: TrainingCreate):
    training_dict = training_data.dict()
    updated_training = Training(id=training_id, **training_dict)
    training_dict = prepare_for_mongo(updated_training.dict())
    
    result = await db.trainings.replace_one({"id": training_id}, training_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Allenamento non trovato")
    return updated_training

@api_router.delete("/trainings/{training_id}")
async def delete_training(training_id: str):
    result = await db.trainings.delete_one({"id": training_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Allenamento non trovato")
    return {"message": "Allenamento eliminato con successo"}

# Attendance endpoints
@api_router.post("/attendance", response_model=Attendance)
async def create_attendance(attendance_data: AttendanceCreate):
    attendance_dict = attendance_data.dict()
    attendance_obj = Attendance(**attendance_dict)
    await db.attendances.insert_one(attendance_obj.dict())
    return attendance_obj

@api_router.get("/attendance/training/{training_id}", response_model=List[Attendance])
async def get_training_attendance(training_id: str):
    attendances = await db.attendances.find({"training_id": training_id}).to_list(1000)
    return [Attendance(**attendance) for attendance in attendances]

@api_router.get("/attendance/player/{player_id}", response_model=List[Attendance])
async def get_player_attendance(player_id: str):
    attendances = await db.attendances.find({"player_id": player_id}).to_list(1000)
    return [Attendance(**attendance) for attendance in attendances]

# Message endpoints
@api_router.post("/messages", response_model=Message)
async def create_message(message_data: MessageCreate):
    message_dict = message_data.dict()
    message_obj = Message(**message_dict)
    await db.messages.insert_one(message_obj.dict())
    return message_obj

@api_router.get("/messages", response_model=List[Message])
async def get_messages():
    messages = await db.messages.find().sort("sent_at", -1).to_list(1000)
    return [Message(**message) for message in messages]

# Statistics endpoints
@api_router.get("/stats/player/{player_id}")
async def get_player_stats(player_id: str):
    # Get attendance stats
    attendances = await db.attendances.find({"player_id": player_id}).to_list(1000)
    total_trainings = len(attendances)
    present_count = len([a for a in attendances if a["status"] == "Presente"])
    attendance_rate = (present_count / total_trainings * 100) if total_trainings > 0 else 0
    
    return {
        "player_id": player_id,
        "total_trainings": total_trainings,
        "present_count": present_count,
        "absent_count": total_trainings - present_count,
        "attendance_rate": round(attendance_rate, 2)
    }

@api_router.get("/stats/training/{training_id}")
async def get_training_stats(training_id: str):
    # Get training attendance stats
    attendances = await db.attendances.find({"training_id": training_id}).to_list(1000)
    total_players = len(attendances)
    present_count = len([a for a in attendances if a["status"] == "Presente"])
    
    training = await db.trainings.find_one({"id": training_id})
    if not training:
        raise HTTPException(status_code=404, detail="Allenamento non trovato")
    
    return {
        "training_id": training_id,
        "training_title": training["title"],
        "date": training["date"],
        "total_players": total_players,
        "present_count": present_count,
        "absent_count": total_players - present_count,
        "attendance_rate": round((present_count / total_players * 100) if total_players > 0 else 0, 2)
    }

@api_router.get("/stats/overview")
async def get_overview_stats():
    # Get general statistics
    players_count = await db.players.count_documents({})
    trainings_count = await db.trainings.count_documents({})
    exercises_count = await db.exercises.count_documents({})
    
    # Get recent attendance stats
    recent_trainings = await db.trainings.find().sort("date", -1).limit(10).to_list(10)
    total_attendance = 0
    total_possible = 0
    
    for training in recent_trainings:
        attendances = await db.attendances.find({"training_id": training["id"]}).to_list(1000)
        total_possible += len(attendances)
        total_attendance += len([a for a in attendances if a["status"] == "Presente"])
    
    overall_attendance_rate = (total_attendance / total_possible * 100) if total_possible > 0 else 0
    
    return {
        "total_players": players_count,
        "total_trainings": trainings_count,
        "total_exercises": exercises_count,
        "overall_attendance_rate": round(overall_attendance_rate, 2),
        "recent_trainings_analyzed": len(recent_trainings)
    }

# Include the router in the main app
app.include_router(api_router)

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()