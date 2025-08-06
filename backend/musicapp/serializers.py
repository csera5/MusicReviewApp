from rest_framework import serializers 
from .models import User, Song, Album, Playlist, AlbCompose, SongCompose, Post, Rating, SongsInPlaylist, Artist, SubscribedPlaylist, Following


class AlbumSerializer(serializers.ModelSerializer):
    class Meta:
        model = Album
        fields = ['name', 'album_type']

class AlbumSerializerID(serializers.ModelSerializer):
    class Meta:
        model = Album
        fields = ['name', 'album_type', 'album_id']

class SongSerializer(serializers.ModelSerializer):
    class Meta:
        model = Song
        fields = ['name', 'average_rating', 'song_id']

class RatingSerializer(serializers.ModelSerializer):

    class Meta:
        model = Rating
        fields = ['score', 'album', 'song']

class PostSerializer(serializers.ModelSerializer):
    '''
    This tells the serializer to expect rating data only on write (e.g., POST requests), but not to include it in the response when retrieving a Post.
    '''
    rating = RatingSerializer(write_only=True)

    class Meta:
        model = Post
        fields = ['post_id', 'body', 'poster', 'date_created', 'rating']
        read_only_fields = ['date_created']

    def create(self, validated_data):
        # Extract the nested rating data
        rating_data = validated_data.pop('rating')
        post = Post.objects.create(**validated_data)
        Rating.objects.create(post=post, **rating_data)
        return post

    def update(self, instance, validated_data):
        rating_data = validated_data.pop('rating', None)

        instance.body = validated_data.get('body', instance.body)
        instance.poster = validated_data.get('poster', instance.poster)
        instance.save()

        if rating_data:
            rating, created = Rating.objects.update_or_create(
                post=instance,
                defaults={
                    'score': rating_data.get('score',
                                             instance.rating_set.first().score if instance.rating_set.exists() else 0),
                    'album': rating_data.get('album',
                                             instance.rating_set.first().album if instance.rating_set.exists() else None),
                    'song': rating_data.get('song',
                                            instance.rating_set.first().song if instance.rating_set.exists() else None),
                }
            )

        return instance

class GetRatingSerializer(serializers.ModelSerializer):
    song = SongSerializer(read_only=True)
    album = AlbumSerializer(read_only=True)
    
    class Meta:
        model = Rating
        fields = ['post', 'score', 'album', 'song']

class GetRatingSerializerUsername(serializers.ModelSerializer):
    song = SongSerializer(read_only=True)
    album = AlbumSerializer(read_only=True)
    post = PostSerializer(read_only=True)
    
    class Meta:
        model = Rating
        fields = ['post', 'score', 'album', 'song']

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'display_name', 'bio']

class PlaylistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Playlist
        fields = ['creator', 'name', 'date_created', 'description', 'playlist_id']
        
class SearchSongSerializer(serializers.ModelSerializer):
    class Meta:
        model = Song
        fields = ['name', 'average_rating', 'song_id']

class SearchAlbumSerializer(serializers.ModelSerializer):
    class Meta:
        model = Album
        fields = ['name', 'album_type', 'album_id']

class SearchPlaylistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Playlist
        fields = ['creator', 'name', 'playlist_id']

class InfoBoxSongSerializer(serializers.ModelSerializer):
    class Meta:
        model = Song
        fields = ['name', 'album', 'danceability', 'tempo', 'energy', 'album_image', 'average_rating']

class InfoBoxSongComposeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SongCompose
        fields = ['artist', 'date']

class InfoBoxAlbumComposeSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlbCompose
        fields = ['artist', 'date']

class ArtistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Artist
        fields = ['name']

class SongsInPlaylistSerializer(serializers.ModelSerializer):
    class Meta:
        model = SongsInPlaylist
        fields = ['song', 'playlist']

class SubscribedPlaylistSerializer(serializers.ModelSerializer):
    playlist = PlaylistSerializer()

    class Meta: 
        model = SubscribedPlaylist
        fields = ['username', 'playlist']

class SubscribedPlaylistSerializerOnlyName(serializers.ModelSerializer):     
    class Meta: 
        model = SubscribedPlaylist
        fields = ['username', 'playlist']

class FollowingSerializer(serializers.ModelSerializer):
    class Meta: 
        model = Following
        fields = ['following_of', 'username']

class SongAlbumSerializer(serializers.ModelSerializer):
    album = AlbumSerializerID()
    
    class Meta:
        model = Song
        fields = ['name', 'average_rating', 'song_id', 'album']