#!/usr/bin/env python3
"""
Quick test script to debug the prediction model
"""
import tensorflow as tf
import numpy as np
from PIL import Image, ImageOps
import os

# Load the model
MODEL_PATH = "e-waste-model.h5"
model = tf.keras.models.load_model(MODEL_PATH)
print(f"Model loaded. Input shape: {model.input_shape}")

# Load class names
CLASS_NAMES = ['battery', 'not-battery']
print(f"Class names: {CLASS_NAMES}")

# Test with a simple image (you can replace this with your laptop image)
def test_prediction(image_path):
    if not os.path.exists(image_path):
        print(f"Image not found: {image_path}")
        return
    
    # Load and preprocess image
    image = Image.open(image_path).convert('RGB')
    print(f"Original image size: {image.size}")
    
    # Resize to model input size
    IMG_SIZE = (150, 150)
    image = ImageOps.fit(image, (max(IMG_SIZE), max(IMG_SIZE)), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    image = image.resize(IMG_SIZE, resample=Image.Resampling.LANCZOS)
    
    # Convert to array
    image_array = np.array(image)
    image_array = image_array.astype(np.float32) / 255.0
    image_array = np.expand_dims(image_array, axis=0)
    
    print(f"Preprocessed image shape: {image_array.shape}")
    
    # Make prediction
    prediction = model.predict(image_array)
    print(f"Raw prediction: {prediction}")
    
    # Interpret results
    if len(prediction[0]) == 1:
        confidence = float(prediction[0][0])
        if confidence > 0.5:
            predicted_class = CLASS_NAMES[0]  # battery
            final_confidence = confidence
        else:
            predicted_class = CLASS_NAMES[1]  # not-battery
            final_confidence = 1.0 - confidence
    else:
        predicted_class_index = int(np.argmax(prediction[0]))
        predicted_class = CLASS_NAMES[predicted_class_index]
        final_confidence = float(np.max(prediction[0]))
    
    print(f"Predicted class: {predicted_class}")
    print(f"Confidence: {final_confidence:.3f}")
    
    return predicted_class, final_confidence

if __name__ == "__main__":
    # Test with a sample image (replace with your laptop image path)
    test_image = "test_laptop.jpg"  # Replace with actual image path
    test_prediction(test_image)
