from typing import Annotated
from fastapi import Depends

from sqlalchemy.ext.asyncio import (
    create_async_engine,
    AsyncSession,
    async_sessionmaker,
)

from ...config import app_config

# Async engine
async_engine = create_async_engine(
    app_config.async_database_url,
    echo=False,
    pool_pre_ping=True,
)
AsyncSessionLocal = async_sessionmaker(
    bind=async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_async_database():
    async with AsyncSessionLocal() as session:
        yield session


async_db_dependency = Annotated[AsyncSession, Depends(get_async_database)]
