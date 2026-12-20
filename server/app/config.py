from pydantic_settings import BaseSettings, SettingsConfigDict

class Config(BaseSettings):
    app_name: str = "X-Poll Server"
    debug: bool = True

    database_url: str # reads DATABASE_URL

    jwt_secret_key: str # reads JWT_SECRET_KEY

    jwt_algorithm: str = 'HS256' # reads JWT_ALGORITHM

    access_token_expire_minutes: int

    refresh_token_expire_days: int

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore" # tells it to ignore additional environment variables not defined in the model.
    )
    
app_config = Config()