from typing import Annotated
from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from sqlalchemy.ext.asyncio import (
    create_async_engine,
    AsyncSession,
    async_sessionmaker,
)

from ..config import app_config

# Sync engine
engine = create_engine(
    app_config.database_url, pool_size=2, pool_timeout=30, pool_recycle=100
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Async engine
async_engine = create_async_engine(
    app_config.database_url,
    echo=False,
    pool_pre_ping=True,
)
AsyncSessionLocal = async_sessionmaker(
    bind=async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


def get_database():
    with SessionLocal() as session:
        yield session


async def get_async_database():
    async with AsyncSessionLocal() as session:
        yield session


db_dependency = Annotated[Session, Depends(get_database)]

async_db_dependency = Annotated[AsyncSession, Depends(get_async_database)]
