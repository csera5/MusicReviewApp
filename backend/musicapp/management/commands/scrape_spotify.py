from math import trunc
import spotipy
import json
import time
import logging
import requests
import base64
import re
from dateutil import parser
from datetime import datetime

from spotipy.oauth2 import SpotifyClientCredentials
from spotipy.exceptions import SpotifyException

from django.db.models.expressions import result
from django.db import models
from django.core.management.base import BaseCommand
from django.conf import settings

from musicapp.models import User, Follower, Following, Post, Rating, Artist, Album, Song, SongCompose, AlbCompose, Playlist, SongsInPlaylist, SubscribedPlaylist



class Command(BaseCommand):
    help = "Scrape Spotify data and populate the database."
    client_credentials_manager = SpotifyClientCredentials(client_id=settings.SPOTIPY_CLIENT_ID, client_secret=settings.SPOTIPY_CLIENT_SECRET)
    sp = spotipy.Spotify(client_credentials_manager=client_credentials_manager, requests_timeout=360)
    spotify_genres = [
        "pop",  # 0
        "rock",  # 1
        "hip-hop",  # 2
        "rap",  # 3
        "jazz",  # 4
        "classical",  # 5
        "electronic",  # 6
        "dance",  # 7
        "indie",  # 8
        "metal",  # 9
        "country",  # 10
        "blues",  # 11
        "reggae",  # 12
        "punk",  # 13
        "soul",  # 14
        "folk",  # 15
        "disco",  # 16
        "r&b",  # 17
        "latin",  # 18
        "funk"  # 19
    ]

    artists_list = [
        # Drake
        '3TVXtAsR1Inumwj472S9r4',
        # Michael Jackson
        '3fMbdgg4jU18AjLCKBhRSm',
        # Shakira
      '0EmeFodog0BfCgMzAIvKQp',
        # Dua Lipa
       '6M2wZ9GZgrQXHCFfjv46we',
        # The Weeknd
        '1Xyo4u8uXC1ZmMpatF05PJ',
        # J Balvin
        '1vyhD5VmyZ7KMfW5gqLgo5',
        # Pop Smoke
        '0eDvMgVFoNV3TpwtrVCoTj',
        # Taylor Swift
        '06HL4z0CvFAxyc27GXpf02',
        # Bad Bunny
        '4q3ewBCX7sLwd24euuV69X'
    ]

    def getAristsURI(artists):
        info = []
        for artist in artists:
            info.append(artist['uri'])
        return info

    ##gets necessary album data from given album name
    #data: album type, album name, album genres as list, popularity, album id, release date, artist uris as list
    #returns list of necessary album information
    def getAlbumDataFromName(albumName):
        albumData = []
        results = Command.sp.search(q=albumName,type='album')
        album_uri = results['albums']['items'][0]['uri']
        albumData = Command.getAlbumDataFromURI(album_uri)
        return albumData

    ##gets necessary album data from a given album uri
    def getAlbumDataFromURI(uri):
        albumData = {}
        album_info = Command.sp.album(uri)
        albumData['type'] = album_info['type']
        albumData['name'] = album_info['name']
        albumData['genres'] = album_info['genres']
        albumData['popularity'] = album_info['popularity']
        albumData['id'] = album_info['id']
        albumData['release_date'] = album_info['release_date']
        albumData['artists'] = Command.getAristsURI(album_info['artists'])
        return albumData

    def populate_artist_albums(self, count, artist_id):
        album_ids = []
        albums_retrieved = []
        song_ids = []
        limit = 50  # Max limit for a single request is 50
        offset = 0

        while len(song_ids) < count:
            # Fetch albums of the artist
            result = self.sp.artist_albums(artist_id, album_type='album', limit=limit, offset=offset)
            albums = result['items']
            albums_retrieved.extend(albums)
            for album in albums:
                album_id = album['id']
                album_ids.append(album_id)
            offset += limit
            if len(albums) < limit:
                break  # No more albums to fetch

        return albums_retrieved, album_ids

    def populate_album_ids(self, count, genre):
        album_ids = []
        albums_retrieved = []
        limit = 50  # Max limit for a single request is 50
        offset = 0

        # Use a search query to fetch albums (this example fetches albums with 'pop' genre)
        # You can change the query parameter to fetch albums based on different criteria
        while len(album_ids) < count:
            result = self.sp.search(q='genre:'+genre, type='album', limit=limit, offset=offset)
            albums = result['albums']['items']
            albums_retrieved.extend(albums)
            for album in albums:
                album_ids.append(album['id'])

            offset += limit
            if len(albums) < limit:
                break  # Stop if there are no more albums to fetch
        return albums_retrieved, album_ids


    def add_compose_info(self, artistURI, objectID, date, isSong):
        self.populate_artists(artistURI)
        if isSong:
            _, created = SongCompose.objects.get_or_create(
                artist=Artist.objects.get(artist_uri=artistURI),
                song=Song.objects.get(song_id=objectID),
                defaults={
                    'date': date,
                }
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"Added song composer info"))

        ## add to album
        else:
            _, created = AlbCompose.objects.get_or_create(
                artist=Artist.objects.get(artist_uri=artistURI),
                album=Album.objects.get(album_id=objectID),
                defaults={
                    'date': date,
                }
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"Added album composer info"))

    ##gets necessary track features from given track id
    # data: danceability, instrumentalness, etc..
    # returns audio features as a dict

    logger = logging.getLogger(__name__)
    logging.basicConfig(level=logging.INFO)

    def get_token(self):
        auth_url = 'https://accounts.spotify.com/api/token'
        auth_headers = {
            'Authorization': 'Basic ' + base64.b64encode(f'{settings.SPOTIPY_CLIENT_ID}:{settings.SPOTIPY_CLIENT_SECRET}'.encode()).decode(
                'utf-8'),
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        auth_data = {
            'grant_type': 'client_credentials'
        }
        response = requests.post(auth_url, headers=auth_headers, data=auth_data)
        if response.status_code == 200:
            self.token = response.json()['access_token']
            return self.token
        else:
            raise Exception('Failed to get token')

    # Function to get audio features for a batch of track IDs
    def get_audio_features(self, track_ids):
        if self.token is None:
            self.token = self.get_token()

        url = f"https://api.spotify.com/v1/audio-features?ids={','.join(track_ids)}"
        headers = {
            'Authorization': f'Bearer {self.token}'
        }
        response = requests.get(url, headers=headers)
        if response.status_code == 200:
            return response.json()['audio_features']
        elif response.status_code == 429:
            return self.handle_rate_limit(response)
        else:
            response.raise_for_status()

    # Handle rate limiting
    def handle_rate_limit(self, response):
        retry_after = int(response.headers.get('Retry-After', 30))  # Default to 30 seconds if header is missing
        self.logger.warning(f"Rate limited. Retrying after {retry_after} seconds.")
        time.sleep(retry_after)
        return self.get_audio_features(response.url.split('ids=')[1].split(','))

    # Main function to get audio features for tracks with retry logic
    def get_audio_features_for_track(self, tracks):
        track_ids = [track['id'] for track in tracks]

        features = []
        max_ids_per_request = 100  # Spotify allows up to 100 IDs per request
        batch_delay = 5  # Delay between requests to avoid rate limiting

        self.get_token()  # Get OAuth token

        for i in range(0, len(track_ids), max_ids_per_request):
            batch_ids = track_ids[i:i + max_ids_per_request]
            success = False
            retry_count = 0
            max_retries = 5

            while not success and retry_count < max_retries:
                try:
                    self.logger.info(f"Requesting audio features for batch {i // max_ids_per_request + 1}")
                    audio_features = self.get_audio_features(batch_ids)
                    self.logger.info(f"Received response for batch {i // max_ids_per_request + 1}")

                    for feature in audio_features:
                        if feature:  # Ensure feature is not None
                            features.append({
                                'danceability': feature['danceability'],
                                'instrumentalness': feature['instrumentalness'],
                                'liveness': feature['liveness'],
                                'tempo': feature['tempo'],
                                'loudness': feature['loudness'],
                                'energy': feature['energy'],
                                'key': feature['key'],
                                'speechiness': feature['speechiness'],
                                'acousticness': feature['acousticness'],
                                'valence': feature['valence']
                            })

                    success = True
                    retry_count = 0  # Reset retry count after successful request
                    time.sleep(batch_delay)  # Add delay before the next batch
                except requests.exceptions.HTTPError as e:
                    retry_count += 1
                    if e.response.status_code == 429:
                        retry_after = int(
                            e.response.headers.get('Retry-After', 30))  # Use Spotify's Retry-After header
                        self.logger.warning(f"Rate limited. Retrying after {retry_after} seconds.")
                        time.sleep(retry_after)
                    else:
                        self.logger.error(f"HTTP Error: {e.response.status_code} - {e.response.reason}")
                        raise
                except Exception as e:
                    retry_count += 1
                    self.logger.error(
                        f"An unexpected error occurred: {str(e)}. Retrying ({retry_count}/{max_retries})...")
                    time.sleep(2)  # Delay before retrying

            if not success:
                self.logger.error(
                    f"Failed to retrieve audio features after {max_retries} retries for batch {i // max_ids_per_request + 1}")
                continue  # Proceed to the next batch

        return features

    def populate_artists(self, artistURI):
        artistResult = Command.sp.artist(artistURI)
        artistObj, created = Artist.objects.get_or_create(
            artist_uri=artistURI,
            defaults={
                'name': artistResult['name']
            }
        )
        if created:
            self.stdout.write(
                self.style.SUCCESS(f"Added {artistResult['name']} "))

    def get_highest_res_image(self, images):
        max_res = 0
        selected_image = 0
        for i, image in enumerate(images):
            width, height = image['width'], image['height']
            if width * height > max_res:
                max_res = width * height
                selected_image = i
        return images[selected_image]

    def add_images_to_songs(self):
        sorted_songs = Song.objects.order_by('album_id')
        album_id = sorted_songs[0].album_id
        image = self.sp.album(album_id)['images']
        i = 0
        for song in sorted_songs:
            if i == 10:
                time.sleep(3)
                i = 0
            if song.album_id == album_id:
                song.album_image = self.get_highest_res_image(image)
            else:
                album_id = song.album_id
                image = self.sp.album(album_id)['images']
                i += 1
                song.album_image = self.get_highest_res_image(image)
            song.save()

    def check_added_images(self):
        sorted_songs = Song.objects.order_by('album_id')
        album_id = sorted_songs[0].album_id
        i = 0
        for song in sorted_songs:
            if i == 10:
                time.sleep(3)
                i = 0
            if song.album_id != album_id:
                album_id = song.album_id
                image = self.sp.album(album_id)['images']
                i += 1
                if song.album_image['url'] != self.get_highest_res_image(image)['url']:
                    return False
                print("Images Match at URL:  ", song.album_image['url'])


    ## Adds tracks to DB for given albumID
    def populate_songs(self, albumID, artistID, date):
        results = Command.sp.album_tracks(albumID)  # Fetch the first batch of tracks (limit is 50 by default)
        tracks = results['items']  # Extract the track data from the results
        features = self.get_audio_features_for_track(tracks)
        image = self.sp.album(albumID)['images']

        ## Features returned by the api might not match up the number of tracks in albums
        variance_features = len(tracks) - len(features)
        while variance_features:
            features.append({
                'danceability': 0,
                'instrumentalness': 0,
                'liveness': 0,
                'tempo': 0,
                'loudness': 0,
                'energy': 0,
                'key': 0,
                'speechiness': 0,
                'acousticness': 0,
                'valence': 0
            })
            variance_features-=1

        for i, track in enumerate(tracks):
            song_obj, created = Song.objects.get_or_create(
                song_id=track['id'],  # Spotify's track ID
                defaults={
                    'name': track['name'],  # Track name
                    'album': Album.objects.get(album_id=albumID),  # Assuming you have an album instance related to this song
                    'danceability': features[i]['danceability'],  # Audio feature for danceability
                    'instrumentalness': features[i]['instrumentalness'],  # Audio feature for instrumentalness
                    'liveness': features[i]['liveness'],  # Audio feature for liveness
                    'tempo': features[i]['tempo'],  # Audio feature for tempo
                    'loudness': features[i]['loudness'],  # Audio feature for loudness
                    'energy': features[i]['energy'],  # Audio feature for energy
                    'key': features[i]['key'],  # Audio feature for key
                    'speechiness': features[i]['speechiness'],  # Audio feature for speechiness
                    'acousticness': features[i]['acousticness'],  # Audio feature for acousticness
                    'valence': features[i]['valence'],  # Audio feature for valence
                    'album_image':  self.get_highest_res_image(image)
                }
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"Added {track['name']} "))
            ## When song is created record the song composed metadata

            if song_obj:
               
                    self.add_compose_info(artistID, track['id'], date,True)









    def handle(self, *args, **kwargs):

        ## Add by new releases
        ##results = Command.sp.new_releases( country='US', limit=50)

        ### Add randomly by Genre
        ##6, 17, 18
        #albums, album_ids = self.populate_album_ids(100, self.spotify_genres[18])

        ### Add albums by Artist
        ## Look for SHAKIRA albums

        '''
        Uncomment the function below to populate Songs with images
        '''
        #self.add_images_to_songs()

        #self.check_added_images()



        albums, album_ids = self.populate_artist_albums(100, self.BADBUNNY)

            for albumData in albums:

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
                if created:
                    self.stdout.write(
                        self.style.SUCCESS(f"Added {albumData['name']} by {albumData['artists'][0]['name']}"))
                if album_obj:
                    album_date = albumData['release_date'] ## Need to pass album date for song compose since Track spotify obj doesn't store date data
                                                            ### https://developer.spotify.com/documentation/web-api/reference/get-track
                    ### Need to parse date if not YYYY-MM-DD  format since Spotify doesn't could return invalid format
                    '''
                    django.core.exceptions.ValidationError: ['“2006” value has an invalid date format. It must be in YYYY-MM-DD format.']
                    '''
                    # Define the regular expression to match the YYYY-MM-DD format
                    date_format_regex = r'^\d{4}-\d{2}-\d{2}$'
                    # Check if the date is already in the correct YYYY-MM-DD format
                    if not re.match(date_format_regex, album_date):
                         # If the date is not in the correct format, attempt to parse and convert it
                        parsed_date = parser.parse(album_date)
                        album_date = parsed_date.date()
                    for contributer in albumData['artists']:
                        artist_id = contributer['id']
                        self.add_compose_info(artist_id, albumData['id'], album_date, False)
                    self.populate_songs(albumData['id'], albumData['artists'],album_date)


            self.stdout.write(self.style.SUCCESS(f"Successfully added albums"))

            '''# Example: Fetching data for an artist by URI
            artist_uri = "spotify:artist:06HL4z0CvFAxyc27GXpf02"  # Example: Taylor Swift
            artist_data = sp.artist(artist_uri)
    
            # Create or update Artist
            artist, _ = Artist.objects.get_or_create(
                artistURI=artist_data['id'],
                defaults={'artistName': artist_data['name']}
            )
    
            # Fetch and store albums for the artist
            albums = sp.artist_albums(artist_uri, album_type='album')['items']
            for album_data in albums:
                album, _ = Album.objects.get_or_create(
                    albumID=album_data['id'],
                    defaults={
                        'albumType': album_data['album_type'],
                        'albumName': album_data['name'],
                        'popularity': album_data['popularity']
                    }
                )
    
                # Fetch and store songs in the album
                tracks = sp.album_tracks(album_data['id'])['items']
                for track_data in tracks:
                    Song.objects.get_or_create(
                        songID=track_data['id'],
                        defaults={
                            'songName': track_data['name'],
                            'albumID': album,
                            'danceability': 0.0  # Placeholder: Fetch via Spotify audio features
                        }
                    )'''

