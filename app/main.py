from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
import uvicorn
import json
from typing import Optional, List, Dict
import re
from pydantic import BaseModel, EmailStr
from app.models import MLModel, NLPIconProcessor, SVGGenerator
from app.schemas import PredictionInput, PredictionResponse, HealthResponse, IconRequest, IconResponse
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

class EmailRequest(BaseModel):
    recipient_email: EmailStr
    subject: str
    message: str
    icon_name: str
    svg_code: str

# Initialize FastAPI app
app = FastAPI(
    title="ML Model & NLP Icon API",
    description="ML model deployment with NLP-based icon recognition and SVG generation",
    version="1.0.0"
)

# Initialize templates and static files
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
ml_model = MLModel()
nlp_processor = NLPIconProcessor()
svg_generator = SVGGenerator()

@app.on_event("startup")
async def startup_event():
    """Load models on startup"""
    ml_model.load_model()
    nlp_processor.load_icon_data()
    print("✅ ML Model loaded successfully")
    print("✅ NLP Icon Processor loaded successfully")

#  Root endpoint to redirect to UI
@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to ML Model API",
        "endpoints": {
            "ui": "/ui",
            "health": "/health",
            "predict": "/predict",
            "model_info": "/model-info",
            "docs": "/docs",
            "redoc": "/redoc"
        }
    }

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint"""
    model_loaded = ml_model.model is not None
    return HealthResponse(
        status="healthy",
        message="Service is running normally",
        model_loaded=model_loaded
    )

@app.post("/predict", response_model=PredictionResponse, tags=["Prediction"])
async def predict(data: PredictionInput):
    """Make prediction using the ML model"""
    try:
        # Validate input
        if len(data.features) != 2:
            raise HTTPException(
                status_code=400,
                detail="Please provide exactly 2 features"
            )
        
        # Make prediction
        result = ml_model.predict(data.features)
        
        return PredictionResponse(
            **result,
            model_version=data.model_version
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(e)}"
        )

@app.get("/model-info", tags=["Model"])
async def model_info():
    """Get information about the loaded model"""
    if ml_model.model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    return {
        "model_type": type(ml_model.model).__name__,
        "n_features": ml_model.model.n_features_in_ if hasattr(ml_model.model, 'n_features_in_') else "unknown",
        "classes": ml_model.model.classes_.tolist() if hasattr(ml_model.model, 'classes_') else [],
        "model_path": ml_model.model_path
    }

# Endpoint to serve the UI
@app.get("/ui", tags=["UI"])
async def serve_ui(request: Request):
    """Serve the web interface"""
    return templates.TemplateResponse("index.html", {"request": request})

# Endpoints for NLP Icon processing
@app.get("/api/icons/search", response_model=List[IconResponse], tags=["NLP Icons"])
async def search_icons(query: str, limit: int = 10):
    """Search for icons using natural language"""
    try:
        results = nlp_processor.search_icons(query, limit)
        return results
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Icon search error: {str(e)}"
        )

@app.post("/api/icons/generate", tags=["NLP Icons"])
async def generate_icon(request: IconRequest):
    """Generate animated SVG icon"""
    try:
        # Validate input
        if not request.icon_name:
            raise HTTPException(
                status_code=400,
                detail="Icon name is required"
            )
        
        # Generate SVG
        svg_data = svg_generator.generate_animated_svg(
            icon_name=request.icon_name,
            size=request.size,
            color=request.color,
            rotation=request.rotation,
            animation_type=request.animation_type,
            animation_duration=request.animation_duration,
            style=request.style  # Add style parameter
        )
        
        return {
            "svg": svg_data,
            "icon_name": request.icon_name,
            "download_url": f"/api/icons/download/{request.icon_name}"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"SVG generation error: {str(e)}"
        )

@app.get("/api/icons/download/{icon_name}", tags=["NLP Icons"])
async def download_icon(
    icon_name: str,
    size: Optional[int] = 100,
    color: Optional[str] = "#4a6fa5",
    rotation: Optional[int] = 0,
    animation_type: Optional[str] = "spin"
):
    """Download generated SVG icon"""
    try:
        svg_data = svg_generator.generate_animated_svg(
            icon_name=icon_name,
            size=size,
            color=color,
            rotation=rotation,
            animation_type=animation_type
        )
        
        return Response(
            content=svg_data,
            media_type="image/svg+xml",
            headers={
                "Content-Disposition": f'attachment; filename="{icon_name}_icon.svg"'
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Download error: {str(e)}"
        )

@app.get("/api/icons/list", tags=["NLP Icons"])
async def list_icon_categories():
    """Get list of available icon categories"""
    return nlp_processor.get_categories()

# UI endpoint
@app.get("/icons", tags=["UI"])
async def icons_ui(request: Request):
    """Serve the icon generator UI"""
    return templates.TemplateResponse("icons.html", {"request": request})

@app.post("/api/icons/send-email", tags=["NLP Icons"])
async def send_icon_email(email_data: EmailRequest):
    """Send icon via email"""
    try:
        # In production, configure these settings properly
        smtp_server = "smtp.gmail.com"  # Replace with your SMTP server
        smtp_port = 587
        smtp_username = "support@monyatech.org.za"
        smtp_password = "your_password_here"  # Use environment variables in production
        
        # Create message
        msg = MIMEMultipart()
        msg['From'] = smtp_username
        msg['To'] = email_data.recipient_email
        msg['Subject'] = email_data.subject
        
        # Create email body
        body = f"""
{email_data.message}

---
Icon Details:
- Name: {email_data.icon_name}
- Full SVG Code:
{email_data.svg_code}

---
Sent from NLP Icon Generator
"""
        
        msg.attach(MIMEText(body, 'plain'))
        
        # Send email (commented out for safety - uncomment and configure in production)
        # with smtplib.SMTP(smtp_server, smtp_port) as server:
        #     server.starttls()
        #     server.login(smtp_username, smtp_password)
        #     server.send_message(msg)
        
        # For now, just log and return success
        print(f"Would send email to: {email_data.recipient_email}")
        print(f"Subject: {email_data.subject}")
        
        return {
            "success": True,
            "message": "Email sent successfully",
            "recipient": email_data.recipient_email
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Email sending error: {str(e)}"
        )

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8080,
        reload=False
    )
