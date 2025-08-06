'use client'
import {Logo} from "../page";
import Image from "next/image";
import {useEffect, useRef, useState} from 'react';
import {useRouter} from 'next/navigation';
import {red} from "next/dist/lib/picocolors";
import Link from "next/link";
import '../ui/style.css';
import Popup from 'reactjs-popup';
import axios from 'axios';
import 'reactjs-popup/dist/index.css';

let otherUsername = "otherUsername";
// Updates the height on value update.

export default function Page() {
    const [whichAppPage, setAppPage] = useState(0);
    const [currentBio, setCurrentBio] = useState('');
    const [editingPlaylist, setEditingPlaylistState] = useState(0);
    const feed = 0;
    const ownProfile = 1;
    const otherProfile = 2;
    const search = 3;
    const library = 4;
    const [postOpen, setPostOpen] = useState(0);
    const [infoBoxOpen, setInfoBoxOpen] = useState(0);
    const [infoBoxDataTypeDisplayed, setInfoBoxDataTypeDisplayed] = useState(0);
    const [filterMenuOpen, setFilterMenuOpen] = useState(0);
    const [filterOptions, setFilterOptions] = useState(JSON.parse(`{"stat":"danceability", "comp":"gt", "val":"0.342"}`));
    const [postFeed, setPostFeed] = useState('');
    const [postLittleFeed, setPostLittleFeed] = useState('');
    const hiddenRule = "#display-name-box::placeholder { color: black; opacity: 0; }"
    const notHiddenRule = "#display-name-box::placeholder { color: black; opacity: 1; }"
    const [editingState, setEditingState] = useState(1);
    const [newFollowCount, setNewFollowCount] = useState(0);
    const notEditing = 0;
    const editing = 1;
    const user = 0;
    const song = 1;
    const album = 2;
    const playlist = 3;
    const [searchResults, setSearchResults] = useState(null);
    const [clickedItemData, setClickedItemData] = useState(null);
    const [yourDisplay, setYourDisplay] = useState('')
    const [actualUsername, setActualUsername] = useState('')

    function handlePostFeedSearch() {
        //e.preventDefault(); // Prevent page reload on form submit
        
        // Perform the search action
          const searchURL1 = "http://localhost:8000/api/view_posts/"
  
          axios.get(searchURL1)
          .then(res => {
            const data = res.data
            //console.log(data)
            setPostFeed(data); // Store search results in state
          })
          .catch(err => {
            console.log("Error:" + err)
            alert("Cannot load posts")  
        })

        // Perform the search action
        const searchURL = "http://localhost:8000/api/postsFromUser/?poster=" + sessionStorage.getItem("Username")
    
        axios.get(searchURL)
        .then(res => {
            const data = res.data
            //console.log(data)
            setPostLittleFeed(data); // Store search results in state
        })
        .catch(err => {
            console.log("Error:" + err)
            alert("Cannot load posts")  
        })
    }

    useEffect(() => {
        setYourDisplay(sessionStorage.getItem("DisplayName"))
        setActualUsername(sessionStorage.getItem("Username"))
        setCurrentBio(sessionStorage.getItem("Bio"));
        handlePostFeedSearch()
    }, []);

    //sets display name and bio for user to "yourDisplay" and "currentBio"
    const handleDisplayOrBioChange = async () => {
        //e.preventDefault();
        console.log("change display name to " + sessionStorage.getItem("DisplayName") + ", actual username " + sessionStorage.getItem("Username") + " bio " + sessionStorage.getItem("Bio"))

        try {
            const response = await fetch('http://localhost:8000/api/users/', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: sessionStorage.getItem("Username"),
                    display_name: sessionStorage.getItem("DisplayName"),
                    bio: sessionStorage.getItem("Bio"), // Add a bio if required or remove if not necessary
                }),
            });

            if (response.ok) {
                const data = await response.json();
                alert('User updated successfully!');
            } else {
                const errorData = await response.json();
                alert('Error updating User: ' + JSON.stringify(errorData));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while updating the user.');
        }
    }

    return (<>
        <TopRibbon/>
        <AppContainer/>
    </>);

