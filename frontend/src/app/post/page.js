'use client'
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import {Logo} from "../page";
import Image from "next/image";
import { useViewTransitionState } from 'react-router-dom';
import '../ui/style.css';

import {useRouter} from 'next/navigation';
import {red} from "next/dist/lib/picocolors";
import Link from "next/link";

//component for submitting an album review 

export default function Page() {
  const [songName, setSongName] = useState('')
  const [songID, setSongID] = useState('')
  const [albumID, setAlbumID] = useState('')
  const [username, setUsername] = useState('')
  const [editableContent1, setEditableContent1] = useState('');

  const [postContent, setPostContent] = useState('')
  const [postRating, setPostRating] = useState('')
  
  const [postOpen, setPostOpen] = useState(0);
  const hiddenRule = "#display-name-box::placeholder { color: black; opacity: 0; }"
  const notHiddenRule = "#display-name-box::placeholder { color: black; opacity: 1; }"
  const [editingState, setEditingState] = useState(1);
  const notEditing = 0;
  const editing = 1;

  useEffect(() => {
    setSongName(sessionStorage.getItem("songPostName"))
    setSongID(sessionStorage.getItem("songPostID"))
    setUsername(sessionStorage.getItem("Username"))
    setAlbumID(sessionStorage.getItem("songPostAlbumID"))
    console.log("album ID", albumID)
  })
 
  function HomeButton() {
    return (<button id="homeButton" className="topRibbonButton" onClick={() => window.location.replace("/app")}>
        <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
               src="/houseIcon.png" width={68} height={68} alt="profile button"/>
    </button>);

  }

  return (
    <div> 
    <Post author={username} songName={songName} title={"Title"} rating={0} content="content"></Post>
    <HomeButton/>
    </div>
  )

  function Post({ songName, title, author, initialRating, initialContent }) {
  // State for managing content and rating
  const [editableContent, setEditableContent] = useState(initialContent);  // Post content
  const [ratingInput, setRatingInput] = useState(0);  // Rating value
  const [editingState, setEditingState] = useState(1);  // Track whether we are in editing mode



  // Handle content changes in the text box
  const handleContentChange = (e) => {
    setEditableContent(e.target.value);
  };

  // Handle rating input changes
  const handleRatingChange = (e) => {
    const newRating = parseFloat(e.target.value);  // Ensure it's a number
    setRatingInput(newRating);  // Update the rating value
  };

  // Handle the Save button click
  const handleSave = async () => {
    if (editableContent.trim() === '') {
      alert('Post content cannot be empty!');
    }
    else {
      try {
       // console.log(editableContent, username, ratingInput, songID)
        const response = await fetch('http://localhost:8000/api/create_post/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                body: editableContent,
                poster: username,
                rating: {
                    score: ratingInput,
                    album: albumID,
                    song: songID
                }
            }),
        });

        console.log("after", response)

        if (response.ok) {
            const data = await response.json();
            alert('Post created successfully!');

        } else {
            const errorData = await response.json();
            alert('Error Creating Post: ' + JSON.stringify(errorData));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while creating the post.');
    }

    }

    console.log("Saving content:", editableContent);
    console.log("Saving rating:", ratingInput);

    // Save the data to wherever needed (local state, API, etc.)
    // For example, you can send this to an API or update the state for persistence
    // updatePost(editableContent, ratingInput);
    
    // Optionally, set editingState to 0 to exit editing mode after saving
    setEditingState(0);
  };

  return (
    <div className="post">
      <PostHeaderDiv songName={songName} author={author} rating={ratingInput} handleRatingChange={handleRatingChange} />
      
      <PostBody 
        editableContent={editableContent} 
        handleContentChange={handleContentChange} 
        editingState={editingState}
      />

      {/* Single Save Button */}
      {editingState === 1 && (
        <button onClick={handleSave}>Save</button>
      )}
    </div>
  );
}

function PostHeaderDiv({ songName, author, rating, handleRatingChange }) {
  return (
    <div className="post-header-div">
      <div style={{ gridColumnStart: "2", width: "295px", height: "92px" }}>
        <h1 id="posttitle">{songName}</h1>
        <p style={{
          fontSize: "16px",
          width: "fit-content",
          maxWidth: "295px",
          marginLeft: "auto",
          marginRight: "auto",
          textAlign: "center"
        }}>
          by {author}
        </p>
      </div>
      
      {/* Rating Input at the top right */}
      <RatingInput rating={rating} handleRatingChange={handleRatingChange} />
    </div>
  );
}

function RatingInput({ rating, handleRatingChange }) {
  const [colorVar, setColorVar] = useState(getRatingColor(rating));  // Initial color based on rating
  
  // Update rating color based on rating
  useEffect(() => {
    setColorVar(getRatingColor(rating));
  }, [rating]); // Recalculate color whenever the rating changes

  return (
    <input
      id="ratingInput"
      style={{
        color: colorVar,  // Apply color to the rating input
        gridColumnStart: "3",
        fontSize: "64px"
      }}
      type="number"
      step="0.1"
      max="10.0"
      min="1.0"
      value={rating}  // Bind value to the rating state
      onChange={handleRatingChange}  // Call handleRatingChange to update the rating value
    />
  );
}

// Function to calculate rating color
function getRatingColor(rating) {
  let startColor;
  let endColor;
  let ratingColor = [0, 0, 0];
  let gradientSpot = (rating / 0.1) - 10;  // Scale rating for color transition

  if (gradientSpot <= 45) {
    startColor = [255, 0, 0];  // Red
    endColor = [255, 255, 0];  // Yellow
  } else {
    gradientSpot -= 45;
    startColor = [255, 255, 0];  // Yellow
    endColor = [0, 255, 0];  // Green
  }

  for (let i = 0; i < 3; i++) {
    let increment = ((Math.abs(startColor[i] - endColor[i])) / 45) * gradientSpot;
    ratingColor[i] = startColor[i] > endColor[i] ? startColor[i] - increment : startColor[i] + increment;
  }

  return `rgb(${ratingColor[0]}, ${ratingColor[1]}, ${ratingColor[2]})`;  // Return RGB value
}

function PostBody({ editableContent, handleContentChange, editingState }) {
  return (
    <div>
      {/* Editable content section */}
      {editingState === 1 ? (
        <div id="textareapostbody">
          <textarea
            value={editableContent}
            onChange={handleContentChange}
            placeholder="Write your post content here..."
            rows="6"
            cols="50"
          />
        </div>
      ) : (
        <p className="post-body">{editableContent}</p>
      )}
    </div>
  );
}



}