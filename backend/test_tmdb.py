import asyncio
import httpx
import sys
sys.path.insert(0, '.')
from app.config.settings import settings

async def test():
    key = settings.TMDB_API_KEY
    print('Key:', key[:10] if key else 'NONE')
    async with httpx.AsyncClient() as client:
        r = await client.get(
            'https://api.themoviedb.org/3/trending/movie/week',
            params={'api_key': key}
        )
        print('Status:', r.status_code)
        results = r.json().get('results', [])
        print('Movies fetched:', len(results))
        if results:
            print('First movie:', results[0].get('title'))

asyncio.run(test())
