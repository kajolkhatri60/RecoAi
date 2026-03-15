import asyncio
import httpx

async def test():
    async with httpx.AsyncClient() as c:
        r = await c.get(
            'https://api.themoviedb.org/3/search/movie',
            params={'api_key': '1bd000716637edcdfdc1cc69d02e9344', 'query': 'Animal'}
        )
        data = r.json()
        movie = data['results'][0]
        print('Title:', movie['title'])
        print('Poster path:', movie.get('poster_path'))
        print('Full URL:', f"https://image.tmdb.org/t/p/w500{movie.get('poster_path', '')}")

asyncio.run(test())
