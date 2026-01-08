from fastapi import FastAPI
from backend.app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

@app.get("/")
def root():
    return {"message": "Welcome to DCAx - Enterprise Debt Collection Platform"}


from backend.app.api import endpoints

app.include_router(endpoints.router, prefix="/api/v1")
