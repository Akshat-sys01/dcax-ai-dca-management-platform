from backend.app.core.db import engine
from backend.app.models.base import Base
from backend.app.models.case import Case, Customer, Invoice, ActionLog
from backend.app.models.dca import DCA, dca_users
from backend.app.models.user import User

def init():
    print("Dropping all tables...")
    Base.metadata.drop_all(bind=engine)
    print("Creating all tables...")
    Base.metadata.create_all(bind=engine)
    print("DB Initialized.")

if __name__ == "__main__":
    init()
