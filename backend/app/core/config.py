from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "DCAx Platform"
    API_V1_STR: str = "/api/v1"
    
    # Database
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "password"
    POSTGRES_DB: str = "dcax"
    
    # Make DB path absolute to avoid CWD issues
    # config.py is in backend/app/core/
    # We want backend/dcax.db
    BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    DATABASE_URL: Optional[str] = f"sqlite:///{os.path.join(BASE_DIR, 'dcax.db')}"

    class Config:
        case_sensitive = True

settings = Settings()
