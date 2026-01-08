from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.app.core.config import settings

# In a real enterprise setup, we would use AsyncEngine for high throughput with FastAPI
# For this hackathon/prototype, strict synchronous SQLAlchemy is safer for complex state machines
engine = create_engine(settings.DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
