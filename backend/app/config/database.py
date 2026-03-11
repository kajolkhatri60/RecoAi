from motor.motor_asyncio import AsyncIOMotorClient
from app.config.settings import settings

client: AsyncIOMotorClient = None
database = None

async def connect_db():
    global client, database
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
        database = client[settings.DATABASE_NAME]
        # Test the connection
        await client.admin.command('ping')
        print(f"✅ Connected to MongoDB: {settings.DATABASE_NAME}")
    except Exception as e:
        print(f"❌ MongoDB connection error: {e}")
        print("⚠️  Please make sure MongoDB is running or update MONGODB_URI in .env")
        # Don't raise - allow app to start without DB for now
        database = None

async def close_db():
    global client
    if client:
        client.close()
        print("✅ MongoDB connection closed")

def get_database():
    if database is None:
        raise Exception("Database not connected. Please check MongoDB connection.")
    return database
