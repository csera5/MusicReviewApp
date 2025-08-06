import spotipy
import requests
import base64
import logging
import time
from dateutil import parser
from django.conf import settings
from .models import Album, Song, Artist, AlbCompose, SongCompose



class SpotifyUtility:
    def __init__(self):
        self.client_credentials_manager = spotipy.oauth2.SpotifyClientCredentials(
            client_id=settings.SPOTIPY_CLIENT_ID,
            client_secret=settings.SPOTIPY_CLIENT_SECRET
        )
        self.sp = spotipy.Spotify(client_credentials_manager=self.client_credentials_manager, requests_timeout=360)
        self.logger = logging.getLogger(__name__)
        logging.basicConfig(level=logging.INFO)
        self.token = None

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
        limit = 50
        offset = 0

        while len(album_ids) < count:
            result = self.sp.search(q='genre:' + genre, type='album', limit=limit, offset=offset)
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
        ## add to song
        if isSong:
            _, created = SongCompose.objects.get_or_create(
                artist=Artist.objects.get(artist_uri=artistURI),
                song=Song.objects.get(song_id=objectID),
                defaults={
                    'date': date,
                }
            )
            if created:
                print("[SUCCESS] Added song composer info")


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
                print("[SUCCESS] Added album composer info")



    logger = logging.getLogger(__name__)
    logging.basicConfig(level=logging.INFO)

    def get_token(self):
        auth_url = 'https://accounts.spotify.com/api/token'
        auth_headers = {
            'Authorization': 'Basic ' + base64.b64encode(
                f'{settings.SPOTIPY_CLIENT_ID}:{settings.SPOTIPY_CLIENT_SECRET}'.encode()).decode(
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

    def get_highest_res_image(self, images):
        max_res = 0
        selected_image = 0
        for i, image in enumerate(images):
            width, height = image['width'], image['height']
            if width*height > max_res:
                max_res = width*height
                selected_image = i
        return images[selected_image]

    # Main function to get audio features for tracks with retry logic
    def get_audio_features_for_track(self, tracks):
        track_ids = [track['id'] for track in tracks]

        features = []
        max_ids_per_request = 100  # Spotify allows up to 100 IDs per request
        batch_delay = 0.00001  # Delay between requests to avoid rate limiting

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
        artistResult = self.sp.artist(artistURI)
        artistObj, created = Artist.objects.get_or_create(
            artist_uri=artistURI,
            defaults={
                'name': artistResult['name']
            }
        )
        if created:
            print(f"[SUCCESS] Added {artistResult['name']}")


    ## Adds tracks to DB for given albumID
    def populate_songs(self, albumID, artistID, date):
        results = self.sp.album_tracks(albumID)  # Fetch the first batch of tracks (limit is 50 by default)
        image = self.sp.album(albumID)['images']
        tracks = results['items']  # Extract the track data from the results


        #features = self.get_audio_features_for_track(tracks)
        # Had to remove features and pad with zeros

        ## Features returned by the api might not match up the number of tracks in albums

        for i, track in enumerate(tracks):
            song_obj, created = Song.objects.get_or_create(
                song_id=track['id'],  # Spotify's track ID
                defaults={
                    'name': track['name'],  # Track name
                    'album': Album.objects.get(album_id=albumID),
                    'album_image': self.get_highest_res_image(image)
                }
            )
            if created:
                print(f"[SUCCESS] Added {track['name']}")

            if song_obj:
                self.add_compose_info(artistID, track['id'], date, True)



