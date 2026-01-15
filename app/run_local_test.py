import requests
import json

# Test the API locally
def test_local():
    base_url = "http://localhost:8080"
    
    # Test health endpoint
    print("Testing health endpoint...")
    health_response = requests.get(f"{base_url}/health")
    print(f"Health: {health_response.json()}")
    
    # Test prediction
    print("\nTesting prediction endpoint...")
    prediction_data = {
        "features": [3.5, 4.5],
        "model_version": "v1.0"
    }
    
    prediction_response = requests.post(
        f"{base_url}/predict",
        json=prediction_data
    )
    
    print(f"Prediction Response: {json.dumps(prediction_response.json(), indent=2)}")

if __name__ == "__main__":
    test_local()