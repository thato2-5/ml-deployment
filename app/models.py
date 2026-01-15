import numpy as np
from sklearn.linear_model import LogisticRegression
import joblib
import os
from app.icon_models import NLPIconProcessor, SVGGenerator

class MLModel:
    def __init__(self):
        """Initialize a simple ML model for demonstration"""
        self.model = None
        self.model_path = "model.joblib"
        
    def train(self):
        """Train a simple model on dummy data"""
        # Create dummy data for binary classification
        X = np.array([[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]])
        y = np.array([0, 0, 1, 1, 1])
        
        # Train logistic regression model
        self.model = LogisticRegression()
        self.model.fit(X, y)
        
        # Save the model
        self.save_model()
        return self.model
    
    def save_model(self):
        """Save trained model to file"""
        if self.model is not None:
            joblib.dump(self.model, self.model_path)
            print(f"Model saved to {self.model_path}")
    
    def load_model(self):
        """Load model from file"""
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
            print(f"Model loaded from {self.model_path}")
        else:
            print(f"No saved model found at {self.model_path}")
            self.train()
        return self.model
    
    def predict(self, features):
        """Make prediction using the model"""
        if self.model is None:
            self.load_model()
        
        # Convert to numpy array and reshape for single sample
        features_array = np.array(features).reshape(1, -1)
        prediction = self.model.predict(features_array)
        probabilities = self.model.predict_proba(features_array)
        
        return {
            "prediction": int(prediction[0]),
            "probabilities": probabilities[0].tolist(),
            "class_0_prob": float(probabilities[0][0]),
            "class_1_prob": float(probabilities[0][1])
        }
