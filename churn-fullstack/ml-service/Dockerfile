FROM python:3.10-slim

# Set the working directory
WORKDIR /app

# Install system build dependencies (recommended for shap/xgboost C extensions)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application files (main.py, models/, schemas/)
COPY . .

# Set environment variable to run python unbuffered
ENV PYTHONUNBUFFERED=1

# Expose port 7860 which is the default port for Hugging Face Spaces
EXPOSE 7860

# Command to run the FastAPI app
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
