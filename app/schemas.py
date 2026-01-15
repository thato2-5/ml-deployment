from pydantic import BaseModel
from typing import List, Optional, Dict

class PredictionInput(BaseModel):
    features: List[float]
    model_version: Optional[str] = "default"

class PredictionResponse(BaseModel):
    prediction: int
    probabilities: List[float]
    class_0_prob: float
    class_1_prob: float
    model_version: str

class HealthResponse(BaseModel):
    status: str
    message: str
    model_loaded: bool
    
# Schemas for NLP Icons
class IconRequest(BaseModel):
    icon_name: str
    size: Optional[int] = 100
    color: Optional[str] = "#4a6fa5"
    rotation: Optional[int] = 0
    animation_type: Optional[str] = "spin"
    animation_duration: Optional[float] = 2.0
    style: Optional[str] = "solid"

class IconResponse(BaseModel):
    name: str
    display_name: str
    keywords: List[str]
    category: str
    unicode: str
    styles: List[str]
    score: float
    match_type: str
