"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.urls import path, include
from musicapp.views import UserListCreateView
from musicapp.views import UsernameView
from musicapp.views import SearchView
from musicapp.views import Posts
from musicapp.views import InfoBoxView
from musicapp.views import PlaylistView
from musicapp.views import SongsInPlaylistView
from musicapp.views import SongView
from musicapp.views import SubscribedPlaylistView
from musicapp.views import PlaylistFromIDView
from musicapp.views import FollowingView
from musicapp.views import FollowerView
from musicapp.views import RatingView
from musicapp.views import PostsUsernameView
from musicapp.views import HitsView
from musicapp.views import MissesView
from musicapp.views import SongAlbumView
from musicapp import views
from django.contrib import admin


urlpatterns = [
    path('admin/', admin.site.urls),  # Admin route
    path('api/users/', UserListCreateView.as_view(), name='user-list-create'),
    path('api/user/', UsernameView.as_view(), name='find-username'), #path used to get a specific user from username
    path('api/search/', SearchView.as_view(), name='search'),
    #path('', include('musicapp.urls'))  # Include your app's URLs
    #path('api/userUpdate/', UsernameView.as_view(), name='update-user'), #path to update a user's fields
    path('api/create_post/', Posts.as_view(), name='create_post'),
    path('api/view_posts/', Posts.as_view(), name='view_post'),
    path('api/item/', InfoBoxView.as_view(), name='item'),
    path('api/view_playlists/', PlaylistView.as_view(), name='view_playlist'),
    path('api/create_playlists/', PlaylistView.as_view(), name='create_playlist'),
    path('api/add_songs/', SongsInPlaylistView.as_view(), name='add_songs'),
    path('api/view_playlist_songs/', SongsInPlaylistView.as_view(), name='view_playlist_songs'),
    path('api/get_songs/', SongView.as_view(), name='get_songs'),
    path('api/get_subcribed_playlists/', SubscribedPlaylistView.as_view(), name='get_subscribed_playlists'),
    path('api/update_subscribe/', SubscribedPlaylistView.as_view(), name='update_subscribe'),
    path('api/get_playlist_from_id/', PlaylistFromIDView.as_view(), name='get_playlist_from_id'),
    path('api/unsubscribe/', SubscribedPlaylistView.as_view(), name='unsubscribe'),
    path('api/follow/', FollowingView.as_view(), name='follow'),
    path('api/followers/', FollowerView.as_view(), name='followers'),
    path('api/ratings/', RatingView.as_view(), name='ratings'),
    path('api/postsFromUser/', PostsUsernameView.as_view(), name='postsFromUser'),
    path('api/getHits/', HitsView.as_view(), name='getHits'),
    path('api/getMisses/', MissesView.as_view(), name='getMisses'),
    path('api/songAlbum/', SongAlbumView.as_view(), name='songAlbum'),
]
