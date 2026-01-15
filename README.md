# NLP Icon Generator & ML Model API

## Overview
The NLP Icon Generator & ML Model API is a comprehensive web application that combines machine learning model deployment with natural language processing for icon generation. The system provides two main functionalities:

- **ML Model API**: A FastAPI-based service for deploying and serving machine learning models with real-time predictions
- **NLP Icon Generator**: An intelligent icon search and generation system using natural language queries and SVG animations

This application demonstrates modern full-stack development practices with Python, FastAPI, JavaScript, and interactive web interfaces.

## Features

### ML Model API
- Real-time predictions with logistic regression model
- Interactive dashboard for model monitoring
- Health checks and model status tracking
- Probability visualization with Chart.js
- RESTful API endpoints with OpenAPI documentation

### NLP Icon Generator
- Natural language icon search using keyword matching
- Intelligent icon recognition with similarity scoring
- Animated SVG generation with customizable parameters
- Real-time preview of generated icons
- Multiple export options (SVG, PNG, code)
- Email sharing functionality with SVG attachments

### Technical Features
- FastAPI backend with automatic OpenAPI documentation
- Responsive Bootstrap 5 UI with custom CSS styling
- Real-time updates without page reloads
- Interactive visualizations with Chart.js
- File download and clipboard integration
- Cross-origin resource sharing (CORS) support
- Modular code structure for easy maintenance

## Project Structure

ml-deployment/
├── app/
│ ├── init.py
│ ├── main.py # FastAPI application
│ ├── models.py # ML model class
│ ├── icon_models.py # NLP icon processor and SVG generator
│ ├── schemas.py # Pydantic schemas
│ ├── static/
│ │ ├── css/
│ │ │ ├── style.css
│ │ │ └── icons.css
│ │ └── js/
│ │ ├── main.js
│ │ └── icons.js
│ └── templates/
│ ├── index.html
│ └── icons.html
├── Dockerfile # Docker configuration
├── requirements.txt # Python dependencies
├── .dockerignore # Docker ignore file
├── test_api.py # API testing script
└── README.md # This file


## System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[Web Interface]
        Dashboard[ML Dashboard]
        IconUI[Icon Generator UI]
        Charts[Chart.js Visualizations]
    end
    
    subgraph "Backend Layer"
        API[FastAPI Server]
        ML[ML Model Service]
        NLP[NLP Icon Processor]
        SVG[SVG Generator]
    end
    
    subgraph "Data Layer"
        Model[Model Files]
        IconData[Icon Database]
        Cache[In-memory Cache]
    end
    
    UI --> API
    Dashboard --> ML
    IconUI --> NLP
    IconUI --> SVG
    
    API --> ML
    API --> NLP
    API --> SVG
    
    ML --> Model
    NLP --> IconData
    SVG --> IconData
    
    API --> Cache
```

## Architecture Components

```mermaid
sequenceDiagram
    participant User as User
    participant Frontend as Frontend UI
    participant API as FastAPI Backend
    participant ML as ML Model
    participant NLP as NLP Processor
    participant SVG as SVG Generator
    
    User->>Frontend: Access Application
    Frontend->>API: Load Health Status
    API-->>Frontend: System Status
    
    alt ML Prediction Path
        User->>Frontend: Input Features
        Frontend->>API: POST /predict
        API->>ML: Make Prediction
        ML-->>API: Prediction Results
        API-->>Frontend: JSON Response
        Frontend->>User: Display Results
    else Icon Generation Path
        User->>Frontend: Search Query
        Frontend->>API: GET /api/icons/search
        API->>NLP: Process Query
        NLP-->>API: Search Results
        API-->>Frontend: Icon List
        User->>Frontend: Select & Customize Icon
        Frontend->>API: POST /api/icons/generate
        API->>SVG: Generate SVG
        SVG-->>API: SVG Data
        API-->>Frontend: Generated Icon
        Frontend->>User: Display & Export Options
    end
