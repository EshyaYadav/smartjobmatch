from motor.motor_asyncio import AsyncIOMotorClient
from .config import get_settings

settings = get_settings()

client: AsyncIOMotorClient = None
db = None


async def connect_db():
    global client, db
    client = AsyncIOMotorClient(settings.mongodb_uri)
    db = client.get_default_database()
    if db.name == "test" or "smartjobmatch" not in settings.mongodb_uri:
        db = client["smartjobmatch"]
    await db.users.create_index("email", unique=True)
    await db.jobs.create_index("external_id", unique=True)
    await db.resumes.create_index("user_id")
    await db.applications.create_index([("user_id", 1), ("job_id", 1)])


async def close_db():
    global client
    if client:
        client.close()


def get_db():
    return db
