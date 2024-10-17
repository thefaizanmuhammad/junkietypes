let startTime; // To track when the typing starts
let timerInterval;
let timeRemaining = 30; // Set default to 30 for easy mode

const easyParagraphs = [
    "the cat sat on the mat and watched the birds fly by in the bright blue sky as it felt the warm sun on its fur and listened to the sounds of nature all around",
    "she loves to play outside with her friends in the warm sun and soft grass while they laugh and run together making fun memories that last a long time",
    "the dog runs fast and barks happily while chasing a ball in the green park where it plays fetch and rolls in the grass having a great time with its owner",
    "he enjoys reading books about adventures and dreams of being a hero someday where he fights dragons and saves the day while having fun in his mind",
    "the sun sets slowly behind the hills painting the sky with shades of orange and pink that fill the world with beauty as the day comes to a gentle end",
    "they like to ride their bikes on the quiet street listening to music and laughing as they race each other enjoying the breeze and feeling so free together",
    "the flowers bloom in spring bringing colors and sweet scents to the air around making the world look bright and happy while lifting everyones spirits high",
    "he likes to draw pictures of animals and share them with everyone at school as he imagines their lives and adventures making all his friends smile and cheer",
    "the rain falls gently on the roof making a soft sound that helps her sleep well while she dreams of sunny days and fun times spent with her family and friends",
    "they cook dinner together using fresh veggies and spices from the local market while they chat and laugh enjoying the time spent making a delicious meal"
];





const hardParagraphs = [
"As William Faulkner famously said, 'The past is never dead; it's not even past'-a profound reminder that history continuously shapes both our present and future, leaving traces in every aspect of our lives that we cannot ignore.",
"To achieve mastery in any field-whether in science, art, or literature-one requires years of persistence, relentless effort, and true passion for the subject, which ultimately transforms one's identity and desired outcomes in life.",
"Despite the proliferation of numerous social media platforms, nurturing meaningful face-to-face communication remains vital; online interactions often feel superficial and lack genuine connection and depth of understanding.",
"In neuropsychology, understanding executive functions is vital; these essential cognitive processes regulate behavior, govern decision-making, and enable individuals to set effective goals that enhance personal growth.",
"In philosophy, paradoxes and contradictions continually challenge conventional thinking; they often lead to profound insights that encourage deeper reflection on human existence and the fundamental nature of reality itself over time.",
"In psychology, understanding cognitive biases is critical: these tendencies distort perceptions, interfere with decision-making, and can significantly influence judgments and relationships throughout life itself.",
"In forensic psychology, advanced profiling methods provide crucial insight into offenders' behavioral tendencies and motivations. What risks and ethical concerns do such profiles pose in the complex field of criminology today?",
"In psychopathology, attachment theory underscores how relationship dynamics impact emotional regulation throughout life, with long-term implications for mental health and therapy practices that follow from these insights.",
"In humanistic psychology, the concept of self-actualization underscores the importance of nurturing personal growth and pursuing one's true potential, highlighting experiences that foster authentic living and holistic fulfillment.",
"The philosophy of utilitarianism, which favors the greatest good for the greatest number, can clash with individual rights, generating tensions when ethical dilemmas challenge our moral frameworks in society and governance."
];



let promptText = ""; // Initialize the promptText variable
const promptDisplay = document.getElementById("prompt-text");
const timeDisplay = document.getElementById("time");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const restartButton = document.getElementById("restart");

let typedText = ""; // Store what the user has typed
let isTestStarted = false; // Track if the test has started
let currentDifficulty = 'easy'; // Track current difficulty level

// Background element for blurring
const background = document.querySelector('.background');

let usedEasyParagraphs = []; // To track used easy paragraphs
let usedHardParagraphs = []; // To track used hard paragraphs

// Function to shuffle an array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Shuffle paragraphs on load
shuffleArray(easyParagraphs);
shuffleArray(hardParagraphs);

