from django.contrib import admin

from .models import User, Rating, Post, SongCompose, AlbCompose, SongsInPlaylist, SubscribedPlaylist, Playlist, Following, Artist, Album, Song, Follower

admin.site.register(User)
admin.site.register(Follower)
admin.site.register(Following)
admin.site.register(Playlist)
admin.site.register(SubscribedPlaylist)
admin.site.register(SongsInPlaylist)
admin.site.register(SongCompose)
admin.site.register(AlbCompose)
admin.site.register(Rating)
admin.site.register(Post)
admin.site.register(Artist)
admin.site.register(Album)
admin.site.register(Song)