function TopRibbon() {
    const [searchQuery, setSearchQuery] = useState(''); // State for search input
    const [loading, setLoading] = useState(false);

    // Function to handle search form submission
    const handleSearch = async (e) => {
        e.preventDefault(); // Prevent page reload on form submit
        if (!searchQuery.trim()) return; // Ignore empty search queries
        setLoading(true);
            // Perform the search action
            try {
                // Assuming you have an endpoint to fetch search results
                let searchURL = `http://localhost:8000/api/search/?q=${encodeURIComponent(searchQuery)}`;
                if(filterMenuOpen === 1) {
                    searchURL = "http://localhost:8000/api/search/?q=" + searchQuery + "&stat=" + filterOptions["stat"]
                    + "&comp=" + filterOptions["comp"] + "&val=" + filterOptions["val"];
                    console.log(searchURL)
                }
                const response = await fetch(searchURL);
                const data = await response.json();
                setSearchResults(data); // Store search results in state
                setAppPage(search); // Navigate to the search results page
            } catch (error) {
                console.error('Search error:', error);
            } finally {
                setLoading(false); // Set loading to false after the API call
            }
        };
        return (
            <nav id="TopRibbon">
                <HomeButton/>
                <ProfileButton/>
                <LibraryButton/>
                <Logo/>
                <h1 style={{margin: "auto"}}>TuneShare</h1>
                <div id="site-search-container">
                    <FilterContainer />
                    <Image
                        style={{gridColumnStart: 1, zIndex: 1}}
                        src="/menu.png"
                        width={24}
                        height={24}
                        alt={"filter search results"}
                        onClick={() => {
                            console.log(filterOptions)
                            if(filterMenuOpen === 0) {
                                setFilterMenuOpen(1);
                            } else {
                                setFilterMenuOpen(0);
                            }
                        }}
                        />
                {/* Search Form */}
                <form
                    style={{
                        position: "relative",
                        display: "grid",
                        gridTemplateColumns: "240px 60px",
                        gridTemplateRows: "56px"
                    }}
                    onSubmit={handleSearch} // Captures the Enter key press
                >
                    <input
                        type="search"
                        id="site-search"
                        name="searchbar"
                        placeholder="Search for friends, songs, etc."
                        style={{ gridColumnStart: 1 }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)} // Update searchQuery state
                    />
                    <Image
                        src="/search.png"
                        style={{ gridColumnStart: 2, gridRowStart: 1, zIndex: 2 }}
                        width={40}
                        height={40}
                        alt={"submit search"}
                    />
                    <button
                        id="submit-search"
                        type="submit" // This allows the form to submit on Enter key
                        style={{
                            gridColumnStart: 2,
                            gridRowStart: 1,
                            zIndex: 3,
                            background: "none",
                            border: "none",
                            width: "40px",
                            height: "40px",
                            margin: "auto"
                        }}
                    />
                </form>

                {/* Loading Indicator */}
                {loading && (
                    <p
                        style={{
                            position: "absolute",
                            fontFamily: "Oxanium, sans-serif",
                            top: "80px",
                            left: "-70%",
                            transform: "translateX(-50%)",
                            fontSize: "40px",
                            color: "white"
                        }}
                    > Loading ...
                    </p>)}
                </div>
            </nav>
        );
    }
    function FilterContainer() {
        const hiddenRule = "#filter-container { display: none; }"
        const notHiddenRule = "#filter-container { display: grid; }"
        if(document.styleSheets[0] !== undefined ) {
            if (filterMenuOpen === 0) {
                if (document.styleSheets[0].cssRules.item(6).cssText === notHiddenRule) {
                    document.styleSheets[0].deleteRule(6);
                    document.styleSheets[0].insertRule(hiddenRule, 6);
                }
            } else if (filterMenuOpen === 1) {
                if (document.styleSheets[0].cssRules.item(6).cssText === hiddenRule) {
                    document.styleSheets[0].deleteRule(6);
                    document.styleSheets[0].insertRule(notHiddenRule, 6);
                }
            }
        }
        return(
        <div id="filter-container">
            <label className="filter-labels" htmlFor="stat" style={{gridColumnStart: 1, gridRowStart: 1}}>Statistic:</label>
            <select style={{gridColumnStart: 1, gridRowStart: 2}} className="filter-objects" name="stat" id="stat" onInput={() => {
                filterOptions["stat"]=document.getElementById("stat").value;
                setFilterOptions(filterOptions);
                console.log(document.getElementById("stat").value)
            }}>
                <option value="danceability">Danceability</option>
                <option value="tempo">Tempo</option>
                <option value="energy">Energy</option>
                <option value="average_rating">Average rating</option>
            </select>
            <label className="filter-labels" htmlFor="comp" style={{gridColumnStart: 2, gridRowStart: 1}}>Comparison operator:</label>
            <select style={{gridColumnStart: 2, gridRowStart: 2}} className="filter-objects" name="comp" id="comp" onInput={() => {
                filterOptions["comp"]=document.getElementById("comp").value;
                setFilterOptions(filterOptions);
                console.log(document.getElementById("comp").value)
            }}>
                <option value="gt">&gt;</option>
                <option value="gte">≥</option>
                <option value="eq">=</option>
                <option value="lte">≤</option>
                <option value="lt">&lt;</option>
            </select>
            <label className="filter-labels" htmlFor="val" style={{gridColumnStart: 3, gridRowStart: 1}}>Value:</label>
            <input style={{gridColumnStart: 3, gridRowStart: 2, width: "50px"}} className="filter-objects" id="val" type="number" min="0.0" step="0.001"
                   placeholder="0.342" onInput={() => {
                if(document.getElementById("val").value !== null && document.getElementById("val").value !== undefined) {
                    filterOptions["val"] = document.getElementById("val").value;
                    setFilterOptions(filterOptions);
                    console.log(document.getElementById("val").value)
                }}}
            >
            </input>
        </div>);
    }

    function HomeButton() {
        return (<button id="homeButton" className="topRibbonButton" onClick={() => window.location.replace("/app")}>
            <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
                   src="/houseIcon.png" width={68} height={68} alt="profile button"/>
        </button>);

    }

    function ProfileButton() {
        return (<button id="profileButton" className="topRibbonButton" onClick={() => setAppPage(ownProfile)}>
            <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
                   src="/icon.png" width={68} height={68} alt="profile button"/>
        </button>);
    }

    function LibraryButton() {
        return (<button id="libraryButton" className="topRibbonButton" onClick={() => window.location.replace("/library")}>
            <Image style={{minWidth: 68, maxWidth: 68, minHeight: 68, maxHeight: 68}}
                   src="/libraryIcon.png" width={68} height={68} alt="libraryButton"/>
        </button>);

    }

    function AppContainer(setSearchResults) {
        switch (whichAppPage) {
            case feed:
                return (<>
                    <FeedContainer/>
                    <BoredButton/>
                </>);
            case ownProfile:
            case otherProfile:
                return (<>
                    <DisplayName/>
                    <ProfileContentDiv/>
                </>);
            case search:
                return (<>
                    {/*<Post title={"Title"} author={yourDisplay }
                          content={"Lorem ipsum odor amet, consectetuer adipiscing elit. Class inceptos ac urna rhoncus mi. Tempus proin duis pharetra penatibus vel conubia. Finibus vestibulum suscipit pellentesque, dis dui mollis ultricies non. Nunc feugiat ligula tempus semper rutrum sed auctor luctus. Nec finibus vitae fusce aliquet phasellus. Auctor montes efficitur viverra tincidunt elementum platea sociosqu. Pharetra maecenas nascetur odio ante phasellus curabitur. Enim purus amet fringilla urna mus semper efficitur orci. Ullamcorper blandit commodo rutrum enim condimentum justo fermentum eget odio. Fames nibh tristique tempus nullam curae neque per quisque. Lacus bibendum himenaeos et, consectetur ex congue mauris taciti ipsum. Elementum dolor aenean dis ridiculus interdum libero massa urna. Pharetra nibh diam elit nulla faucibus; maecenas efficitur risus. Vel maximus erat consectetur viverra faucibus viverra libero? Tellus dui pharetra orci, gravida convallis ligula. Ante quam primis sagittis curae odio amet luctus ultricies."}
                          rating={"3.0"}/> */}
                    <InfoBox />
                    <SearchResultContainer
                        SearchResults={setSearchResults} // Ensure this is passed
                        setAppPage={setAppPage}
                    />
                </>);
            default:
                window.alert("Something went wrong in AppContainer!")
                break;
        }
    }

