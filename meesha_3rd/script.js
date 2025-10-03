// Import Firebase services
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, serverTimestamp, query, setLogLevel } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyBhaPXJaB9We4DfsCVHOVzugsyXHKJ5ALk",
  authDomain: "meesha3rd.firebaseapp.com",
  projectId: "meesha3rd",
  storageBucket: "meesha3rd.firebasestorage.app",
  messagingSenderId: "740069434115",
  appId: "1:740069434115:web:6c7b2296d5398ece59bf36",
  measurementId: "G-NKW9L3C1Q9"
};

const appId = firebaseConfig.appId || 'meesha-party-rsvp';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
setLogLevel('debug');

// --- Authentication ---
// Sign in the user, either with a provided token or anonymously.
async function authenticateUser() {
    try {
        await signInAnonymously(auth);
    } catch (error) {
        console.error("Authentication failed:", error);
    }
}

// --- Firestore Collection Reference ---
// All RSVPs will be stored in this public collection.
const rsvpCollectionPath = `/artifacts/${appId}/public/data/rsvps`;
const rsvpCollection = collection(db, rsvpCollectionPath);

// --- DOM Elements ---
const rsvpForm = document.getElementById('rsvp-form');
const nameInput = document.getElementById('name');
const guestsInput = document.getElementById('guests');
const successMessage = document.getElementById('success-message');
const guestList = document.getElementById('guest-list');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

// --- Setup Listeners after Authentication ---
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in, now we can set up our listeners.
        console.log("Authenticated. Setting up Firestore listeners.");
        
        // --- Event Listener for Form Submission ---
        if (rsvpForm) {
            rsvpForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = nameInput.value.trim();
                const guests = parseInt(guestsInput.value, 10);
                
                if (name && guests > 0) {
                    try {
                        // Add a new document with the RSVP data to Firestore
                        await addDoc(rsvpCollection, {
                            name: name,
                            guests: guests,
                            createdAt: serverTimestamp() // To sort by time if needed
                        });
                        
                        // Show success message and clear the form
                        successMessage.classList.remove('hidden');
                        rsvpForm.reset();
                        
                        // Hide the success message after 3 seconds
                        setTimeout(() => {
                            successMessage.classList.add('hidden');
                        }, 3000);
                        
                    } catch (error) {
                        console.error("Error adding document: ", error);
                        alert("Sorry, there was an error submitting your RSVP. Please try again.");
                    }
                }
            });
        }

        // --- Real-time Guest List ---
        // Listen for changes in the RSVP collection and update the list.
        const q = query(rsvpCollection);
        onSnapshot(q, (snapshot) => {
            if (guestList) {
                if (snapshot.empty) {
                    guestList.innerHTML = `<li class="text-gray-500">Be the first to RSVP!</li>`;
                    return;
                }
                
                guestList.innerHTML = ''; // Clear the list
                snapshot.docs.forEach(doc => {
                    const rsvp = doc.data();
                    const li = document.createElement('li');
                    li.className = 'text-gray-800 text-lg';
                    li.textContent = `${rsvp.name} (${rsvp.guests} ${rsvp.guests > 1 ? 'guests' : 'guest'})`;
                    guestList.appendChild(li);
                });
            }
        }, (error) => {
            if (guestList) {
                console.error("Snapshot listener error:", error);
                guestList.innerHTML = `<li class="text-red-500">Error loading guest list.</li>`;
            }
        });

    } else {
        console.log("User is not authenticated.");
    }
});


// --- Initialize ---
// Start the authentication process when the page loads.
authenticateUser();

let currentImageIndex = 0;
const images = document.querySelectorAll('.carousel-image');
const totalImages = images.length;
const carouselTrack = document.querySelector('.carousel-track');
let intervalId;

function updateCarousel() {
    const offset = -currentImageIndex * 100;
    if (carouselTrack) {
        carouselTrack.style.transform = `translateX(${offset}%)`;
    }
}

function showNextImage() {
    currentImageIndex = (currentImageIndex + 1) % totalImages;
    updateCarousel();
}

function showPrevImage() {
    currentImageIndex = (currentImageIndex - 1 + totalImages) % totalImages;
    updateCarousel();
}

function startAutoplay() {
    intervalId = setInterval(showNextImage, 3000);
}

function stopAutoplay() {
    clearInterval(intervalId);
}

if (totalImages > 0) {
    startAutoplay();

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            stopAutoplay();
            showPrevImage();
            startAutoplay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            stopAutoplay();
            showNextImage();
            startAutoplay();
        });
    }
}

function createPumpkin() {
    const pumpkin = document.createElement('div');
    pumpkin.classList.add('pumpkin');
    
    const container = document.getElementById('pumpkin-container');
    if (container) {
        container.appendChild(pumpkin);

        const startX = Math.random() * window.innerWidth;
        const duration = Math.random() * 5 + 5; // 5 to 10 seconds

        pumpkin.style.left = `${startX}px`;
        pumpkin.style.animationDuration = `${duration}s`;

        pumpkin.addEventListener('animationend', () => {
            pumpkin.remove();
        });
    }
}

setInterval(createPumpkin, 1000);