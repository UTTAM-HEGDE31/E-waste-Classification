#!/usr/bin/env python3
"""
Download model file if it doesn't exist
For deployment, upload your model to Google Drive or Dropbox and use the direct download link
"""
import os
import urllib.request

MODEL_PATH = "e-waste-model.h5"
# Replace this with your actual model download URL (Google Drive, Dropbox, etc.)
MODEL_URL = "YOUR_MODEL_DOWNLOAD_URL_HERE"

if not os.path.exists(MODEL_PATH):
    print(f"Model file not found. Downloading from {MODEL_URL}...")
    try:
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
        print("Model downloaded successfully!")
    except Exception as e:
        print(f"Failed to download model: {e}")
        print("Please upload the model file manually or set MODEL_URL correctly")
else:
    print("Model file already exists.")
