from django.db import models

class User(models.Model):
    username = models.CharField(max_length=256, primary_key=True)
    display_name = models.CharField(max_length=256, blank=True)
    bio = models.CharField(max_length=255, blank=True, null=True)

    def save(self, *args, **kwargs):
        if not self.display_name:
            self.display_name = self.username
        super(User, self).save(*args, **kwargs)

    def __str__(self):
        return self.username
    
class Follower(models.Model):
    follower_of = models.ForeignKey(User, related_name='followers', on_delete=models.CASCADE)
    username = models.ForeignKey(User, related_name='following', on_delete=models.CASCADE)

    class Meta:
        unique_together = ('follower_of', 'username')


class Following(models.Model):
    following_of = models.ForeignKey(User, related_name='followed_by', on_delete=models.CASCADE)
    username = models.ForeignKey(User, related_name='follows', on_delete=models.CASCADE)

    class Meta:
        unique_together = ('following_of', 'username')

class Playlist(models.Model):
    playlist_id = models.AutoField(primary_key=True)
    creator = models.ForeignKey(User, on_delete=models.CASCADE)
    description = models.CharField(max_length=255, blank=True, null=True)
    name = models.CharField(max_length=32)
    image_url = models.URLField(max_length=255, blank=True, null=True)
    date_created = models.DateField(auto_now_add=True) ##how do we handle for spotify playlist 

    def __str__(self):
        return self.name

class SubscribedPlaylist(models.Model):
    username = models.ForeignKey(User, on_delete=models.CASCADE)
    playlist = models.ForeignKey(Playlist, on_delete=models.CASCADE)

    class Meta:
        unique_together = ('username', 'playlist')

class Album(models.Model):
    album_id = models.CharField(max_length=25, primary_key=True)
    album_type = models.CharField(max_length=256)
    genre = models.CharField(max_length=256)
    name = models.CharField(max_length=512)
    popularity = models.IntegerField()

    ##trigger needed with @property 

    def __str__(self):
        return self.name


class Song(models.Model):
    song_id = models.CharField(max_length=25, primary_key=True, unique=True)
    name = models.CharField(max_length=512)
    album = models.ForeignKey(Album, on_delete=models.CASCADE)
    average_rating = models.FloatField(default=0.0, blank=True, null=True)
    danceability = models.FloatField(default=0.0)
    instrumentalness = models.FloatField(default=0.0)
    liveness = models.FloatField(default=0.0)
    tempo = models.FloatField(default=0.0)
    loudness = models.FloatField(default=0.0)
    energy = models.FloatField(default=0.0)
    key = models.FloatField(default=0.0)
    speechiness = models.FloatField(default=0.0)
    acousticness = models.FloatField(default=0.0)
    valence = models.FloatField(default=0.0)
    album_image = models.JSONField(blank=True, null=True)

    def __str__(self):
        return self.name
    

class SongsInPlaylist(models.Model):
    song = models.ForeignKey(Song, on_delete=models.CASCADE)
    playlist = models.ForeignKey(Playlist, on_delete=models.CASCADE)

    class Meta:
        unique_together = ('song', 'playlist')

class Artist(models.Model):
    artist_uri = models.CharField(max_length=45, primary_key=True)
    name = models.CharField(max_length=512)

    def __str__(self):
        return self.name
    
class SongCompose(models.Model):
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE)
    song = models.ForeignKey(Song, on_delete=models.CASCADE)
    date = models.DateField()

    class Meta:
        unique_together = ('artist', 'song')


class AlbCompose(models.Model):
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE)
    album = models.ForeignKey(Album, on_delete=models.CASCADE)
    date = models.DateField()

    class Meta:
        unique_together = ('artist', 'album')

class Post(models.Model):
    post_id = models.AutoField(primary_key=True)
    date_created = models.DateField(auto_now_add=True)
    body = models.CharField(max_length=4096)
    poster = models.ForeignKey(User, on_delete=models.CASCADE)

    def __str__(self):
        return f"Post by {self.poster}"


class Rating(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE)
    score = models.FloatField()
    album = models.ForeignKey(Album, null=True, blank=True, on_delete=models.CASCADE)
    song = models.ForeignKey(Song, null=True, blank=True, on_delete=models.CASCADE)

    class Meta:
        unique_together = ('post', 'album', 'song')