// Function to select a random paragraph based on difficulty
function getRandomParagraph() {
    const paragraphs = currentDifficulty === 'easy' ? easyParagraphs : hardParagraphs;
    let usedParagraphs = currentDifficulty === 'easy' ? usedEasyParagraphs : usedHardParagraphs;

    if (usedParagraphs.length === paragraphs.length) {
        // If all paragraphs have been used, reset the used list and shuffle
        usedParagraphs = [];
        shuffleArray(paragraphs);
    }

    const paragraph = paragraphs.find(p => !usedParagraphs.includes(p));
    usedParagraphs.push(paragraph); // Add the used paragraph to the list
    return paragraph;
}

// Set the prompt text when the page loads or difficulty changes
function setPromptText() {
    promptText = getRandomParagraph();
    promptDisplay.innerHTML = promptText.split("").map(char => `<span class="light">${char}</span>`).join("");
}

// Initialize the prompt text on page load
setPromptText();

document.addEventListener("keydown", handleTyping);

// Handle difficulty selection
document.getElementById('easyButton').addEventListener('click', function() {
    currentDifficulty = 'easy';
    timeRemaining = 30; // Set time limit to 30 for easy mode
    timeDisplay.innerText = `${timeRemaining}s`; // Update the display immediately
    setPromptText(); // Set a new easy paragraph
    this.blur(); // Remove focus from the button

        // Remove active class from all options and add it to easy option
        timeOptions.forEach(opt => opt.classList.remove('active'));
        document.querySelector('.timeOption[data-time="30"]').classList.add('active'); // Set easy option active
});

document.getElementById('hardButton').addEventListener('click', function() {
    currentDifficulty = 'hard';
    timeRemaining = 30; // Set time limit to 25 for hard mode
    timeDisplay.innerText = `${timeRemaining}s`; // Update the display immediately
    setPromptText(); // Set a new hard paragraph
    this.blur(); // Remove focus from the button

        // Remove active class from all options and add it to easy option
        timeOptions.forEach(opt => opt.classList.remove('active'));
        document.querySelector('.timeOption[data-time="30"]').classList.add('active'); // Set easy option active
});

