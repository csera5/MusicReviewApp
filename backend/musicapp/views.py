from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.http import HttpResponse
from django.db.models import Q
from django.shortcuts import render
from django.db.models import Count

from .models import User, Song, Album, Playlist, Artist, Post, SongsInPlaylist, SubscribedPlaylist, Following, Rating
from .serializers import UserSerializer, SongSerializer, AlbumSerializer, PlaylistSerializer, AlbCompose, SongCompose, PostSerializer, SongsInPlaylistSerializer, SubscribedPlaylistSerializer, SubscribedPlaylistSerializerOnlyName, FollowingSerializer, InfoBoxSongComposeSerializer, InfoBoxSongSerializer, InfoBoxAlbumComposeSerializer, SearchSongSerializer, SearchPlaylistSerializer, SearchAlbumSerializer, ArtistSerializer, RatingSerializer, GetRatingSerializer, GetRatingSerializerUsername, SongAlbumSerializer
from .search_spotify import search_spotify


class Posts(APIView):
    def get(self, request):
        allPosts = Post.objects.all().order_by('-date_created')[:20]
        serializer = PostSerializer(allPosts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = PostSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request):
        postObject = Post.objects.get(pk=request.data.get('post_id'))
        serializer = PostSerializer(postObject, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'msg': 'Post updated successfully', 'data': serializer.data}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserListCreateView(APIView):
    def get(self, request):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


    def put(self, request):
        userObject = User.objects.get(pk=request.data.get('username'))
        serializer = UserSerializer(userObject, data=request.data)
        #print(serializer)
        if serializer.is_valid():
            serializer.save()
            return Response({'msg': 'User updated successfully', 'data': serializer.data}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UsernameView(APIView):
    def get(self, request):
        try:
            # Find username, put through serializer, and return
            desired_username = request.GET.get('username')
            user = User.objects.get(username=desired_username)
            serializer = UserSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'Username not found'}, status=status.HTTP_404_NOT_FOUND)


