import requests

# Replace with your Cloud Run service URL
SERVICE_URL = "https://your-service-url.a.run.app"

# Test endpoints
print("Testing deployed service...")

# Health check
health = requests.get(f"{SERVICE_URL}/health")
print(f"Health: {health.json()}")

# Make prediction
data = {
    "features": [2.5, 3.5],
    "model_version": "cloud-v1.0"
}
response = requests.post(f"{SERVICE_URL}/predict", json=data)
print(f"Prediction: {response.json()}")