from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, field_validator
from fastapi.staticfiles import StaticFiles
from typing import Optional, List
import sqlite3
from datetime import datetime
import hashlib
import secrets

app = FastAPI(title="Plant Disease Management API", version="1.0.0")
app.mount("/admin", StaticFiles(directory="../frontend", html=True), name="frontend")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# Database Configuration
DATABASE = "plant_diseases.db"

# Pydantic Models for Validation

class DiseaseCreate(BaseModel):
    """Model for creating a new disease"""
    name: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=10, max_length=1000)
    symptoms: Optional[str] = Field(None, max_length=500)
    treatment: Optional[str] = Field(None, max_length=500)
    image_url: Optional[str] = Field(None, max_length=500)
    severity: str = Field(..., pattern="^(low|medium|high)$")

    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        if not v.strip():
            raise ValueError('ชื่อโรคต้องไม่เป็นค่าว่าง')
        return v.strip()

    @field_validator('description')
    @classmethod
    def validate_description(cls, v):
        if not v.strip():
            raise ValueError('คำอธิบายต้องไม่เป็นค่าว่าง')
        return v.strip()

class DiseaseUpdate(BaseModel):
    """Model for updating a disease"""
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    description: Optional[str] = Field(None, min_length=10, max_length=1000)
    symptoms: Optional[str] = Field(None, max_length=500)
    treatment: Optional[str] = Field(None, max_length=500)
    image_url: Optional[str] = Field(None, max_length=500)
    severity: Optional[str] = Field(None, pattern="^(low|medium|high)$")

class DiseaseResponse(BaseModel):
    """Model for disease response"""
    id: int
    name: str
    description: str
    symptoms: Optional[str]
    treatment: Optional[str]
    image_url: Optional[str]
    severity: str
    created_at: str
    updated_at: str

