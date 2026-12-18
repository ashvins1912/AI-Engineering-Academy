FROM python:3.12-slim
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY service.py model.json ./
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD ["python","-c","from urllib.request import urlopen; urlopen('http://127.0.0.1:8000/ready',timeout=2)"]
CMD ["python","-B","-m","uvicorn","service:app","--host","0.0.0.0","--port","8000"]
