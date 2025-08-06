'use client'
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import {Logo} from "../page";
import Image from "next/image";

//component for submitting an album review 

export default function Page() {

  useEffect(() => {

  });

  function HomeButton() {
    return (<button id="homeButton" className="topRibbonButton" onClick={() => window.location.replace("/app")}>
        <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
               src="/houseIcon.png" width={68} height={68} alt="profile button"/>
    </button>);

}

function SongsResultsContainer({type}) {
  console.log(type)
  return (
    <SongsResultDiv type={type}></SongsResultDiv>
  )
}

function SongsResultDiv({type}) {
  const [playlistResults, setPlaylistResults] = useState(''); // State for search input

  function HandleSongsSearch() {
    //e.preventDefault(); // Prevent page reload on form submit

    if (type == "hits") {
      //query for hits 
      const searchURL = "http://localhost:8000/api/getHits/?username=" + sessionStorage.getItem("Username")
        
      axios.get(searchURL)
      .then(res => {
          const data = res.data
          console.log(data)
          setPlaylistResults(data)
      })
      .catch(err => {
          console.log("Error:" + err)
          alert("Cannot load hits")  
      })
    }
    else {
      //query for misses
      const searchURL = "http://localhost:8000/api/getMisses/?username=" + sessionStorage.getItem("Username")
        
      axios.get(searchURL)
      .then(res => {
          const data = res.data
          console.log(data)
          setPlaylistResults(data)
      })
      .catch(err => {
          console.log("Error:" + err)
          alert("Cannot load misses")  
      })
    }

    }
    

  // Function to handle search form submission
  useEffect(() => {
    HandleSongsSearch()
  }, []); 

  let songs = playlistResults
  let songsCount = songs.length
  let returnList = [];

  for(let i = 0; i < songsCount; i++) {
    let song = songs[i]
    returnList.push(<SongResult name={song["song"]["name"]}/>)
  }

  return (
    <div className="infoBoxSubList">{returnList}</div>
  )
}

function SongResult({name}) { //maybe artist later
  return (
    <p>{name}</p>
  )
}

function PlaylistContainer() {
  return (
    <PlaylistResultDiv/>
  )
}

function PlaylistResultDiv() {
  //const [returnListSubscribed, setReturnListSubscribed] = useState(<PlaylistResult></PlaylistResult>);
  const [count, setCount] = useState(0)

  // Function to handle search form submission
  useEffect(() => {

  }, []); 

  return (
    <div id="searchResultContainer">
       <p className="searchResultDivParagraph">Hit and Misses</p>
      <PlaylistResult  type="hits" name="Hits" description="Playlist generated with the songs you rated 10/10"/>
      <PlaylistResult  type="misses" name="Misses" description="Playlist generated with the songs you rated 0/10"/>
      
    </div>
    
  )
}

function PlaylistResult({type, name, date, description, playlist_id}) { //add id to args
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
                        <p>{description}</p>
                        <p>Songs in playlist:</p>
                        <SongsResultsContainer type={type}/>
                            <div>
                       </div>
                      </div>
                  )
              }

          </Popup>
          </div>
          {/* </button> */}
  </div>);

}

  return (<>
   <nav id="TopRibbon">
    <div style={{alignItems: 'start'}}> <HomeButton /></div>
    <h1> Discover </h1>
   </nav>

    <h2 style={{textAlign: 'center'}}> Auto Generated Playlists</h2>
    <PlaylistContainer></PlaylistContainer>

  </>);

}