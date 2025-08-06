'use client'
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import {Logo} from "../page";
import Image from "next/image";

//component for submitting an album review 

export default function Page() {
  const [newPlaylistCount, setNewPlaylistCount] = useState(0);

  useEffect(() => {
    let playlistNames = null; //ADD QUERY HERE
  });

  return (<>
    <TopRibbon/>
    <CreatePlaylist/>
    <PlaylistContainer/>
  </>);

  function CreatePlaylist() {
    const [playlistName, setPlaylistName] = useState('');

    const HandleSavePlaylist = async (e) => {
      e.preventDefault(); // Prevent page reload on form submit

      console.log(sessionStorage.getItem("Username"))
      console.log(new Date().toLocaleDateString())
      // Perform the search action
      try {
        const response = await fetch('http://localhost:8000/api/create_playlists/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                creator: sessionStorage.getItem("Username"), //GET USERNAME
                description: "Description", 
                name: playlistName, 
                image_url: null,
                date_created: new Date().toLocaleDateString(), //add current date
            }),
        });

        if (response.ok) {
            const data = await response.json();
            alert('Playlist created successfully!');
            setNewPlaylistCount(newPlaylistCount + 1)
            
        } else {
            const errorData = await response.json();
            alert('Error creating playlist: ' + JSON.stringify(errorData));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while creating the playlist.');
    }
    }

    return (
      <div>
        <Popup trigger= 
          {<button className="bigButton" style={{marginTop: "30px"}}> Click to create playlist</button>}
          modal nested> 
          {
              close => (
                <div className='modal'>
                  <div className='content'> Creating new playlist </div>
                  <div> 
                    <form onSubmit={HandleSavePlaylist}> 
                      <label for='pname'>Playlist name:</label><br></br>
                      <input type="text" id='pname' name='pname' value={playlistName} onChange={(e) => setPlaylistName(e.target.value)}></input>
                      <button type="submit"> Save playlist </button>
                    </form>
                  </div>
                  <div>
                    <button onClick= {() => close()}> Close </button>
                    
                  </div>
                </div>
              )
          }

        </Popup>
      </div>
    )
  }

    function TopRibbon() {
        return (
            <nav id="TopRibbon">
                <HomeButton/>
                <LibraryButton/>
                <Logo/>
                <h1 style={{margin: "auto"}}>TuneShare</h1>
            </nav>
        );
    }

    function HomeButton() {
        return (<button id="homeButton" className="topRibbonButton" onClick={() => window.location.replace("/app")}>
            <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
                   src="/houseIcon.png" width={68} height={68} alt="home button"/>
        </button>);

    }

    function LibraryButton() {
        return (<button id="libraryButton" className="topRibbonButton" onClick={() => window.location.replace("/library")}>
            <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
                   src="/libraryIcon.png" width={68} height={68} alt="libraryButton"/>
        </button>);
    }

  function PlaylistContainer() {
    return (
      <PlaylistResultDiv/>
    )
  }

  function PlaylistResultDiv() {
    const [playlistResults, setPlaylistResults] = useState(''); // State for search input
    const [subscribedPlaylistResults, setSubscribedPlaylistResults] = useState(''); // State for search input
    //const [returnListSubscribed, setReturnListSubscribed] = useState(<PlaylistResult></PlaylistResult>);
    const [count, setCount] = useState(0)

   function HandlePlaylistSearch() {
      //e.preventDefault(); // Prevent page reload on form submit
      
      // Perform the search action
      const searchURL = "http://localhost:8000/api/view_playlists/?username=" + sessionStorage.getItem("Username")

      axios.get(searchURL)
      .then(res => {
        const data = res.data
        setPlaylistResults(data); // Store search results in state
      })
      .catch(err => {
        console.log("Error:" + err.response.data)
        alert("Cannot load playlists")

    })

      const searchURL2 = "http://localhost:8000/api/get_subcribed_playlists/?username=" + sessionStorage.getItem("Username")

        axios.get(searchURL2)
        .then(res => {
          const data = res.data
          setSubscribedPlaylistResults(data); // Store search results in state
        })
        .catch(err => {
          console.log("Error:" + err.response.data)
          alert("Cannot load playlists")

      })
    }

    // Function to handle search form submission
    useEffect(() => {
      HandlePlaylistSearch()

    }, [newPlaylistCount]); 

    //get playlist results from those created by user
    let playlists = playlistResults
    let playlistCount = playlists.length
    
    let returnList = [];

    for(let i = 0; i < playlistCount; i++) {
      let playlist = playlists[i]
      returnList.push(<PlaylistResult type="non-subscribed" name={playlist["name"]} date={playlist["date_created"]} description={playlist["description"]} playlist_id={playlist["playlist_id"]}/>)

    }

    //get playlist results from those subsribed to by user
    let subscribedPlaylists = subscribedPlaylistResults
      let subscribedPlaylistCount = subscribedPlaylists.length
      
      let returnListSubscribed = [];
  
      for(let i = 0; i < subscribedPlaylistCount; i++) {
        let playlist = subscribedPlaylists[i]
  
        //console.log(playlist["playlist"]["name"])

        returnListSubscribed.push(<PlaylistResult type="subscribed" name={playlist["playlist"]["name"]} date={playlist["playlist"]["date_created"]} description={playlist["playlist"]["description"]} playlist_id={playlist["playlist"]["playlist_id"]}/>)
  
      }

    return (
      <div id="searchResultContainer">
         <p className="searchResultDivParagraph">Your Playlists</p>
        {returnList}
        <p className="searchResultDivParagraph">Your Subscribed Playlists</p>
        {returnListSubscribed}
         </div>
      
    )
  }

  function SongsResultsContainer(playlist_id) {
    return (
      <SongsResultDiv playlist_id={playlist_id}></SongsResultDiv>
    )
  }

  function SongsResultDiv({playlist_id}) {
    const [songsResults, setSongsResults] = useState(''); // State for search input

    function HandleSongsSearch() {
      //e.preventDefault(); // Prevent page reload on form submit
      console.log(playlist_id)
      // Perform the search action
        const searchURL = "http://localhost:8000/api/view_playlist_songs/?playlist_id=" + playlist_id["playlist_id"] //deal with later

        axios.get(searchURL)
        .then(res => {
          const data = res.data
          console.log("playlist songs", data)
          setSongsResults(data); // Store search results in state
        })
        .catch(err => {
          console.log("Error:" + err)
          alert("Cannot load playlist songs")

      })
    }

    // Function to handle search form submission
    useEffect(() => {
      HandleSongsSearch()
    }, []); 

    let songs = songsResults
    let songsCount = songs.length
    let returnList = [];

    for(let i = 0; i < songsCount; i++) {
      let song = songs[i]
      returnList.push(<SongResult name={song["song"]}/>)
      console.log("song", song["song"])

    }

    return (
      <div className="infoBoxSubList">{returnList}</div>

      //<PlaylistResult/>
    )
  }
  
  function SongResult({name}) { //maybe artist later
    let songID = name 
    const [songName, setSongName] = useState(''); 

    //get song name based on song id
    axios.get('http://localhost:8000/api/get_songs/?song_id=' + songID)
    .then(res => {
        let data = res.data;
        //name = data[0]["name"]
        setSongName(data[0]["name"])
    })
    .catch(err => {
        console.log("Error:" + err)
        alert("Cannot get song name")
    })

    return (
      <p>{songName}</p>
    )
  }

  function PlaylistResult({type, name, date, description, playlist_id}) { //add id to args

    const HandleUnsubscribe = async (e) => {
      e.preventDefault()

      axios.delete('http://localhost:8000/api/unsubscribe/?username=' + sessionStorage.getItem("Username") + ' ' + playlist_id)
        .then(() => setNewPlaylistCount(newPlaylistCount - 1))
        .catch(err => {
          console.log("Error:" + err)
          alert("cannot unsubscribe")
      })
      
    }

    if(type == "non-subscribed") {
      return (<div className="SearchResult">
        <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}}>{name}</p>
        {/* <button className="searchResultButton">
                  {/* <Image style={{margin: "auto"}} src="/dropdownIcon.png" width={34} height={34} alt={"Drop down icon to view playlist songs and information"}
                         onClick={() => HandleViewPlaylistClick()}/> */}
            <div style={{gridColumnStart: 3, margin: "auto"}}>
              <Popup className="infoBoxLibrary" trigger=
                {<button className="searchResultButton">
                    <Image style={{margin: "auto"}} src="/dropdownIcon.png" width={34} height={34} alt={"dropdown"}/></button>}
                modal nested>
                {
                    close => (
                      <div>
                              <p id="exitInfoBox" style={{textAlign: "right"}}
                                 onClick={() => close()}>Exit</p>
                              <p style={{textAlign: "center", fontSize: "20px"}}>Playlist: <b>{name}</b></p>
                          <p>Created on <b>{date}</b></p>
                          <p>{description}</p>
                          <p>Songs in playlist:</p>
                          <SongsResultsContainer playlist_id={playlist_id}/>
                              <div>
                         </div>
                        {/* <div>
                          <form>
                            <label for='pname'>Playlist name:</label><br></br>
                            <input type="text" id='pname' name='pname'></input>
                            <button type="submit"> Save playlist </button>
                          </form>
                        </div> */}
                        </div>
                    )
                }
  
            </Popup>
            </div>
            {/* </button> */}
    </div>);
    }

    else {
      return (
        <div className="SearchResult">
            <button style={{position: "absolute", marginLeft: "4px", marginTop: "15px", height: "50px", width: "70px"}} onClick={HandleUnsubscribe}>Unsub-<br/>scribe</button>
            <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}}>{name}</p>
      {/* <button className="searchResultButton">
                {/* <Image style={{margin: "auto"}} src="/dropdownIcon.png" width={34} height={34} alt={"Drop down icon to view playlist songs and information"}
                       onClick={() => HandleViewPlaylistClick()}/> */}
          <div style={{gridColumnStart: 3, margin: "auto"}}>
            <Popup className="infoBoxLibrary" trigger=
              {<button className="searchResultButton">
                  <Image style={{margin: "auto"}} src="/dropdownIcon.png" width={34} height={34} alt={"dropdown"}/></button>}
              modal nested>
              {
                  close => (
                    <div>
                            <p id="exitInfoBox" style={{textAlign: "right"}}
                               onClick={() => close()}>Exit</p>
                            <p style={{textAlign: "center", fontSize: "20px"}}>Playlist: <b>{name}</b></p>
                        <p>Created on <b>{date}</b></p>
                        <p>{description}</p>
                        <p>Songs in playlist:</p>
                        <SongsResultsContainer playlist_id={playlist_id}/>
                            <div>
                       </div>
                      {/* <div>
                        <form>
                          <label for='pname'>Playlist name:</label><br></br>
                          <input type="text" id='pname' name='pname'></input>
                          <button type="submit"> Save playlist </button>
                        </form>
                      </div> */}
                      </div>
                  )
              }

          </Popup>
              </div>
      </div>);
    }


  }
}