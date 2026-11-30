
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.analyzer import analyze_costs
from mangum import Mangum



app = FastAPI(
    title="CloudSpend Guard",
    description="Cloud Cost Intelligence API",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"],
)

handler = Mangum(app)

@app.get("/")
def home():
    return {
        "app": "CloudSpend Guard",
        "status": "running",
        "version": "0.1.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/analyze")
def analyze():
    try:
        return analyze_costs()
    except FileNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
