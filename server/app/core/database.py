
from typing import Annotated
from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from ..config import app_config
from ..config import app_config


engine = create_engine(app_config.database_url, pool_size=2, pool_timeout=30, pool_recycle=100)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

def get_database():
    db = SessionLocal()
    print("Using database connection")
    
    try:
        yield  db
    finally:
        db.close()

db_dependency = Annotated[Session, Depends(get_database)]