function handleTyping(event) {
    // Define allowed keys for starting the test
    const allowedStartKeys = /^[a-zA-Z]$/; // Only alphabetic keys

    // Allow Page Up and Page Down keys to scroll
    const scrollKeys = [33, 34]; // Page Up (33) and Page Down (34)
    if (scrollKeys.includes(event.keyCode)) {
        return; // Allow scrolling
    }

    // Block starting the test with a space or invalid key
    if (!isTestStarted) {
        if (!allowedStartKeys.test(event.key)) {
            event.preventDefault(); // Prevent any non-alphabetic keys from being processed
            return; // Do not start the test
        }

        // Start the test on the first valid keypress
        startTest(); 
        isTestStarted = true;
        startTime = Date.now(); // Record the start time
        background.classList.add('blur'); // Apply blur to the background

        // Apply blur to the easy and hard buttons
        document.getElementById('easyButton').classList.add('blur');
        document.getElementById('hardButton').classList.add('blur');

        restartButton.style.display = "block"; // Show the restart icon when typing starts
    }

    // Only allow typing when the timer is running
    if (timeRemaining > 0) {
        if (event.key === "Backspace") {
            typedText = typedText.slice(0, -1); // Remove last character on backspace
        } else if (event.key === " ") {
            const promptWords = promptText.split(" ");
            const typedWords = typedText.split(" ");
            const currentWordIndex = typedWords.length - 1;

            // Allow space to move to the next word only if the current word is complete
            if (typedWords[currentWordIndex].trim().length >= promptWords[currentWordIndex].length) {
                typedText += " "; // Add a space to separate words
            } else {
                event.preventDefault(); // Prevent space if the current word is incomplete
            }
        } else if (event.key.length === 1 && /^[a-zA-Z0-9.,'\";:?!-]$/.test(event.key)) {
            // Allow typing of letters, numbers, and specified punctuation
            const promptWords = promptText.split(" ");
            const typedWords = typedText.split(" ");
            const currentWordIndex = typedWords.length - 1;

            // Only allow input if the current word is not complete
            if (typedWords[currentWordIndex].length < promptWords[currentWordIndex].length) {
                typedText += event.key; // Add typed character if it's valid
            } else {
                event.preventDefault(); // Prevent adding letters if the current word is complete
            }
        }

        updatePromptDisplay();
        updateWPM(); // Update WPM in real-time
    }
}

// Add event listener for keydown
document.addEventListener('keydown', handleTyping);

function handleInput() {
    typedText = document.getElementById("text-cursor").innerText; // Update typedText from the contenteditable
    updatePromptDisplay(); // Update the prompt display based on typedText
    updateWPM(); // Update WPM in real-time
}

function focusTypingArea() {
    const textCursor = document.getElementById('text-cursor');
    textCursor.focus(); // Focus on the editable area to show the keyboard
}


// Time option selection
const timeOptions = document.querySelectorAll('.timeOption');

timeOptions.forEach(option => {
    option.addEventListener('click', function() {
        // Remove active class from all options and add it to the clicked option
        timeOptions.forEach(opt => opt.classList.remove('active'));
        this.classList.add('active'); // Mark this option as active

        timeRemaining = parseInt(this.getAttribute('data-time')); // Get the time from data-time attribute
        timeDisplay.innerText = `${timeRemaining}s`; // Update the timer display

        // Removed the line to change the prompt text when selecting time options
        // this.blur(); // Remove focus from the button
    });
});


function updatePromptDisplay() {
    let correctCharacters = 0;
    let updatedPrompt = "";

    const promptWords = promptText.split(" ");
    const typedWords = typedText.split(" ");
    const currentWordIndex = Math.min(typedWords.length - 1, promptWords.length - 1);
    
    let charIndex = 0;

    for (let wordIndex = 0; wordIndex < promptWords.length; wordIndex++) {
        const word = promptWords[wordIndex];
        const isCurrentWord = wordIndex === currentWordIndex;

        for (let i = 0; i < word.length; i++) {
            if (charIndex < typedText.length) {
                // Process each character in the typed text
                if (typedText[charIndex] === word[i]) {
                    updatedPrompt += `<span class="correct">${word[i]}</span>`;
                    correctCharacters++;
                } else {
                    updatedPrompt += `<span class="incorrect">${typedText[charIndex]}</span>`;
                }
            } else {
                // Underline the current word characters only
                if (isCurrentWord) {
                    updatedPrompt += `<span class="underline-current">${word[i]}</span>`;
                } else {
                    updatedPrompt += `<span class="light">${word[i]}</span>`;
                }
            }
            charIndex++;
        }

        // Add space after each word
        if (wordIndex < promptWords.length - 1) {
            if (charIndex < typedText.length && typedText[charIndex] === " ") {
                updatedPrompt += " ";
            } else if (charIndex < typedText.length && typedWords[currentWordIndex + 1] !== undefined) {
                // If the next word is present, treat Enter or any character as incorrect
                updatedPrompt += `<span class="incorrect"> </span>`;
            } else {
                // No additional styles for spaces if it's the current word
                updatedPrompt += " ";
            }
            charIndex++;
        }
    }

    promptDisplay.innerHTML = updatedPrompt;

    // Calculate and display accuracy based only on correct characters
    const typedCharacters = typedText.replace(/\s/g, '').length; // Exclude spaces from the count
    const accuracy = typedCharacters > 0 ? ((correctCharacters / typedCharacters) * 100).toFixed(2) : 100;
    accuracyDisplay.innerText = `Accuracy: ${accuracy}%`;

    // Check if the test is completed
    const lastWord = promptText.trim().split(" ").pop();
    if (typedText.trim().endsWith(lastWord) && typedText.trim() === promptText.trim()) {
        endTest();
    }
}


// Function to start the test
function startTest() {
    timerInterval = setInterval(updateTime, 1000); // Start the timer

    // Disable the easy and hard buttons
    document.getElementById('easyButton').disabled = true;
    document.getElementById('hardButton').disabled = true;

    // Hide time option buttons
    const timeOptions = document.querySelectorAll('.timeOption');
    timeOptions.forEach(option => {
        option.style.display = 'none'; // Hide each time option
    });

    // Reset score and congrats message
    scoreDisplay.innerText = ""; // Clear score display
    document.getElementById("congratsDisplay").innerText = ""; // Clear congratulatory message

    promptDisplay.classList.add('zoom-in'); // Add zoom-in effect when the test starts
    promptDisplay.classList.remove('zoom-out'); // Ensure zoom-out class is removed
}

// Function to end the test
function endTest() {
    clearInterval(timerInterval);
    
    // Retrieve the total time based on the selected time option
    const totalTime = parseInt(document.querySelector('.timeOption.active').getAttribute('data-time')); // Get the time from the active time option
    const timeTaken = totalTime - timeRemaining; // Calculate time taken based on the remaining time

    // Calculate WPM
    const wpm = Math.round((typedText.split(" ").length / timeTaken) * 60);

// Check if the typed text matches the prompt exactly (100% accuracy)
let correctCharacters = 0;

// Remove spaces from both promptText and typedText for comparison
const cleanedPromptText = promptText.replace(/\s/g, '');
const cleanedTypedText = typedText.replace(/\s/g, '');

// Loop through the cleaned prompt text to count correct characters
for (let i = 0; i < cleanedPromptText.length; i++) {
    if (i < cleanedTypedText.length && cleanedTypedText[i] === cleanedPromptText[i]) {
        correctCharacters++;
    }
}

// Calculate accuracy based on the total typed characters excluding spaces
const typedCharacters = cleanedTypedText.length; // Exclude spaces from the count
const accuracy = typedCharacters > 0 ? ((correctCharacters / typedCharacters) * 100).toFixed(2) : 100;



    // Display WPM and accuracy
    timeDisplay.innerText = `${timeTaken}s`; // Only show numeric time taken
    wpmDisplay.innerText = `WPM: ${wpm}`;
    accuracyDisplay.innerText = `Accuracy: ${accuracy}%`;

    // Calculate and display score
    const score = calculateScore(wpm, accuracy, timeTaken);
    scoreDisplay.innerText = `Score: ${score}`; // Assuming you have an HTML element with id 'scoreDisplay'

    // Check for congratulations condition
    const congratsDisplay = document.getElementById("congratsDisplay");
    const clapAudio = document.getElementById("clapAudio"); // Get the clap audio element

    if (accuracy == 100 && timeRemaining > 0) {
        const congratsMessage = "Congratulations! You've finished the test!";
        congratsDisplay.innerText = congratsMessage; // Set the congratulations message
        congratsDisplay.style.display = "block"; // Show the message

        // Play the clap audio when the congrats message appears
        clapAudio.play();

        // Start sprinkle showers when the message is shown
        startMultipleSprinkleShowers();
    } else {
        congratsDisplay.innerText = ""; // Clear message if condition not met
    }

    // Stop audio and update flags
    stopTypingAudio(); // Stop any typing audio
    isTestActive = false; // Set test status to inactive

    // Remove the keydown event listener
    document.removeEventListener("keydown", handleTyping);

    promptDisplay.classList.add('zoom-out'); // Add zoom-out effect when the test ends


}


// Flag to control sprinkle creation
let canCreateSprinkles = false;

// Function to start multiple sprinkle showers
function startMultipleSprinkleShowers() {
    canCreateSprinkles = true; // Allow sprinkles to be created

    // Create a new sprinkle every 500ms
    const sprinkleInterval = setInterval(() => {
        if (canCreateSprinkles) {
            createSprinkles(); // Call the function to create multiple sprinkles
        }
    }, 500); // Adjust this value for frequency of showers

    // Stop the interval after a certain amount of time (optional)
    setTimeout(() => {
        canCreateSprinkles = false; // Disable sprinkles
        clearInterval(sprinkleInterval); // Stop creating new sprinkles
    }, 10000); // Adjust this time as needed
}


// Create multiple sprinkles for each shower
function createSprinkles() {
    const numberOfSprinkles = 100; // Adjust the number of sprinkles per shower
    for (let i = 0; i < numberOfSprinkles; i++) {
        createSprinkle();
    }
}

// Create a single sprinkle
function createSprinkle() {
    const sprinkle = document.createElement('div');
    sprinkle.classList.add('sprinkle');

    // Set a random color
    sprinkle.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;

    // Randomize position
    sprinkle.style.left = `${Math.random() * 100}vw`;
    sprinkle.style.top = `0px`; // Start at the top

    // Append to container
    document.getElementById('sprinkleContainer').appendChild(sprinkle);

    // Animate falling with a smooth fade-out effect
    const duration = 4000 + Math.random() * 3000; // Random duration between 4 to 7 seconds
    sprinkle.animate(
        [
            { transform: 'translateY(0)', opacity: 1 }, // Start fully visible
            { transform: `translateY(${window.innerHeight}px)`, opacity: 0 } // End at the bottom and fade out
        ],
        {
            duration: duration, // Set the random duration
            easing: 'ease-in-out', // Make the animation smoother
            fill: 'forwards'
        }
    );

    // Remove sprinkle after animation completes
    setTimeout(() => {
        sprinkle.remove();
    }, duration); // Time should match or exceed duration of the animation
}


function calculateScore(wpm, accuracy, timeTaken, currentDifficulty) {
    let score = 0;

    // If no typing is done, accuracy is zero, or wpm is too low, return a score of 0
    if (wpm === 0 || accuracy === 0 || wpm < 8) {
        return 0;
    }

    // Define mode-specific factors
    const maxWPM = 120;
    const maxTime = currentDifficulty === 'easy' ? 30 : (currentDifficulty === 'medium' ? 60 : 90);
    const wpmWeight = currentDifficulty === 'easy' ? 0.4 : (currentDifficulty === 'medium' ? 0.35 : 0.3);
    const timeWeight = currentDifficulty === 'easy' ? 0.3 : (currentDifficulty === 'medium' ? 0.25 : 0.2);
    const accuracyWeight = currentDifficulty === 'easy' ? 0.3 : (currentDifficulty === 'medium' ? 0.25 : 0.2);

    // WPM contribution
    let wpmScore = Math.min(wpm, maxWPM);
    wpmScore = (wpmScore / maxWPM) * 100;

    // Time contribution (inversely related to time taken)
    let timeScore = Math.max(0, ((maxTime - timeTaken) / maxTime) * 100);

    // Accuracy contribution (ensure accuracy is between 0 and 100)
    let accuracyScore = Math.min(Math.max(accuracy, 0), 100);

    // Calculate weighted score
    score = (wpmScore * wpmWeight) + (timeScore * timeWeight) + (accuracyScore * accuracyWeight);

    // Adjust score based on accuracy conditions
    if (accuracy < 20) {
        return 0; // Score is 0 if accuracy is below 20
    } else if (accuracy < 85) {
        score = Math.min(80, score); // Score should be below 80 if accuracy is below 85
    }

    // Normalize score to 0-100 range
    score = Math.min(100, Math.max(0, score));

    // Return the total score, rounded to the nearest integer
    return Math.round(score);
}

// Timer update function
function updateTime() {
    timeRemaining--; // Decrement time remaining
    timeDisplay.innerText = `${timeRemaining}s`; // Only show numeric time
    console.log(`Time remaining: ${timeRemaining}s`); // Debug log for time remaining

    // Stop the test when the timer reaches 0
    if (timeRemaining <= 0) {
        endTest();
    }
}

// Real-time WPM update
function updateWPM() {
    const elapsedTime = (Date.now() - startTime) / 1000; // Time in seconds

    // Calculate words typed
    const wordsTyped = typedText.trim().split(/\s+/).filter(word => word.length > 0).length;

    // Calculate WPM, preventing any divide by zero errors
    const wpm = (elapsedTime > 0) ? ((wordsTyped / elapsedTime) * 60).toFixed(2) : 0;

    // Update WPM display
    wpmDisplay.innerText = `WPM: ${wpm}`; // Use template literals for correct syntax
}


// Restart functionality
restartButton.addEventListener("click", function(event) {
    event.preventDefault(); // Prevent default action for the icon
    restartTest();
    restartButton.blur(); // Remove focus from the icon after it's clicked
});

// Function to restart the test
function restartTest() {
    clearInterval(timerInterval); // Stop the timer
    typedText = ""; // Clear the typed text
    isTestStarted = false; // Reset test started flag
    isTestActive = true; // Set test status to active

    // Reset timeRemaining based on the current difficulty
    timeRemaining = currentDifficulty === 'easy' ? 30 : 30;

    // Re-enable the easy and hard buttons
    document.getElementById('easyButton').disabled = false;
    document.getElementById('hardButton').disabled = false;

    // Update the display for the reset timer and stats
    timeDisplay.innerText = `${timeRemaining}s`; // Reset timer display
    wpmDisplay.innerText = "WPM: 0"; // Reset WPM display
    accuracyDisplay.innerText = "Accuracy: 100%"; // Reset accuracy display
    scoreDisplay.innerText = ""; // Clear score display
    document.getElementById("congratsDisplay").innerText = ""; // Clear congratulatory message

    // Clear any existing sprinkles and stop further sprinkles from being created
    clearSprinkles(); // Clears any existing sprinkle elements
    stopSprinkles(); // Stops further sprinkles from being created

    // Set a new prompt for the next test
    setPromptText(); // Set a new random paragraph for the next test
    background.classList.remove('blur'); // Remove blur on restart

    // Remove blur from buttons
    document.getElementById('easyButton').classList.remove('blur');
    document.getElementById('hardButton').classList.remove('blur');

    // Hide the restart icon after restarting
    restartButton.style.display = "none"; 

    // Stop the clapping audio if it was playing
    const clapAudio = document.getElementById("clapAudio"); // Get the clap audio element
    clapAudio.pause(); // Stop the audio from playing
    clapAudio.currentTime = 0; // Reset the audio to the beginning

    // Re-attach keydown handler and re-enable audio
    document.addEventListener("keydown", handleTyping);

        const timeOptions = document.querySelectorAll('.timeOption');
    timeOptions.forEach(option => {
        option.style.display = ''; // Show each time option
        option.disabled = false; // Re-enable the button
    });

            // Remove active class from all options and add it to easy option
            timeOptions.forEach(opt => opt.classList.remove('active'));
            document.querySelector('.timeOption[data-time="30"]').classList.add('active'); // Set easy option active

    promptDisplay.classList.add('zoom-out'); // Add zoom-out effect when the test ends

}

// Function to clear existing sprinkles
function clearSprinkles() {
    const sprinkleContainer = document.getElementById("sprinkleContainer");
    sprinkleContainer.innerHTML = ""; // Remove all sprinkle elements
}

// Function to stop further sprinkles from being created
function stopSprinkles() {
    canCreateSprinkles = false; // Disable further sprinkle creation
}



let hasScrolled = false; // Flag to track if the user has scrolled for the first time

// Show the dialog when the user scrolls for the first time
window.onscroll = function() {
    var footer = document.querySelector('footer');
    
    // Show the footer when scrolling
    if (window.scrollY > 100) { // Adjust the scroll distance as needed
        footer.style.opacity = '1';
        footer.style.visibility = 'visible';
    } else {
        footer.style.opacity = '0';
        footer.style.visibility = 'hidden';
    }

    // Check if it's the first scroll
    if (!hasScrolled && window.scrollY > 100) { // Customize scroll distance if needed
        hasScrolled = true; // Mark that the user has scrolled once
        developerDialog.style.display = 'block'; // Show the dialog
        resultsContainer.classList.add('hidden'); // Hide results in mobile view
        difficultyButtons.classList.add('hidden'); // Hide difficulty buttons in mobile view
    }
};

// Get the elements
const developerLogoLink = document.getElementById('developer-logo-link');
const developerDialog = document.getElementById('developer-dialog');
const closeDialog = document.getElementById('close-dialog');
const resultsContainer = document.getElementById('results');
const difficultyButtons = document.querySelector('.difficulty-container');

// Show the dialog when the Developer logo is clicked
developerLogoLink.addEventListener('click', function(event) {
    event.preventDefault(); // Prevent link default behavior
    developerDialog.style.display = 'block'; // Show the dialog

    if (window.innerWidth <= 950) { // Check if in mobile view or landscape mode
        resultsContainer.classList.add('hidden'); // Hide results
        difficultyButtons.classList.add('hidden'); // Hide difficulty buttons
    }
});

// Close the dialog when the close button is clicked
closeDialog.addEventListener('click', function() {
    closeDeveloperDialog(); // Call the close function
});

// Close the dialog when clicking outside of the dialog box
window.addEventListener('click', function(event) {
    if (event.target === developerDialog) {
        closeDeveloperDialog(); // Call the close function
    }
});

// Prevent scrolling when the spacebar is pressed
window.addEventListener('keydown', function(event) {
    if (event.code === 'Space' && event.target === document.body) {
        event.preventDefault(); // Prevent the default spacebar scrolling
    }
});

// Function to close the developer dialog and show results
function closeDeveloperDialog() {
    developerDialog.style.display = 'none'; // Hide the dialog
    resultsContainer.classList.remove('hidden'); // Show results
    difficultyButtons.classList.remove('hidden'); // Show difficulty buttons
}

// Track the last scroll position
let lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;

// Close the dialog when scrolling up on mobile and landscape
window.addEventListener('scroll', function() {
    // Check if the dialog is open and the screen width is 950px or less (for landscape)
    if (developerDialog.style.display === 'block' && window.innerWidth <= 950) {
        const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // If scrolled up (current scroll is less than last scroll)
        if (currentScrollTop < lastScrollTop) {
            closeDeveloperDialog(); // Call the close function
        }

        // Update last scroll position
        lastScrollTop = currentScrollTop <= 0 ? 0 : currentScrollTop; // For Mobile or negative scrolling
    }
});


// Create a mapping of characters to their respective audio files
const audioFiles = {};
const audioKeys = [
    'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 
    'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 
    'u', 'v', 'w', 'x', 'y', 'z', '.', ',', '?', '!', 
    ' ', ';', ':', 'backspace', "'", '-'
];

// Preload audio files for each character
audioKeys.forEach(key => {
    audioFiles[key] = new Audio('audios/split-2.mp3');
});

// Variable to track typing activity
let typingTimeout;

// Flag to indicate if the test is active
let isTestActive = true; // Initially, the test is active

// Variable to track mute state
let isMuted = false;

// Throttle to prevent audio overlap
let lastPlayedChar = '';
const throttleDelay = 100; // Minimum delay between sounds in milliseconds

// Function to play the audio for the typed character
function playCharacterSound(char) {
    if (!isMuted && audioFiles[char]) { // Check if not muted and the test is active
        // Throttle audio playback
        if (lastPlayedChar === char) {
            return; // Prevent playback if the same character is typed too quickly
        }
        
        const sound = audioFiles[char].cloneNode();
        sound.play().catch(error => {
            console.error('Audio playback error:', error);
        });
        
        lastPlayedChar = char;

        // Reset lastPlayedChar after the throttle delay
        setTimeout(() => {
            lastPlayedChar = '';
        }, throttleDelay);
    }
}

// Function to stop all typing-related audio
function stopTypingAudio() {
    for (const key in audioFiles) {
        if (audioFiles[key].currentTime > 0) {
            audioFiles[key].pause();
            audioFiles[key].currentTime = 0; // Reset to start
        }
    }
}

// Function to handle keydown events
function handleKeyDown(e) {
    // Check if the test is active before playing sound
    if (!isTestActive) {
        return; // Do not play sound if the test is finished
    }
    
    const typedChar = e.key.toLowerCase(); // Convert to lowercase for matching

    // Play the typing sound for any valid character
    if (audioFiles[typedChar]) {
        playCharacterSound(typedChar); // Play sound for the typed character
    }

    // Existing functionality of your typing speed test (leave as is)
}

// Event listener for keydown
document.addEventListener('keydown', handleKeyDown);

// Call this function when the typing test is finished
function onTestFinish() {
    stopTypingAudio(); // Stop typing audio when the test is finished
    isTestActive = false; // Set test status to inactive
    document.removeEventListener('keydown', handleKeyDown); // Remove the keydown event listener
    // Additional functionality for when the test is finished can be added here
}

// Function to toggle mute/unmute
function toggleMute() {
    isMuted = !isMuted; // Toggle mute state
    const speakerIcon = document.getElementById('speakerIcon');

    // Update audio playback state and icon based on mute status
    if (isMuted) {
        stopTypingAudio(); // Stop audio playback
        speakerIcon.src = 'images/mute.png'; // Change to muted icon
    } else {
        speakerIcon.src = 'images/unmute.png'; // Change to unmuted icon
    }
}

// Event listener for the mute button
document.getElementById('muteButton').addEventListener('click', toggleMute);










