FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py questions.py questions_beginner.py questions_intermediate.py questions_legend.py setup_db.sql ./

ENV FLASK_HOST=0.0.0.0
EXPOSE 5006

CMD ["gunicorn", "--preload", "--bind", "0.0.0.0:5006", "--workers", "2", "--timeout", "120", "app:app"]
