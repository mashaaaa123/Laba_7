# Lost & Found Board — UI (ЛР №7)

Веб-интерфейс для сервера **Lost & Found Board API** из ЛР №6.

## Docker-образ сервера

Образ собирается из репозитория ЛР №6:

```bash
cd Laba_6
docker build -t lost-found-api:latest .
docker run -d -p 8000:8000 --name lostfound lost-found-api:latest