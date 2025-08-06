import spotipy
import requests
import base64
import logging
import time
import re

from dateutil import parser
from django.conf import settings

from .spotify_utils import SpotifyUtility
from .models import Album, Song, Artist, AlbCompose, SongCompose

def search_spotify(query):
    spotify_utility = SpotifyUtility()

    results = spotify_utility.sp.search(q=query, type='album,artist,track')

    ## Clean Results
    album_results = results['albums']['items']
    track_results = results['tracks']['items']
    artist_results = results['artists']['items']

    artist_results = [item for item in artist_results if item["followers"]['total'] >= 500000]
    artist_results = sorted(artist_results, key=lambda i: i['popularity'], reverse=True)[:3]

    add_data_to_db(spotify_utility, album_results, artist_results, track_results)


def add_data_to_db(spotify_utility, album_results, artist_results, track_results):

    for albumData in album_results[:3]:
        if albumData:
        # Use get_or_create with album_id (Spotify ID) and default values
            album_obj, created = Album.objects.get_or_create(
                album_id=albumData['id'],  # Spotify's album ID
                defaults={
                    'album_type': albumData['album_type'],  # Album type (e.g., album, single)
                    'name': albumData['name'],  # Album name
                    'popularity': albumData.get('popularity', 0),  # Popularity score, with default 0
                    'genre': ', '.join(albumData.get('genres', []))  # Convert genres list to string
                }
            )
            if album_obj:
                artist_id = albumData['artists'][0]['id']
                album_date = albumData[
                    'release_date']
                date_format_regex = r'^\d{4}-\d{2}-\d{2}$'
                # Check if the date is already in the correct YYYY-MM-DD format
                if not re.match(date_format_regex, album_date):
                    # If the date is not in the correct format, attempt to parse and convert it
                    parsed_date = parser.parse(album_date)
                    album_date = parsed_date.date()
                spotify_utility.add_compose_info(artist_id, albumData['id'], album_date, False)
                spotify_utility.populate_songs(albumData['id'], artist_id, album_date)

        print("[SUCCESS] Successfully added albums")