```

Installation & Setup
Prerequisites

    Python 3.8+

    Node.js (for development tools)

    Git

Step-by-Step Installation
## 1. Clone the Repository

```bash
git clone https://github.com/yourusername/nlp-icon-generator.git
cd nlp-icon-generator
```

## 2. Set Up Python Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## 3. Install Frontend Dependencies

```bash
# The application uses CDN for frontend libraries
# No npm installation required
```

## 4. Initialize the Application

```bash
# The application will create necessary files on first run
python -m uvicorn app.main:app --reload
```

API Endpoints
ML Model API

Endpoint	Method	Description	                    Parameters
---------------------------------------------------------------
/	        GET	    Root endpoint with API info	    None
---------------------------------------------------------------
/health	    GET	    Health check endpoint	        None
---------------------------------------------------------------
/predict	POST	Make predictions with ML model	features: List[float]
---------------------------------------------------------------
/model-info	GET	    Get model information	        None
---------------------------------------------------------------
/docs	    GET	    Interactive API documentation	None
---------------------------------------------------------------
/redoc	    GET	    Alternative API documentation	None
---------------------------------------------------------------
/ui	        GET	    ML Dashboard UI	                None
---------------------------------------------------------------
/icons	    GET	    Icon Generator UI	            None

NLP Icon API

Endpoint	                    Method	Description	                Parameters
------------------------------------------------------------------------------
/api/icons/search	            GET	    Search icons using NLP	    query: str, limit: int
------------------------------------------------------------------------------
/api/icons/generate	            POST	Generate animated SVG icon	JSON body (IconRequest)
------------------------------------------------------------------------------
/api/icons/download/{icon_name}	GET	    Download generated SVG	    size, color, rotation, animation
------------------------------------------------------------------------------
/api/icons/list                 GET     List icon categories	    None
------------------------------------------------------------------------------
/api/icons/send-email           POST    Send icon via email         JSON body (EmailRequest)

Request/Response Examples
ML Prediction

```bash
curl -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{"features": [3.0, 4.0], "model_version": "v1.0"}'
```

Response:

```json
{
  "prediction": 1,
  "probabilities": [0.23, 0.77],
  "class_0_prob": 0.23,
  "class_1_prob": 0.77,
  "model_version": "v1.0"
}
```

Icon Search

```bash
curl "http://localhost:8080/api/icons/search?query=home&limit=5"
```

Response:

```json
[
  {
    "name": "home",
    "display_name": "Home",
    "keywords": ["house", "home", "dwelling"],
    "category": "building",
    "unicode": "f015",
    "styles": ["solid", "regular"],
    "score": 1.0,
    "match_type": "exact_name"
  }
]
```

Frontend Interface
ML Dashboard (/ui)

```mermaid
graph LR
    A[Navigation Bar] --> B[Sidebar Controls]
    A --> C[Main Content Area]
    B --> D[Quick Stats Panel]
    B --> E[Prediction Form]
    C --> F[Home Panel]
    C --> G[Prediction Panel]
    C --> H[Model Info Panel]
    G --> I[Result Display]
    G --> J[Probability Chart]
```

Icon Generator (/icons)

```mermaid
graph TB
    A[Icon Generator UI] --> B[Search Panel]
    A --> C[Customization Panel]
    A --> D[Preview Panel]
    A --> E[Export Panel]
    
    B --> F[Natural Language Search]
    B --> G[Search Results]
    
    C --> H[Size Control]
    C --> I[Color Picker]
    C --> J[Rotation]
    C --> K[Animation Settings]
    
    D --> L[Live Preview]
    D --> M[SVG Display]
    
    E --> N[Download SVG]
    E --> O[Generate PNG]
    E --> P[Copy Code]
    E --> Q[Share via Email]
```

Usage Guide
Starting the Application

    Start the FastAPI server:
    
```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8080
```

    Access the application:

        Open browser and navigate to: http://localhost:8080

        ML Dashboard: http://localhost:8080/ui

        Icon Generator: http://localhost:8080/icons

        API Documentation: http://localhost:8080/docs

Using the ML Dashboard

    Check system status in the sidebar

    Enter feature values in the prediction form

    Click "Make Prediction" to get results

    View probability distribution in the interactive chart

    Navigate between panels using the top menu

Using the Icon Generator

```mermaid
flowchart TD
    Start[Start] --> Search[Search for Icons]
    Search --> Select[Select an Icon]
    Select --> Customize[Customize Appearance]
    Customize --> Preview[Preview in Real-time]
    Preview --> Export{Choose Export Option}
    
    Export --> SVG[Download SVG]
    Export --> PNG[Generate PNG]
    Export --> Code[Copy SVG Code]
    Export --> Email[Share via Email]
    
    SVG --> Done[Complete]
    PNG --> Done
    Code --> Done
    Email --> Done
```
Step-by-Step Icon Generation:

    Search for icons using natural language:

        Examples: "home", "user profile", "heart love", "search find"

    Select an icon from search results:

        Results show match score and keywords

        Click any result to select it

    Customize the Icon:

        Size: Adjust from 50px to 500px

        Color: Choose from color picker or enter hex code

        Rotation: Set rotation angle (0-360°)

        Animation: Choose from 6 animation types

        Speed: Adjust animation duration

    Preview in real-time:

        Changes update automatically

        See animations in the preview panel

    Export your icon:

        Download SVG: Get vector file

        Generate PNG: Convert to raster image

        Copy SVG Code: Get HTML/SVG code

        Share via Email: Send with SVG attachment

Advanced Features
Natural Language Search

The NLP processor uses:

    Exact name matching

    Keyword matching with scoring

    Category-based search

    Similarity matching with SequenceMatcher

SVG Animation Types

    Spin: Continuous rotation

    Pulse: Scale pulsing effect

    Bounce: Up and down motion

    Fade: Opacity fading

    Shake: Horizontal shaking

    Rotate: Controlled rotation
    
System Requirements

```mermaid
quadrantChart
    title System Requirements and Dependencies
    x-axis "Complexity" --> "Simplicity"
    y-axis "Backend" --> "Frontend"
    "FastAPI": [0.8, 0.9]
    "Scikit-learn": [0.7, 0.8]
    "Pydantic": [0.6, 0.7]
    "Bootstrap 5": [0.3, 0.2]
    "Chart.js": [0.4, 0.3]
    "JavaScript": [0.5, 0.1]
    "CSS3": [0.2, 0.1]
```

Acknowledgments

    FastAPI for the excellent web framework

    Bootstrap 5 for responsive UI components

    FontAwesome for icon resources

    Chart.js for data visualization

    Mermaid.js for diagram generation in documentation

Support

For support, please:

    Check the Troubleshooting section above

    Open an issue on GitHub repository

    Email: support@monyatech.org.za