class SearchView(APIView):
    def get(self, request):
        query = request.GET.get('q', '').strip()
        filterBy = request.GET.get('stat', '').strip()
        filterByComparator = request.GET.get('comp', '').strip()
        filterByValue = request.GET.get('val', '').strip()
        if(filterByValue):
            filterByValue = float(filterByValue)

        if query:
            # Perform initial searches without limits
            playlist_results = Playlist.objects.filter(name=query)
            artist_results = Artist.objects.filter(name=query)

            if (filterBy and filterByValue and filterByComparator):
                filterString = ""
                if(filterByComparator != "eq"):
                    filterString = filterBy + "__" + filterByComparator
                else:
                    filterString = filterBy
                song_results = (Song.objects.filter(**{'name__icontains':query, filterString: filterByValue}).order_by('-rating__score', '-songcompose__date')[:20])
                artist_song_results = (Song.objects.filter(**{'songcompose__artist__in': artist_results, filterString: filterByValue}).order_by('-rating__score', '-songcompose__date')[:10])
            else:
                exact_song_results = Song.objects.filter(
                    name=query
                ).order_by('-rating__score', '-songcompose__date')
                if exact_song_results.count() < 20:
                    additional_song_results = Song.objects.filter(
                        name__icontains=query
                    ).exclude(song_id__in=exact_song_results.values_list('song_id', flat=True))
                    additional_song_results = additional_song_results.order_by('-rating__score', '-songcompose__date')
                    song_results = list(exact_song_results) + list(
                        additional_song_results[:20 - exact_song_results.count()])
                else:
                    song_results = exact_song_results
                # Songs from matched artists
                artist_song_results = (
                    Song.objects.filter(songcompose__artist__in=artist_results)
                    .order_by('-rating__score', '-songcompose__date')[:10]
                )

            exact_users = User.objects.filter(
                Q(username=query) | Q(display_name=query)
            ).annotate(follower_count=Count('followed_by')).order_by('-follower_count')

            if exact_users.count() < 10:
                additional_users = User.objects.filter(
                    Q(username__icontains=query) | Q(display_name__icontains=query)
                ).exclude(username__in=exact_users.values_list('username', flat=True))  # Exclude exact matches
                additional_users = additional_users.annotate(follower_count=Count('followed_by')).order_by(
                    '-follower_count')

                combined_users = list(exact_users) + list(additional_users[:10 - exact_users.count()])
                users = combined_users
            else:
                users = exact_users

            exact_album_results = Album.objects.filter(
                name=query
            ).order_by('-rating__score', '-albcompose__date')

            if exact_album_results.count() < 8:
                additional_album_results = Album.objects.filter(
                    name__icontains=query
                ).exclude(album_id__in=exact_album_results.values_list('album_id', flat=True))
                additional_album_results = additional_album_results.order_by('-rating__score', '-albcompose__date')

                album_results = list(exact_album_results) + list(
                    additional_album_results[:max(0, 8 - exact_album_results.count())])
            else:
                album_results = exact_album_results

            # Albums from matched artists
            artist_album_results = (
                Album.objects.filter(albcompose__artist__in=artist_results)
                .order_by('-rating__score', '-albcompose__date')[:10]
            )

            # Combine and remove duplicates
            all_songs = list(set(list(song_results) + list(artist_song_results)))
            all_albums = list(set(album_results + list(album_results)))

            if len(all_songs) < 5 and len(all_albums) < 5:
                # Get spotify data
                search_spotify(query)


                artist_results = Artist.objects.filter(name=query)

                if (filterBy and filterByValue and filterByComparator):
                    filterString = ""
                    if(filterByComparator != "eq"):
                        filterString = filterBy + "__" + filterByComparator
                    else:
                        filterString = filterBy
                    song_results = (Song.objects.filter(**{'name__icontains':query, filterString: filterByValue}).order_by('-rating__score', '-songcompose__date')[:20])
                    artist_song_results = (Song.objects.filter(**{'songcompose__artist__in': artist_results, filterString: filterByValue}).order_by('-rating__score', '-songcompose__date')[:10])
                else:
                    exact_song_results = Song.objects.filter(
                        name=query
                    ).order_by('-rating__score', '-songcompose__date')
                    if exact_song_results.count() < 20:
                        additional_song_results = Song.objects.filter(
                            name__icontains=query
                        ).exclude(song_id__in=exact_song_results.values_list('song_id', flat=True))
                        additional_song_results = additional_song_results.order_by('-rating__score',
                                                                                   '-songcompose__date')
                        song_results = list(exact_song_results) + list(
                            additional_song_results[:20 - exact_song_results.count()])
                    else:
                        song_results = exact_song_results
                    # Songs from matched artists
                    artist_song_results = (
                        Song.objects.filter(songcompose__artist__in=artist_results)
                        .order_by('-rating__score', '-songcompose__date')[:10]
                    )

                exact_album_results = Album.objects.filter(
                    name=query
                ).order_by('-rating__score', '-albcompose__date')

                if exact_album_results.count() < 8:
                    additional_album_results = Album.objects.filter(
                        name__icontains=query
                    ).exclude(album_id__in=exact_album_results.values_list('album_id', flat=True))
                    additional_album_results = additional_album_results.order_by('-rating__score', '-albcompose__date')

                    album_results = list(exact_album_results) + list(
                        additional_album_results[:max(0, 8 - exact_album_results.count())])
                else:
                    album_results = exact_album_results

                # Albums from matched artists
                artist_album_results = (
                    Album.objects.filter(albcompose__artist__in=artist_results)
                    .order_by('-rating__score', '-albcompose__date')[:10]
                )

                # Combine and remove duplicate results
                all_songs = list(set(list(song_results) + list(artist_song_results)))
                all_albums = list(set(album_results + list(album_results)))


            # Serialize results
            user_serializer = UserSerializer(users[:10], many=True)
            playlist_serializer = SearchPlaylistSerializer(playlist_results, many=True)
            song_serializer = SearchSongSerializer(all_songs[:10], many=True)
            album_serializer = SearchAlbumSerializer(all_albums[:10], many=True)
            playlist_serializer = PlaylistSerializer(playlist_results, many=True)

            # Combine all results into a single response
            results = {
                'users': user_serializer.data,
                'playlists': playlist_serializer.data,
                'songs': song_serializer.data,
                'albums': album_serializer.data,
            }


        else:
            # Return empty response if no query provided
            results = {
                'users': [],
                'playlists': [],
                'songs': [],
                'albums': [],
            }

        return Response(results, status=status.HTTP_200_OK)

