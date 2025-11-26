from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .auth import routes as auth_routes
from .config import get_settings
from .database import Base, engine
from .export import routes as export_routes
from .projects import routes as project_routes

settings = get_settings()

app = FastAPI(title=settings.app_name)

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.backend_cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(project_routes.router)
app.include_router(export_routes.router)


@app.get("/health")
def health_check():
    return {"status": "healthy"}