//has placeholder feed material.
    function FeedContainer() {
        const smallVerForProfile = {
            width: "500px",
            height: "450px",
            gridColumn: 1,
            overflowY: "scroll",
            overflowWrap: "break-word",
            msOverflowStyle: "none",
            scrollbarWidth: "none"
        }
        const feedVer = {
            height: "606px",
            margin: "50px auto 20px",
            width: "1200px",
            display: "block",
            border: "solid black 2px",
            overflowY: "scroll",
            overflowWrap: "break-word",
            msOverflowStyle: "none",
            scrollbarWidth: "none"
        }

        let returnList = [];

        let styleVar = smallVerForProfile;
        if (whichAppPage === feed) {
            let posts = postFeed
            let postCount = posts.length

            styleVar = feedVer;

            for(let i = 0; i < postCount; i++) {
                const [postRating, setPostRating] = useState(0)
                const [postSong, setPostSong] = useState('')
                const [postAlbum, setPostAlbum] = useState('')
    
                let post = posts[i]
    
                const searchURL = "http://localhost:8000/api/ratings/?post=" + post["post_id"]
      
                axios.get(searchURL)
                .then(res => {
                    const data = res.data
                    //console.log(data)
                    setPostRating(data[0]["score"])
                    setPostSong(data[0]["song"]["name"])
                    setPostAlbum(data[0]["album"]["name"])
                })
                .catch(err => {
                    console.log("Error:" + err)
                    alert("Cannot load ratings")  
                })
                
                returnList.push(<FeedActivity poster={post['poster']} time={post['date_created']} type="post" body={post["body"]} rating={postRating} whatRated={postSong} album={postAlbum}/>)
            }
        }
        else if (styleVar === smallVerForProfile) {

            let posts = postLittleFeed
            let postCount = posts.length

            for(let i = 0; i < postCount; i++) {
                const [postRating, setPostRating] = useState(0)
                const [postSong, setPostSong] = useState('')
                const [postAlbum, setPostAlbum] = useState('')
    
                let post = posts[i]
    
                const searchURL = "http://localhost:8000/api/ratings/?post=" + post["post_id"]
      
                axios.get(searchURL)
                .then(res => {
                    const data = res.data
                   //console.log(data)
                    setPostRating(data[0]["score"])
                    setPostSong(data[0]["song"]["name"])
                    setPostAlbum(data[0]["album"]["name"])
                })
                .catch(err => {
                    console.log("Error:" + err)
                    alert("Cannot load ratings")  
                })

                returnList.push(<FeedActivity poster={post['poster']} time={post['date_created']} type="post" body={post["body"]} rating={postRating} whatRated={postSong} album={postAlbum}/>)
            }
        }
        
        return (<>
            <div id="feed-container" style={styleVar}>
                {returnList}                
            </div>
        </>);
    }

    function FeedActivity({poster, time, type, rating, whatRated, body, album}) {
        return (<div className="FeedActivity">
            <p style={{color: "gray"}}>{time}</p>
            <p style={{color: "lightgray"}}><b>{poster}</b> made a new post rating
                <b> "{whatRated}" </b> from album <b> "{album}" </b> a score of  <b>{rating} </b> out of 10 </p>
            <p style={{color: "pink"}}> {body} </p>
        </div>)
    }

    function BoredButton() {
        return (
            <button className="bigButton" onClick={() => window.location.replace("/discover")}>Bored?<br/>Discover something new
            </button>);
    }

    function DisplayName() {
        const [editingState, setEditingState] = useState(0);
        const notEditing = 0;
        const editing = 1;
        let srcVar = "/addFriend.png";
        let altVar = "add friend";
        let readOnlyVar = true;
        let currentUsername = yourDisplay;
        if (whichAppPage === ownProfile) {
            srcVar = "/edit.png";
            altVar = "edit";
            currentUsername = yourDisplay;
        }
        if (editingState === editing) {
            readOnlyVar = false;
        }
        return (<div id="display-name-box-div">
            <input id="display-name-box" style={{gridColumnStart: 2}} type="text" readOnly={readOnlyVar}
                   placeholder={currentUsername}/>
            <Image style={{gridColumnStart: 3}} src={srcVar} width={96} height={96} alt={altVar + " icon"}
                   onClick={function usernameBarButtonClicked() {
                       if (whichAppPage === ownProfile) {
                           if (editingState === notEditing) {
                               setEditingState(editing);
                               readOnlyVar = false;
                               if (document.styleSheets[0].cssRules.item(1).cssText === notHiddenRule) {
                                   document.styleSheets[0].deleteRule(1);
                               }
                               document.styleSheets[0].insertRule(hiddenRule, 1);
                               document.getElementById("display-name-box").value = yourDisplay;
                           } else {
                               if (document.getElementById("display-name-box").value === "") {
                                   alert("Username cannot be empty!");
                               } else {
                                   sessionStorage.setItem("DisplayName", document.getElementById("display-name-box").value);
                                   setYourDisplay(sessionStorage.getItem("DisplayName"))

                                   //set display name in DB to be newly inputted value 
                                   handleDisplayOrBioChange();
                               }
                               setEditingState(notEditing);
                               readOnlyVar = true;
                               if (document.styleSheets[0].cssRules.item(1).cssText === hiddenRule) {
                                   document.styleSheets[0].deleteRule(1);
                               }
                               document.styleSheets[0].insertRule(notHiddenRule, 1);
                           }
                       } else {
                           window.alert("Implement adding friends!")
                       }
                   }
                   }/>
        </div>);
    }

    function Bio() {
        const [currentBioTemp, setCurrentBioTemp] = useState('');
        let readOnlyVar = true;
        if (whichAppPage === ownProfile) {
            readOnlyVar = false;
        }
        
        const handleChange = (event) => {
            setCurrentBioTemp(event.target.value);
        };

        const handleSave = () => {
            setCurrentBio(currentBioTemp);
            sessionStorage.setItem("Bio", currentBioTemp)
            handleDisplayOrBioChange()
        };
    
        return (
            <div id="bio-container-div">
                <h2 style={{ display: "block", textAlign: "center" }}>Bio</h2>
                <div id="bio-content">
                    <textarea
                        value={currentBioTemp}
                        id="bio-box"
                        type="text"
                        readOnly={readOnlyVar}
                        placeholder={currentBio}
                        onChange={handleChange}
                    />
                    <button onClick={handleSave} id="BioSaveButton">Save</button>
                </div>
            </div>

        );
    }
    

    function FollowingContainer() {
        return (
          <FollowingDiv> </FollowingDiv>
        )
    }

    function FollowingDiv() {
        const [followingResults, setFollowingResults] = useState(''); // State for search input
    
        function HandleFollowing() {
          //e.preventDefault(); // Prevent page reload on form submit
          //console.log(playlist_id)
          // Perform the search action
            const searchURL = "http://localhost:8000/api/follow/?username=" + sessionStorage.getItem("Username")
    
            axios.get(searchURL)
            .then(res => {
              //setNewFollowCount(newFollowCount + 1)
              const data = res.data
              //console.log("plylist songs", data)
              setFollowingResults(data); // Store search results in state
            })
            .catch(err => {
              console.log("Error:" + err)
              alert("Cannot load following")
    
          })
        }
    
        // Function to handle search form submission
        useEffect(() => {
          HandleFollowing()
        }, [newFollowCount]); 
    
        let followings = followingResults
        let followingsCount = followings.length
        let returnList = [];
    
        for(let i = 0; i < followingsCount; i++) {
          let follow = followings[i]
          returnList.push(<FollowResult name={follow["following_of"]}/>)
        }
    
        return (
          <div>{returnList}</div>
        )
      }

    function FollowResult({name}) {

        const HandleUnfollow = async (e) => {
            e.preventDefault()
      
            axios.delete('http://localhost:8000/api/follow/?username=' + sessionStorage.getItem("Username") + ' ' + name)
              .then(res => {
                setNewFollowCount(newFollowCount - 1)
              })
              .catch(err => {
                console.log("Error:" + err)
                alert("cannot unfollow")
            })
            
        }

        return (
          <div className="SearchResult">
              <button style={{position: "absolute", marginLeft: "4px", marginTop: "25px", height: "30px", width: "72px"}} onClick={HandleUnfollow}>Unfollow</button>
          <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}}>{name}</p>
          </div>
        )
      }

    function FollowerContainer() {
        return (
          <FollowerDiv> </FollowerDiv>
        )
    }

    function FollowerDiv() {
        const [followerResults, setFollowerResults] = useState(''); // State for search input
    
        function HandleFollowers() {
          //e.preventDefault(); // Prevent page reload on form submit
            const searchURL = "http://localhost:8000/api/followers/?username=" + sessionStorage.getItem("Username")
    
            axios.get(searchURL)
            .then(res => {
              const data = res.data
              //console.log("plylist songs", data)
              setFollowerResults(data); // Store search results in state
            })
            .catch(err => {
              console.log("Error:" + err)
              alert("Cannot load followers")
    
          })
        }
    
        // Function to handle search form submission
        useEffect(() => {
          HandleFollowers()
        }, []); 
    
        let followers = followerResults
        let followersCount = followers.length
        let returnList = [];
    
        for(let i = 0; i < followersCount; i++) {
          let follow = followers[i]
          returnList.push(<FollowerResult name={follow["username"]}/>)
        }
    
        return (
          <div>{returnList}</div>
        )
      }

    function FollowerResult({name}) {
        const HandleFollow = async (e) => {
            e.preventDefault(); // Prevent page reload on form submit

            try {
                //  console.log("post for following credentials: ", name, sessionStorage.getItem("Username") )
                const response = await fetch('http://localhost:8000/api/follow/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        username: sessionStorage.getItem("Username"), //GET USERNAME ###person who clicks follow
                        following_of: name // ###username of the user clicked
                    }),
                });

                if (response.ok) {
                    const data = await response.json();
                    alert('User following has updated successfully!');


                } else {
                    const errorData = await response.json();
                    alert("You've already followed this user");
                    // alert(JSON.stringify(errorData))
                }
            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred while following a user.');
            }

        }

        return (
          <div className="SearchResult">
              <button style={{position: "absolute", marginLeft: "9px", marginTop: "25px", height: "30px", width: "60px"}} id="FollowButton" onClick={HandleFollow}>Follow</button>
              <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}}>{name}</p>
          </div>
        )
      }

    function ProfileContentDiv(currentBio) {
        return (
        
            <div>
                <div id="profile-content-div">
                    <FeedContainer/>
                    <Bio/>
                </div>
    
                <div id="following-list">
                    <p className="searchResultDivParagraph">Following:</p>
                    <FollowingContainer/>
    
                    <p className="searchResultDivParagraph">Followers:</p>
                    <FollowerContainer/>
                </div>
            </div>
            )
        }
    
        function InfoBox() {
            const hiddenRule = ".infoBox { display: none; }"
            const notHiddenRule = ".infoBox { display: block; }"
            if (infoBoxOpen === 0) {
                if (document.styleSheets[0].cssRules.item(5).cssText === notHiddenRule) {
                    document.styleSheets[0].deleteRule(5);
                    document.styleSheets[0].insertRule(hiddenRule, 5);
                }
            } else if (infoBoxOpen === 1) {
                if (document.styleSheets[0].cssRules.item(5).cssText === hiddenRule) {
                    document.styleSheets[0].deleteRule(5);
                    document.styleSheets[0].insertRule(notHiddenRule, 5);
                }
            }
            if(clickedItemData===null) {
                //console.log(null);
                return (<div className="infoBox">
                    <p id="exitInfoBox"
                       onClick={() => setInfoBoxOpen(0)}>Exit</p>
                </div>);
            } else {
                if(infoBoxDataTypeDisplayed === song) {
                    let colorVar;
                    colorVar = ("rgb(" + getRatingColor(clickedItemData["song"][0]["average_rating"]).toString() + ")");
                    return (<div className="infoBox">
                        <p id="exitInfoBox" style={{textAlign: "right"}}
                           onClick={() => setInfoBoxOpen(0)}>Exit</p>
                        <p style={{textAlign: "center", fontSize: "20px"}}>Song: <b>{clickedItemData["song"][0]["name"]}</b></p>
                        <p>Released on <b>{clickedItemData["compose"][0]["date"]}</b></p>
                        <p>on the album <b>{clickedItemData["album"][0]["name"]}</b></p>
                        <GetComposerInfo />
                        <p>Statistics (from Spotify):</p>
                        <div className="infoBoxSubList">
                            <p>Danceability: {clickedItemData["song"][0]["danceability"]}</p>
                            <p>Tempo: {clickedItemData["song"][0]["tempo"]} bpm</p>
                            <p>Energy: {clickedItemData["song"][0]["energy"]}</p>
                        </div>
                        <div style={{display: "grid", gridTemplateColumns: "120px 20px"}}>
                        <p style={{gridColumnStart: "1"}}>Average rating:</p>
                        <p style={{color: colorVar, gridColumnStart: "2"}}><b>{clickedItemData["song"][0]["average_rating"]}</b></p>
                        </div>
                    </div>);
                } else if(infoBoxDataTypeDisplayed === album) {
                    let imagesrc = clickedItemData["song"][0]["album_image"];
                    if(imagesrc === null || imagesrc === "") {
                        return (<div className="infoBox">
                            <p id="exitInfoBox" style={{textAlign: "right"}}
                               onClick={() => setInfoBoxOpen(0)}>Exit</p>
                            <p style={{
                                textAlign: "center",
                                fontSize: "20px"
                            }}>Album: <b>{clickedItemData["album"][0]["name"]}</b></p>
                            <p>Released on <b>{clickedItemData["compose"][0]["date"]}</b></p>
                            <GetComposerInfo/>
                            <GetSongsOnAlbum/>
                        </div>);
                    }
                    else {
                        imagesrc = clickedItemData["song"][0]["album_image"]["url"];
                        return (<div className="infoBox">
                            <p id="exitInfoBox" style={{textAlign: "right"}}
                               onClick={() => setInfoBoxOpen(0)}>Exit</p>
                            <p style={{
                                textAlign: "center",
                                fontSize: "20px"
                            }}>Album: <b>{clickedItemData["album"][0]["name"]}</b></p>
                            <p>Released on <b>{clickedItemData["compose"][0]["date"]}</b></p>
                            <GetComposerInfo/>
                            <Image src={imagesrc} width={600} height={600} style={{marginTop: "10px", width:"300px", height:"300px"}} alt="album image"/>
                            <GetSongsOnAlbum/>
                        </div>);
                    }
                }
            }
    
            function GetComposerInfo() {
                const returnList = [];
                clickedItemData["artist"].map((item) => {
                    returnList.push(<p>{item["name"]}</p>)
                })
                return (<>
                    <p>by:</p>
                    <div class="infoBoxSubList">
                        {returnList}
                    </div>
                </>)
            }
    
            function GetSongsOnAlbum() {
                const returnList = [];
                clickedItemData["song"].map((item) => {
                    returnList.push(<p>{item["name"]}</p>)
                })
                return (<>
                    <p>Songs in album:</p>
                    <div class="infoBoxSubList">
                    {returnList}
                </div>
                    </>)
            }
    }


    function Post({title, author, rating, content}) {
        let readOnlyVar;
        let requireFormInput;
        const [ratingInput, setRatingInput] = useState(0);
        //console.log("post" + editingState)

        const handleRatingChange = (e) => {
            // console.log("rating input", ratingInput)
            // console.log("target value", e.target.value)
            setRatingInput(e.target.value)
            // console.log("rating input", ratingInput)
        }
        
        //console.log("outside", ratingInput)

        if (editingState === notEditing) {
            readOnlyVar = true;
            requireFormInput = false;
        } else {
            readOnlyVar = false;
            requireFormInput = true;
        }

        const hiddenRule = ".post { display: none; }"
        const notHiddenRule = ".post { display: block; }"
        if (postOpen === 0) {
            if (document.styleSheets[0].cssRules.item(2).cssText === notHiddenRule) {
                document.styleSheets[0].deleteRule(2);
                document.styleSheets[0].insertRule(hiddenRule, 2);
            }
        } else if (postOpen === 1) {
            if (document.styleSheets[0].cssRules.item(2).cssText === hiddenRule) {
                document.styleSheets[0].deleteRule(2);
                document.styleSheets[0].insertRule(notHiddenRule, 2);
            }
        }
        const contentRule = "#posttitle::placeholder { color: white; opacity: 1; }"
        const previewRule = "#posttitle::placeholder { color: white; opacity: 0.25; }"
        const saveAndExit = "Save and Exit";
        const exit = "Exit";
        let exitVar;
        if (editingState === editing) {
            if (document.styleSheets[0].cssRules.item(3).cssText === contentRule) {
                document.styleSheets[0].deleteRule(3);
                document.styleSheets[0].insertRule(previewRule, 3);
            }
            exitVar = saveAndExit;
        } else if (editingState === notEditing) {
            if (document.styleSheets[0].cssRules.item(3).cssText === previewRule) {
                document.styleSheets[0].deleteRule(3);
                document.styleSheets[0].insertRule(contentRule, 3);
            }
            exitVar = exit;
        }
        //console.log(exitVar)

        return (<div className="post">
            <p id="exit" style={{position: "absolute", right: "15px"}} onClick={() => setPostOpen(0)}>{exitVar}</p>
            <PostHeaderDiv title={title} author={author} rating={rating}/>
            <PostBody content={content}/>
        </div>);

        function PostHeaderDiv({title, author, rating}) {
            return (<div className="post-header-div">
                <div style={{gridColumnStart: "2", width: "295px", height: "92px"}}>
                    <textarea id="posttitle" placeholder={title} required={requireFormInput} readOnly={readOnlyVar}
                              onBlur={() => title = (document.getElementById("posttitle").value)}/>
                    <p style={{
                        fontSize: "16px",
                        width: "fit-content",
                        maxWidth: "295px",
                        marginLeft: "auto",
                        marginRight: "auto",
                        textAlign: "center"
                    }}>by {author}</p>
                </div>
                <RatingInput rating={rating}/>
            </div>)
        }

        function RatingInput({rating}) {
            const [colorVar, setColorVar] = useState("rgb(" + getRatingColor(rating).toString() + ")")
            if (editingState === editing) {
                return (<input id="ratingInput" style={{color: colorVar, gridColumnStart: "3", fontSize: "64px"}}
                               readOnly={readOnlyVar} required={requireFormInput} type="number" step="0.1" max="10.0"
                               min="1.0" placeholder={ratingInput} value={ratingInput}
                               onChange={handleRatingChange}
                            onInput={() => {
                    setRatingInput(document.getElementById("ratingInput").value);
                    setColorVar("rgb(" + getRatingColor(ratingInput).toString() + ")");
                }}/>);
            } else {
                return (<p style={{color: colorVar, gridColumnStart: "3", fontSize: "64px"}}>{rating} </p>);
            }
        }

        function PostBody({content}) {
            if (editingState === editing) {
                return (<div id="textareapostbody" onBlur={() => {
                    if (document.getElementById("textareapostbody").value === "") {
                        alert("May not have empty post body!")
                        document.getElementById("textareapostbody").value = {content}
                    } else {
                        content = document.getElementById("textareapostbody").value;
                    }
                }} contentEditable="true">{content}</div>);
            } else {
                return (<p className="post-body">{content}</p>)
            }
        }
    }

    function getRatingColor(rating) {
        let startColor;
        let endColor;
        let ratingColor = [0, 0, 0];
        let gradientSpot = (rating / 0.1) - 10
        if (gradientSpot <= 45) {
            startColor = [255, 0, 0]; //given in RGB, this is red
            endColor = [255, 255, 0]; //given in RGB, this is yellow
        } else {
            gradientSpot = gradientSpot - 45;
            startColor = [255, 255, 0]; //given in RGB, this is yellow
            endColor = [0, 255, 0]; //given in RGB, this is green
        }
        for (let i = 0; i < 3; i++) {
            let increment = ((Math.abs((startColor[i] - endColor[i])) / 45) * gradientSpot);
            if (startColor[i] > endColor[i]) {
                ratingColor[i] = startColor[i] - increment;
            } else if (startColor[i] < endColor[i]) {
                ratingColor[i] = startColor[i] + increment;
            } else {
                ratingColor[i] = startColor[i];
            }

        }
        return ratingColor
    }

    function SearchResultContainer(searchResult, setAppPage) {
        //not sure what argument searchResults was for, changed to searchResult so I could use global function var searchResults
        const user = 0;
        const song = 1;
        const album = 2;
        const playlist = 3;
        const addToPlaylist = 4;

        const albums = searchResults["albums"];
        const playlists = searchResults["playlists"];
        const songs = searchResults["songs"];
        const users = searchResults["users"];

        const userCount = users.length
        const songCount = songs.length
        const albumCount = albums.length
        const playlistCount = playlists.length

        return (<>
            <div id="searchResultContainer">
                <SearchResultDiv type={user} resultCount={userCount}/>
                <SearchResultDiv type={song} resultCount={songCount}/>
                <SearchResultDiv type={album} resultCount={albumCount}/>
                <SearchResultDiv type={playlist} resultCount={playlistCount}/>
            </div>
        </>);

        function SearchResultDiv({type, resultCount}) {
            let label;
            let returnList = [];

            switch (type) {
                case user:
                    label = "Users";

                    users.map((item) => {
                        returnList.push(<SearchResult type={type} name={item["username"]} id={item["username"]}/>)
                    })

                    break;
                case song:
                    label = "Songs";

                    songs.map((item) => {
                        returnList.push(<SearchResult type={type} name={item["name"]} id={item["song_id"]}/>)
                    })

                    break;
                case album:
                    label = "Albums";
                    
                    albums.map((item) => {
                        returnList.push(<SearchResult type={type} name={item["name"]} id={item["album_id"]}/>)
                    })

                    break;

                case playlist:
                    label = "Playlists";
                    
                    playlists.map((item) => {
                        returnList.push(<SearchResult type={type} name={item["name"]} id={item["playlist_id"]}/>)
                    })

                    break;
            }

            return (<>
                <div className="searchResultDiv">
                    <p className="searchResultDivParagraph">{label} - {resultCount} {resultCount === 1 ? "result" : "results"}</p>

                    {returnList}

                </div>
            </>);
        }

        function SearchResult({type, name, id}) {
            let returnList = [];
            const [playlistResults, setPlaylistResults] = useState(''); // State for search input
            const [playlistID, setPlaylistID] = useState(''); // State for search input
            const [albumID, setAlbumID] = useState('');
         //   const [albumName, setAlbumName] = useState(''); //for making posts

            const handleGetInfoboxDetails = async () => {
                // Perform the search action
                try {
                    // Assuming you have an endpoint to fetch search results
                    let typestring;
                    if(type===album) {
                        typestring = "album"
                    } else if(type===song) {
                        typestring = "song"
                    } else {
                        typestring = "";
                    }
                    const searchURL = `http://localhost:8000/api/item/?q=` + id + "&type=" + typestring;
                    const response = await fetch(searchURL);
                    const data = await response.json();
                    setClickedItemData(data); // Store search results in state
                } catch (error) {
                    console.error('Search error:', error);
                }
            };
            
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
                    console.log("Error:" + err)
                    alert("Cannot load playlists")
          
                })
              }

              const HandleAddSong = async (e) => {
                e.preventDefault(); // Prevent page reload on form submit

                // Perform the search action
                try {
                  const response = await fetch('http://localhost:8000/api/add_songs/', {
                      method: 'POST',
                      headers: {
                          'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        song: id,
                        playlist: playlistID,
                      }),
                  });
          
                  if (response.ok) {
                      const data = await response.json();
                      alert('Song added to playlist created successfully!');
                  } else {
                      const errorData = await response.json();
                    //  alert('Error adding song to playlist: ' + JSON.stringify(errorData));
                    alert("Cannot add to this playlist")
                  }
              } catch (error) {
                  console.error('Error:', error);
                  alert('An error occurred while adding a song to the playlist.');
              }
              }

              const HandleSubscribe = async (e) => {
                e.preventDefault(); // Prevent page reload on form submit

                try {
                  //  console.log("post for following credentials: ", name, sessionStorage.getItem("Username") )
                    const response = await fetch('http://localhost:8000/api/update_subscribe/', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            username: sessionStorage.getItem("Username"), //GET USERNAME
                            playlist: id
                        }),
                    });
            
                    if (response.ok) {
                        const data = await response.json();
                         alert('Playlist subscription updated successfully!');
                        
                        
                    } else {
                        const errorData = await response.json();
                        alert("You've already subscribed to this playlist");
                      // alert(JSON.stringify(errorData))
                    }
                } catch (error) {
                    console.error('Error:', error);
                    alert('An error occurred while subscribing to the playlist.');
                }

             }

             const HandleFollow = async (e) => {
                e.preventDefault(); // Prevent page reload on form submit

                try {
                  //  console.log("post for following credentials: ", name, sessionStorage.getItem("Username") )
                    const response = await fetch('http://localhost:8000/api/follow/', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            username: sessionStorage.getItem("Username"), //GET USERNAME ###person who clicks follow
                            following_of: name // ###username of the user clicked
                        }),
                    });

                    if (response.ok) {
                        const data = await response.json();
                         alert('User following has updated successfully!');


                    } else {
                        const errorData = await response.json();
                        alert("You've already followed this user");
                        // alert(JSON.stringify(errorData))
                    }
                } catch (error) {
                    console.error('Error:', error);
                    alert('An error occurred while following a user.');
                }

             }

             const HandleGetAlbumID = async (e) => {
               // e.preventDefault();

               const searchURL = "http://localhost:8000/api/songAlbum/?song_id=" + id
                   
                axios.get(searchURL)
                .then(res => {
                    const data = res.data
                    //console.log("song album", id, data[0]["album"]["album_id"])
                    setAlbumID(data[0]["album"]["album_id"]); // Store search results in state
                })
                .catch(err => {
                    console.log("Error:" + err)
                    //alert("Cannot load song albums")
        
                })

             }

              // Function to handle search form submission
              useEffect(() => {
                HandlePlaylistSearch()
                HandleGetAlbumID()
              }, []); 
          
            //get playlists to add a song to 
              let playlists = playlistResults
              let playlistCount = playlists.length
              returnList.push(<option> --- </option>)
              for(let i = 0; i < playlistCount; i++) {
                let playlist = playlists[i]
                returnList.push(<option value={playlist["playlist_id"]}> {playlist["name"]}</option>)

              }

            if(type == song) {
                return (<div className="SearchResult">
                    <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}} onClick={() => {
                        handleGetInfoboxDetails();
                        setInfoBoxDataTypeDisplayed(song);
                        setInfoBoxOpen(1);
                    }}>{name}</p>
                    <Popup className="infoBoxLibrary" trigger=
                    {<button style={{position:"absolute", marginLeft: "7px", marginTop: "15px", width: "65px", height: "50px"}}> Add to<br/>playlist</button>}
                    modal nested> 
                    {
                        close => (
                            <div className='modal'>
                            <div className='content'>Choose playlist to add to</div>
                            <div> 
                                <form onSubmit={HandleAddSong}>
                                <select style={{display: "block", margin: "auto", marginTop: "15px", fontFamily: "Oxanium, sans-serif"}} name="playlists" id="playlists" onChange={(e) => setPlaylistID(e.target.value)}>
                                    {returnList}
                                </select>
                                <button style={{margin:"auto", marginTop:"15px"}} type="submit"> Save </button>
                                </form>
                            </div>
                            <div>
                                <button style={{margin:"auto", marginTop:"10px"}} onClick= {() => {
                                    close()
                                    setEditingPlaylistState(0);
                                }}> Close </button>

                            </div>
                            </div>
                        )
              }
    
            </Popup>

                 <MakePostButton songID={id} songName={name} albumID={albumID} onClick={() => {
                        sessionStorage.setItem("songPostAlbumID", albumID)
                        console.log("now ", sessionStorage.getItem("songPostAlbumID"))
                    }}> </MakePostButton>
                </div>);
            }
            else if (type == playlist) {
                return (<div className="SearchResult">
                        <button style={{position: "absolute", marginLeft: "4px", marginTop: "25px", height: "30px", width: "72px"}} id="SubscribeButton" onClick={HandleSubscribe}>Subscribe</button>
                        <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}}>{name}</p>
                    </div>
                    )
            }
            else if (type == album) {
                return (<div className="SearchResult">
                    <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}} onClick={() => {
                        switch (type) {
                            case user:
                                setAppPage(otherProfile);
                                break;
                            case song:
                                handleGetInfoboxDetails();
                                setInfoBoxDataTypeDisplayed(song);
                                setInfoBoxOpen(1);
                                break;
                            case album:
                                handleGetInfoboxDetails();
                                setInfoBoxDataTypeDisplayed(album);
                                setInfoBoxOpen(1);
                                break;
                            case playlist:
                                break;
                        }
                    }}>{name}</p>
                    <SearchResultButton type={type}/>
                    </div>)
            }
            else if (type == user) {
                return (<div className="SearchResult">
                    <p style={{gridColumnStart: 2, margin: "auto", marginLeft: "0px"}} onClick={() => {
                        switch (type) {
                            case user:
                                setAppPage(otherProfile);
                                break;
                            case song:
                                handleGetInfoboxDetails();
                                setInfoBoxDataTypeDisplayed(song);
                                setInfoBoxOpen(1);
                                break;
                            case album:
                                handleGetInfoboxDetails();
                                setInfoBoxDataTypeDisplayed(album);
                                setInfoBoxOpen(1);
                                break;
                            case playlist:
                                break;
                        }
                    }}>{name}</p>
                    <SearchResultButton type={type}/>
                    <button style={{position: "absolute", marginLeft: "9px", marginTop: "25px", height: "30px", width: "60px"}} id="FollowButton" onClick={HandleFollow}>Follow</button>
                </div>);
            }
            
            function MakePostButton({songID, songName}) {
                return (
                <button className="searchResultButton" onClick={() => {
                    
                    // const searchURL = "http://localhost:8000/api/songAlbum/?song_id=" + songID
                   
                    // axios.get(searchURL)
                    // .then(res => {
                    //     const data = res.data
                    //     console.log("song album", data[0]["album"]["album_id"])
                    //     setAlbumID(data[0]["album"]["album_id"]); // Store search results in state
                    // })
                    // .catch(err => {
                    //     console.log("Error:" + err.response.data)
                    //     alert("Cannot load song albums")
            
                    // })
         
                    //set variables
                    console.log("1", albumID)
                    sessionStorage.setItem("songPostAlbumID", albumID);
                    sessionStorage.setItem("songPostID", songID); 
                    sessionStorage.setItem("songPostName", songName); 
                    console.log("2", sessionStorage.getItem("songPostAlbumID"))
                    window.location.replace("/post")
                }
                    } >
                    <Image style={{margin: "auto"}} src={"/message.png"} width={34} height={34} alt={"image on button to click link to add post about song result"}/>
                </button>
                ) 
            }
        }


        function SearchResultButton({type, name}) {
            let sizeVar;
            let srcVar;
            let altVar;
            switch (type) {
                case user:
                    sizeVar = 50
                    srcVar = "/personSmaller.png"
                    altVar = "image on button to click link to lead to result user's profile"
                    break;
                case song:
                    if(editingPlaylist === 0) {
                        sizeVar = 34
                        srcVar = "/plusSquare.png"
                        altVar = "image on button to add song to playlist"
                    } else {
                        sizeVar = 34
                        srcVar = "/message.png"
                        altVar = "image on button to click link to add post about song result"
                    }
                    break;
                case addToPlaylist:
                    sizeVar = 34
                    srcVar = "/plusSquare.png"
                    altVar = "image on button to click link to add song to playlist"
                    break;
                case album:
                    sizeVar = 34
                    srcVar = "/message.png"
                    altVar = "image on button to click link to add post about album result"
                    break;
                case playlist:
                    sizeVar = 38
                    srcVar = "/plusSquare.png"
                    altVar = "image on button to do something"
                    break;
                }
            
            if(type == playlist) {
                return (
                    <PlaylistSubscription name={name}/> 
                )
            }
            else {
                return (<button className="searchResultButton">
                    <Image style={{margin: "auto"}} src={srcVar} width={sizeVar} height={sizeVar} alt={altVar}
                           onClick={() => clickedSearchResultButton(type, name)}/>
                </button>);
            }
            
        }


        function clickedSearchResultButton(type, name) {
            switch (type) {
                case user:
                    setAppPage(otherProfile);
                    break;
                case song:
                    setPostOpen(1);
                    break;
                case album:
                    setPostOpen(1);
                    break;
                case playlist:
                    //HandlePlaylistSubscription(name)
                    break;
                

            }
        }

        

    }
}