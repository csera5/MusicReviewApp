'use client';
import Image from 'next/image';
import Link from 'next/link';
import {useState} from "react";
import './ui/style.css';
import axios from 'axios';

export default function LandingPage() {
    const [whichOpeningPage, setOpeningPage] = useState(0);
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const welcomePage = 0;
    const createAccountPage = 1;
    const loginPage = 2;

    // State to store form data
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        password: '',
        confirmPassword: ''
    });

    //check if login attempt is valid
    const checkLoginCredentials = async (e) => {
        e.preventDefault();
        console.log("checking credentials")
        axios.get('http://localhost:8000/api/user/?username=' + loginUsername)
        .then(res => {
            let data = res.data;
            let username = data["username"]
            let bio = data["bio"]
            let displayName = data["display_name"]
            console.log(username, bio)

            //check if credentials inputted match those from DB
            if(username == loginUsername && loginPassword != '') {
                console.log("Credentials Match")

                //save username in session storage
                sessionStorage.setItem("Username", username);
                sessionStorage.setItem("Bio", bio);
                sessionStorage.setItem("DisplayName", displayName);

                window.location.replace("/app")
                // return(<Link href="/app" style={{textDecoration: "none"}}>
                //     <button style={{width: "307px", height: "67px", fontSize: "20px"}}>Log In</button>
                // </Link>);
            }
            else {
                alert("credentials are not valid")
            }
        })
        .catch(err => {
            console.log("Error:" + err)
            alert("Credentials are not valid")

        })
    }

    //handle login username change
    const handleLoginUsernameChange = (e) => {
        setLoginUsername(e.target.value)
    }

    //handle login password change
    const handleLoginPasswordChange = (e) => {
        setLoginPassword(e.target.value)
    }

    // Function to handle form data changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    async function handleSearch() {
    if (!searchQuery.trim()) return; // Ignore empty searches

        const searchURL = `http://localhost:8000/api/search/?q=${encodeURIComponent(searchQuery)}`;


    try {
        // Assuming you have an endpoint for search results
        const response = await fetch(searchURL);
        const data = await response.json();
        setSearchResults(data); // Store search results
        setAppPage(search); // Switch to the search results page
    } catch (error) {
        console.error('Search error:', error);
    }
}

    // Function to handle form submission
    const handleCreateAccount = async (e) => {
        e.preventDefault();

        // Validate form (basic check)
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/users/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: formData.username,
                    display_name: formData.username, // Or add a separate field for display name
                    bio: '', // Add a bio if required or remove if not necessary
                }),
            });

            if (response.ok) {
                const data = await response.json();
                alert('User created successfully!');
                setFormData({ email: '', username: '', password: '', confirmPassword: '' }); // Clear the form
                setOpeningPage(loginPage)
                console.log("opening page " + whichOpeningPage)
            } else {
                const errorData = await response.json();
                alert('Error creating User: ' + JSON.stringify(errorData));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while creating the user.');
        }
    };

    switch (whichOpeningPage) {
        case welcomePage:
            return (<>
                <h1 style={{paddingTop: "50px", marginBottom: "0px"}}>TuneShare</h1>
                <Logo/>
                <CreateAccountButton/>
                <LoginButton/>
            </>);
        case createAccountPage:
            return (<>
                <h1>TuneShare</h1>
                <form>
                    <div className="fieldContainer">
                        <label htmlFor="Email">Email</label>
                        <input
                            className="accountInput"
                            type="text"
                            id="Email"
                            name="email"
                            placeholder="jsmith123@email.com"
                            required
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Username">Username</label>
                        <input
                            className="accountInput"
                            type="text"
                            id="Username"
                            name="username"
                            placeholder="jsmith123"
                            required
                            value={formData.username}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Password">Password</label>
                        <input
                            className="accountInput"
                            type="password"
                            id="Password"
                            name="password"
                            placeholder="5oMeS.ecr3T"
                            required
                            value={formData.password}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Confirm Password">Confirm Password</label>
                        <input
                            className="accountInput"
                            type="password"
                            id="Confirm Password"
                            name="confirmPassword"
                            placeholder="5oMeS.ecr3T"
                            required
                            value={formData.confirmPassword}
                            onChange={handleChange}
                        />
                    </div>
                    <CreateAccountButton/>
                </form>
                <LoginButton />
            </>);
        case loginPage:
            return (<>
                <h1>TuneShare</h1>
                <div className="fieldContainer">
                    <form onSubmit={checkLoginCredentials}>
                    <label htmlFor="Username">Username</label>
                        <input value={loginUsername} onChange={handleLoginUsernameChange} key="username" className="accountInput" type="text" id="Username" placeholder="jsmith123"/>
                    <label htmlFor="Password">Password</label>
                        <input value={loginPassword} onChange={handleLoginPasswordChange} key="password" className="accountInput" type="text" id="Password" placeholder="5oMeS.ecr3T" required={true}/>
                        <button style={{width: "307px", height: "67px", fontSize: "20px"}}>Log In</button>
                    </form>
                </div>
                <CreateAccountButton />
            </>);
    }

    function CreateAccountButton() {
        switch(whichOpeningPage) {
            case createAccountPage:
                return (
                    <button
                        style={{width: "307px", height: "67px", fontSize: "20px"}}
                        onClick={handleCreateAccount} // Use form submission handler
                    >
                        Create account
                    </button>
                );
            case loginPage:
                return (<button className="smallButton" onClick={() => setOpeningPage(createAccountPage)}>Don't have an account?<br/>Create one here</button>);
            case welcomePage:
                return(<button className="bigButton" onClick={() => setOpeningPage(createAccountPage)}>Create an account to get started</button>);
            default:
                alert("Something went wrong in CreateAccountButton");
        }
    }

    function LoginButton() {
        switch(whichOpeningPage) {
            case createAccountPage:
                return(<button style={{width: "232px", height: "51px", fontSize: "16px"}} onClick={() => setOpeningPage(loginPage)}>Already have an account?<br/>Log in</button>);
            case loginPage:
                //check if login credentials are valid (in database, password matches)
                console.log(loginUsername, loginPassword)

                //if valid login credentials, send to app 
                return(<Link href="/app" style={{textDecoration: "none"}}>
                    <button style={{width: "307px", height: "67px", fontSize: "20px"}}>Log In</button>
                </Link>);
            case welcomePage:
                return(<button style={{width: "307px", height: "67px", fontSize: "20px"}} onClick={() => setOpeningPage(loginPage)}>Already have an account?<br/>Log in</button>);
            default:
                alert("Something went wrong in LoginButton");
        }
    }

    //unused right now because using this component would unfocus the fields due to constant rendering, intead code is put directly in place 
    //of this function call
    function InputFields() {
        if (whichOpeningPage === createAccountPage) {
            return (
                <form>
                    <div className="fieldContainer">
                        <label htmlFor="Email">Email</label>
                        <input
                            className="accountInput"
                            type="text"
                            id="Email"
                            name="email"
                            placeholder="jsmith123@email.com"
                            required
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Username">Username</label>
                        <input
                            className="accountInput"
                            type="text"
                            id="Username"
                            name="username"
                            placeholder="jsmith123"
                            required
                            value={formData.username}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Password">Password</label>
                        <input
                            className="accountInput"
                            type="password"
                            id="Password"
                            name="password"
                            placeholder="5oMeS.ecr3T"
                            required
                            value={formData.password}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Confirm Password">Confirm Password</label>
                        <input
                            className="accountInput"
                            type="password"
                            id="Confirm Password"
                            name="confirmPassword"
                            placeholder="5oMeS.ecr3T"
                            required
                            value={formData.confirmPassword}
                            onChange={handleChange}
                        />
                    </div>
                    <CreateAccountButton/>
                </form>
            );
        } else {
            return (
                <form>
                    <div className="fieldContainer">
                        <label htmlFor="Username">Username</label>
                        <input className="accountInput" type="text" id="Username" placeholder="jsmith123" required />
                    </div>
                    <div className="fieldContainer">
                        <label htmlFor="Password">Password</label>
                        <input className="accountInput" type="password" id="Password" placeholder="5oMeS.ecr3T" required />
                    </div>
                    <LoginButton />
                </form>
            );
        }
    }
}

export function Logo() {
    let paddingTopValue = "20px";
    let paddingBottomValue ="20px";
    if(window === undefined) {
        paddingTopValue = "0px";
        paddingBottomValue = "0px";
    } else if(window.location.pathname==="/") {
        paddingTopValue = "0px";
        paddingBottomValue = "50px";
    }
    return (<Image style={{paddingBottom: paddingBottomValue, paddingLeft: "20px", paddingRight: "20px", paddingTop: paddingTopValue}}
                   src="/logo.png" width={100} height={100} alt="TuneShare logo"/>);
}
