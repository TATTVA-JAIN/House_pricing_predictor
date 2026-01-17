from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np

# -------------------------------
# 1. Load trained model
# -------------------------------
# Make sure the .pkl file is in the same directory as this script
model = joblib.load("ames_xgb_pipeline.pkl")
print("[OK] Loaded XGBoost model")

# -------------------------------
# 2. FastAPI app
# -------------------------------
app = FastAPI()

# Allow frontend to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
        "*",  # Allow all origins (can restrict to specific domains in production)
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------
# 3. Health Check Route
# -------------------------------
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# -------------------------------
# 5. Input Schema
# -------------------------------
class House(BaseModel):
    total_bathrooms: int
    bedroom_abvgr: int
    living_area: int
    year_built: int
    fireplace: int
    garage: int
    pool: int
    terrace: int
    garden: int
    amenities_count: int
    neighborhood: str   # from dropdown

# -------------------------------
# 6. Mapping for Neighborhoods
# -------------------------------
neighborhood_map = {
    "downtown": "NAmes",
    "suburbs": "CollgCr",
    "waterfront": "StoneBr",
    "historic_district": "OldTown",
    "business_district": "BrkSide",
    "residential_area": "Edwards",
    "university": "SWISU",
    "shopping_district": "NridgHt"
}

# -------------------------------
# 7. Predict Route
# -------------------------------
@app.post("/predict")
async def predict(house: House):
    data = house.dict()

    # Features expected by model
    features = {
        "TotalBathrooms": data["total_bathrooms"],
        "Bedroom AbvGr": data["bedroom_abvgr"],
        "Gr Liv Area": data["living_area"],
        "Year Built": data["year_built"],
        "HasFireplace": data["fireplace"],
        "HasGarage": data["garage"],
        "HasPool": data["pool"],
        "HasTerrace": data["terrace"],
        "HasGarden": data["garden"],
        "AmenitiesCount": data["amenities_count"]
    }

    # Handle neighborhood (one-hot encoding)
    neighborhood_col = f"Neighborhood_{neighborhood_map[data['neighborhood']]}"
    features[neighborhood_col] = 1

    # Convert into DataFrame
    input_df = pd.DataFrame([features])

    # Ensure all training columns exist
    for col in model.get_booster().feature_names:
        if col not in input_df.columns:
            input_df[col] = 0
    input_df = input_df[model.get_booster().feature_names]

    # Predict
    y_log_pred = model.predict(input_df)
    y_pred = np.expm1(y_log_pred)[0]

    return {"predicted_price": round(float(y_pred), 2)}

# -------------------------------
# 8. Batch Predict Route (for comparison)
# -------------------------------
class BatchPredictionRequest(BaseModel):
    properties: list[dict]

@app.post("/predict/batch")
async def predict_batch(request: BatchPredictionRequest):
    """Predict prices for multiple properties at once"""
    try:
        results = []
        for prop in request.properties:
            house = House(**prop)
            data = house.dict()
            
            # Features expected by model
            features = {
                "TotalBathrooms": data["total_bathrooms"],
                "Bedroom AbvGr": data["bedroom_abvgr"],
                "Gr Liv Area": data["living_area"],
                "Year Built": data["year_built"],
                "HasFireplace": data["fireplace"],
                "HasGarage": data["garage"],
                "HasPool": data["pool"],
                "HasTerrace": data["terrace"],
                "HasGarden": data["garden"],
                "AmenitiesCount": data["amenities_count"]
            }
            
            # Handle neighborhood (one-hot encoding)
            neighborhood_col = f"Neighborhood_{neighborhood_map[data['neighborhood']]}"
            features[neighborhood_col] = 1
            
            # Convert into DataFrame
            input_df = pd.DataFrame([features])
            
            # Ensure all training columns exist
            for col in model.get_booster().feature_names:
                if col not in input_df.columns:
                    input_df[col] = 0
            input_df = input_df[model.get_booster().feature_names]
            
            # Predict
            y_log_pred = model.predict(input_df)
            y_pred = np.expm1(y_log_pred)[0]
            
            results.append({"predicted_price": round(float(y_pred), 2)})
        
        return results
    except Exception as e:
        return {"error": str(e)}

# -------------------------------
# 9. What-If Analysis Route
# -------------------------------
class WhatIfRequest(BaseModel):
    base_property: dict
    variations: list[dict]

@app.post("/predict/what-if")
async def predict_what_if(request: WhatIfRequest):
    """Predict prices for variations of a base property"""
    try:
        base_house = House(**request.base_property)
        results = []
        
        for variation in request.variations:
            # Merge base property with variation
            merged_data = {**base_house.dict(), **variation}
            
            house = House(**merged_data)
            data = house.dict()
            
            # Features expected by model
            features = {
                "TotalBathrooms": data["total_bathrooms"],
                "Bedroom AbvGr": data["bedroom_abvgr"],
                "Gr Liv Area": data["living_area"],
                "Year Built": data["year_built"],
                "HasFireplace": data["fireplace"],
                "HasGarage": data["garage"],
                "HasPool": data["pool"],
                "HasTerrace": data["terrace"],
                "HasGarden": data["garden"],
                "AmenitiesCount": data["amenities_count"]
            }
            
            # Handle neighborhood (one-hot encoding)
            neighborhood_col = f"Neighborhood_{neighborhood_map[data['neighborhood']]}"
            features[neighborhood_col] = 1
            
            # Convert into DataFrame
            input_df = pd.DataFrame([features])
            
            # Ensure all training columns exist
            for col in model.get_booster().feature_names:
                if col not in input_df.columns:
                    input_df[col] = 0
            input_df = input_df[model.get_booster().feature_names]
            
            # Predict
            y_log_pred = model.predict(input_df)
            y_pred = np.expm1(y_log_pred)[0]
            
            results.append({
                "variation": variation,
                "prediction": {"predicted_price": round(float(y_pred), 2)}
            })
        
        return results
    except Exception as e:
        return {"error": str(e)}