class UserRegister(BaseModel):
    """Model for user registration"""
    username: str = Field(..., min_length=3, max_length=50)
    email: str = Field(..., pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    password: str = Field(..., min_length=6)
    is_admin: bool = False

class UserLogin(BaseModel):
    """Model for user login"""
    username: str
    password: str

# Database Functions

def get_db_connection():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_database():
    """Initialize database with tables"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create diseases table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS diseases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            description TEXT NOT NULL,
            symptoms TEXT,
            treatment TEXT,
            image_url TEXT,
            severity TEXT NOT NULL CHECK(severity IN ('low', 'medium', 'high')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            is_admin BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create tokens table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT NOT NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Insert sample data if table is empty
    cursor.execute("SELECT COUNT(*) FROM diseases")
    if cursor.fetchone()[0] == 0:
        sample_diseases = [
            ('โรคใบจุด', 'โรคที่เกิดจากเชื้อรา ทำให้ใบมีจุดสีน้ำตาล', 'ใบมีจุดสีน้ำตาลกลม', 'ใช้สารป้องกันกำจัดเชื้อรา', 'https://example.com/leaf-spot.jpg', 'medium'),
            ('โรคใบไหม้', 'โรคที่ทำให้ใบไหม้เหี่ยว', 'ขอบใบเหลือง แห้งไหม้', 'ตัดทิ้งส่วนที่เป็นโรค พ่นสารป้องกัน', 'https://example.com/leaf-burn.jpg', 'high'),
            ('โรครากเน่า', 'เชื้อราทำลายระบบราก', 'รากเน่าสีดำ ต้นเหี่ยว', 'ปรับปรุงการระบายน้ำ ใช้สารป้องกัน', 'https://example.com/root-rot.jpg', 'high'),
            ('โรคใบด่าง', 'ไวรัสทำให้ใบมีลายด่าง', 'ใบมีลายด่างสีเหลือง-เขียว', 'กำจัดแมลงพาหะ ถอนต้นที่เป็นโรค', 'https://example.com/mosaic.jpg', 'low'),
        ]
        cursor.executemany(
            'INSERT INTO diseases (name, description, symptoms, treatment, image_url, severity) VALUES (?, ?, ?, ?, ?, ?)',
            sample_diseases
        )
    
    conn.commit()
    conn.close()

def hash_password(password: str) -> str:
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token() -> str:
    """Generate random token"""
    return secrets.token_urlsafe(32)

# Authentication Functions

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify authentication token"""
    token = credentials.credentials
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT u.id, u.username, u.is_admin 
        FROM tokens t
        JOIN users u ON t.user_id = u.id
        WHERE t.token = ?
    ''', (token,))
    
    user = cursor.fetchone()
    conn.close()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
    
    return {
        "id": user[0],
        "username": user[1],
        "is_admin": bool(user[2])
    }

async def verify_admin(current_user: dict = Depends(verify_token)):
    """Verify admin privileges"""
    if not current_user["is_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    return current_user

# API Endpoints

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    init_database()

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Plant Disease Management API",
        "version": "1.0.0",
        "endpoints": {
            "diseases": "/api/diseases",
            "register": "/api/register",
            "login": "/api/login"
        }
    }

# Authentication Endpoints

@app.post("/api/register", status_code=status.HTTP_201_CREATED)
async def register_user(user: UserRegister):
    """Register a new user"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Check if username or email already exists
        cursor.execute("SELECT id FROM users WHERE username = ? OR email = ?", (user.username, user.email))
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username or email already exists"
            )
        
        # Hash password and insert user
        password_hash = hash_password(user.password)
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, is_admin) VALUES (?, ?, ?, ?)",
            (user.username, user.email, password_hash, user.is_admin)
        )
        conn.commit()
        
        return {"message": "User registered successfully", "username": user.username}
    
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already exists"
        )
    finally:
        conn.close()

@app.post("/api/login")
async def login_user(credentials: UserLogin):
    """Login user and return token"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        password_hash = hash_password(credentials.password)
        cursor.execute(
            "SELECT id, username, is_admin FROM users WHERE username = ? AND password_hash = ?",
            (credentials.username, password_hash)
        )
        
        user = cursor.fetchone()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password"
            )
        
        # Generate and store token
        token = generate_token()
        cursor.execute(
            "INSERT INTO tokens (user_id, token) VALUES (?, ?)",
            (user[0], token)
        )
        conn.commit()
        
        return {
            "token": token,
            "user": {
                "id": user[0],
                "username": user[1],
                "is_admin": bool(user[2])
            }
        }
    
    finally:
        conn.close()

@app.post("/api/logout")
async def logout_user(current_user: dict = Depends(verify_token), credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Logout user by invalidating token"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM tokens WHERE token = ?", (credentials.credentials,))
    conn.commit()
    conn.close()
    
    return {"message": "Logged out successfully"}

# CRUD Endpoints for Diseases

@app.get("/api/diseases", response_model=List[DiseaseResponse])
async def get_all_diseases(
    severity: Optional[str] = None,
    search: Optional[str] = None
):
    """
    READ - Get all diseases with optional filtering
    
    Query Parameters:
    - severity: Filter by severity (low, medium, high)
    - search: Search in name or description
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM diseases WHERE 1=1"
    params = []
    
    if severity:
        query += " AND severity = ?"
        params.append(severity)
    
    if search:
        query += " AND (name LIKE ? OR description LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%"])
    
    query += " ORDER BY created_at DESC"
    
    cursor.execute(query, params)
    diseases = cursor.fetchall()
    conn.close()
    
    return [dict(disease) for disease in diseases]

@app.get("/api/diseases/{disease_id}", response_model=DiseaseResponse)
async def get_disease(disease_id: int):
    """READ - Get a specific disease by ID"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM diseases WHERE id = ?", (disease_id,))
    disease = cursor.fetchone()
    conn.close()
    
    if not disease:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Disease with ID {disease_id} not found"
        )
    
    return dict(disease)

@app.post("/api/diseases", response_model=DiseaseResponse, status_code=status.HTTP_201_CREATED)
async def create_disease(disease: DiseaseCreate, current_user: dict = Depends(verify_admin)):
    """CREATE - Create a new disease (Admin only)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO diseases (name, description, symptoms, treatment, image_url, severity)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            disease.name,
            disease.description,
            disease.symptoms,
            disease.treatment,
            disease.image_url,
            disease.severity
        ))
        conn.commit()
        
        disease_id = cursor.lastrowid
        cursor.execute("SELECT * FROM diseases WHERE id = ?", (disease_id,))
        new_disease = cursor.fetchone()
        
        return dict(new_disease)
    
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Disease with this name already exists"
        )
    finally:
        conn.close()

@app.put("/api/diseases/{disease_id}", response_model=DiseaseResponse)
async def update_disease(
    disease_id: int,
    disease: DiseaseUpdate,
    current_user: dict = Depends(verify_admin)
):
    """UPDATE - Update an existing disease (Admin only)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if disease exists
    cursor.execute("SELECT * FROM diseases WHERE id = ?", (disease_id,))
    existing = cursor.fetchone()
    
    if not existing:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Disease with ID {disease_id} not found"
        )
    
    # Build update query dynamically
    update_fields = []
    params = []
    
    if disease.name is not None:
        update_fields.append("name = ?")
        params.append(disease.name)
    if disease.description is not None:
        update_fields.append("description = ?")
        params.append(disease.description)
    if disease.symptoms is not None:
        update_fields.append("symptoms = ?")
        params.append(disease.symptoms)
    if disease.treatment is not None:
        update_fields.append("treatment = ?")
        params.append(disease.treatment)
    if disease.image_url is not None:
        update_fields.append("image_url = ?")
        params.append(disease.image_url)
    if disease.severity is not None:
        update_fields.append("severity = ?")
        params.append(disease.severity)
    
    if not update_fields:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    update_fields.append("updated_at = CURRENT_TIMESTAMP")
    params.append(disease_id)
    
    query = f"UPDATE diseases SET {', '.join(update_fields)} WHERE id = ?"
    
    try:
        cursor.execute(query, params)
        conn.commit()
        
        cursor.execute("SELECT * FROM diseases WHERE id = ?", (disease_id,))
        updated_disease = cursor.fetchone()
        
        return dict(updated_disease)
    
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Disease with this name already exists"
        )
    finally:
        conn.close()

@app.delete("/api/diseases/{disease_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_disease(disease_id: int, current_user: dict = Depends(verify_admin)):
    """DELETE - Delete a disease (Admin only)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM diseases WHERE id = ?", (disease_id,))
    disease = cursor.fetchone()
    
    if not disease:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Disease with ID {disease_id} not found"
        )
    
    cursor.execute("DELETE FROM diseases WHERE id = ?", (disease_id,))
    conn.commit()
    conn.close()
    
    return None

# Statistics Endpoint

@app.get("/api/diseases/stats/summary")
async def get_disease_statistics():
    """Get disease statistics"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN severity = 'low' THEN 1 ELSE 0 END) as low,
            SUM(CASE WHEN severity = 'medium' THEN 1 ELSE 0 END) as medium,
            SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END) as high
        FROM diseases
    ''')
    
    stats = cursor.fetchone()
    conn.close()
    
    return {
        "total": stats[0],
        "low": stats[1],
        "medium": stats[2],
        "high": stats[3]
    }

# Health Check

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)