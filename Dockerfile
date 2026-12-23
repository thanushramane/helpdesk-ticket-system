FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home appuser && mkdir -p /app/data && chown -R appuser:appuser /app
USER appuser
ENV DJANGO_DB_PATH=/app/data/db.sqlite3
EXPOSE 8000
CMD ["sh","-c","python manage.py migrate && python manage.py runserver 0.0.0.0:8000"]
