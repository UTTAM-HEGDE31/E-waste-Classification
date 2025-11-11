FROM python:3.10-slim

# Prevents Python from writing .pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# System deps (Pillow may need these)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libjpeg62-turbo-dev \
    zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install first for better caching
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

# Copy only necessary app files
COPY app.py /app/app.py
COPY app_mock.py /app/app_mock.py
COPY e-waste-model.h5 /app/e-waste-model.h5

# Expose Flask port
EXPOSE 5000

# Default command (can be overridden). Use real app by default.
CMD ["python", "app.py"]