class InfoBoxView(APIView):
    def get(self, request):
        idToFind = request.GET.get('q', '').strip()
        type = request.GET.get('type', '').strip()
        if(type == "song"):
            song_result = Song.objects.filter(song_id=idToFind)
            album_result = Album.objects.filter(song__song_id=idToFind)
            compose_results = SongCompose.objects.filter(song__song_id=idToFind)
            artist_results = Artist.objects.filter(songcompose__song__song_id=idToFind)
        elif(type == "album"):
            album_result = Album.objects.filter(album_id=idToFind)
            song_result = Song.objects.filter(album__album_id=idToFind)
            compose_results = AlbCompose.objects.filter(album__album_id=idToFind)
            artist_results = Artist.objects.filter(albcompose__album_id=idToFind)
        else: 
            results = {
                'song': [],
                'album': [],
                'compose': [],
                'artist': []
            }
        # Serialize results
        song_serializer = InfoBoxSongSerializer(song_result, many=True)
        if(type == "song"):
            compose_serializer = InfoBoxSongComposeSerializer(compose_results, many=True)
        if(type == "album"):
            compose_serializer = InfoBoxAlbumComposeSerializer(compose_results, many=True)
        artist_serializer = ArtistSerializer(artist_results, many=True)
        album_serializer = AlbumSerializer(album_result, many=True)

        # Combine all results into a single response
        results = {
            'song': song_serializer.data,
            'album': album_serializer.data,
            'compose': compose_serializer.data,
            'artist': artist_serializer.data
        }
        return Response(results, status=status.HTTP_200_OK)

class PlaylistView(APIView):

    def get(self, request):
        ##get username of requester
        desired_username = request.GET.get('username')

        ##get playlists with a creator value of "desired_username"
        allPlaylists = Playlist.objects.filter(creator=desired_username)
        serializer = PlaylistSerializer(allPlaylists, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = PlaylistSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class SongsInPlaylistView(APIView):

    def get(self, request):
        ##get playlist id of requested playlist
        desired_id = request.GET.get('playlist_id')

        allSongs = SongsInPlaylist.objects.filter(playlist_id=desired_id)
        serializer = SongsInPlaylistSerializer(allSongs, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = SongsInPlaylistSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class SongView(APIView):
     def get(self, request):
        ##get playlist id of requested playlist
        desired_id = request.GET.get('song_id')

        allSongs = Song.objects.filter(song_id=desired_id)
        serializer = SongSerializer(allSongs, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)
     
class SubscribedPlaylistView(APIView):

    def get(self, request):
        desired_username = request.GET.get('username')

        allPlaylists = SubscribedPlaylist.objects.filter(username=desired_username)
        serializer = SubscribedPlaylistSerializer(allPlaylists, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = SubscribedPlaylistSerializerOnlyName(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)   
    
    def delete(self, request):
        result = request.GET.get('username')

        desired_username = result.split()[0]
        desired_id = result.split()[1]

        allPlaylists = SubscribedPlaylist.objects.filter(username=desired_username, playlist=desired_id)
        allPlaylists.delete()
        return Response("deleted successfully", status=status.HTTP_200_OK)
    
class PlaylistFromIDView(APIView):

    def get(self, request):
        desired_id = request.GET.get('playlistID')

        ##get playlists with a creator value of "desired_username"
        allPlaylists = Playlist.objects.filter(playlist_id=desired_id)
        serializer = PlaylistSerializer(allPlaylists, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)
    
class FollowingView(APIView):
    def get(self, request):
        desired_username = request.GET.get('username')

        allFollowings = Following.objects.filter(username=desired_username)
        serializer = FollowingSerializer(allFollowings, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = FollowingSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)   
    
    def delete(self, request):
        result = request.GET.get('username')

        desired_following_of = result.split()[1]
        desired_username = result.split()[0]

        allFollowings = Following.objects.filter(username=desired_username, following_of=desired_following_of)
        allFollowings.delete()
        return Response("deleted successfully", status=status.HTTP_200_OK)
    
class FollowerView(APIView):
    def get(self, request):
        desired_followingOf = request.GET.get('username')

        allFollowers = Following.objects.filter(following_of=desired_followingOf)
        serializer = FollowingSerializer(allFollowers, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)
    
class RatingView(APIView):
    def get(self, request):
        desired_post = request.GET.get('post')

        allPosts = Rating.objects.filter(post=desired_post)
        serializer = GetRatingSerializer(allPosts, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)
    
class PostsUsernameView(APIView):
    def get(self, request):
        desired_username = request.GET.get('poster')

        allPosts = Post.objects.all().filter(poster=desired_username).order_by('-date_created')

        serializer = PostSerializer(allPosts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class HitsView(APIView):
    def get(self, request):
        desired_username = request.GET.get('username')

        allRatings = Rating.objects.filter(post__poster=desired_username, score=10)

        serializer = GetRatingSerializerUsername(allRatings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class MissesView(APIView):
    def get(self, request):
        desired_username = request.GET.get('username')

        allRatings = Rating.objects.filter(post__poster=desired_username, score=0)

        serializer = GetRatingSerializerUsername(allRatings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class SongAlbumView(APIView):
    def get(self, request):
        desired_songid = request.GET.get('song_id')

        allSongs = Song.objects.filter(song_id=desired_songid)

        serializer = SongAlbumSerializer(allSongs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
def home_view(request):
    return HttpResponse("Welcome to the homepage!")