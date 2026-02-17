from contextlib import asynccontextmanager
from fastapi import FastAPI
from db.database import create_db_and_tables
from routers.mcp_router import router as mcp_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield

app = FastAPI(lifespan=lifespan)

@app.get("/")
def health():
    return {"status": "ok"}

app.include_router(mcp_router, prefix="/api")
