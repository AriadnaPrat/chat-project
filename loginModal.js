let currentUser = null;
let initialChatGroup = null;
let selectedAvatar = null;

/**
 * Attaches click listeners to all avatar options.
 * Handles visual selection state and updates the selectedAvatar variable.
 */
document.querySelectorAll('.avatar-option').forEach(img => {

    img.addEventListener('click', () => {
        console.log("Avatar selected:", img.getAttribute('data-id'));

        document.querySelectorAll('.avatar-option').forEach(i => i.classList.remove('selected'));
        
        img.classList.add('selected');
        selectedAvatar = img.getAttribute('data-id');
    });
});

/**
 * Attaches listener to the Join button.
 * Validates inputs, creates the currentUser object, joins the room, and hides the modal.
 */
document.getElementById('join-btn').addEventListener('click', () => {

    currentUser = {
        name: document.getElementById('username-input').value,
        avatar: selectedAvatar,
        id: null
    };
    let initialRoomID = document.getElementById('room-input').value;

    if (!currentUser.name || !initialRoomID || !currentUser.avatar) {
        console.warn("Join failed: Missing fields.");
        alert("Please fill in all fields and choose an avatar!");
        return;
    }

    console.log(`User ${currentUser.name} joined room ${initialRoomID} with avatar ${currentUser.avatar}`);

    theChatGroupList.addGroup(initialRoomID);
    
    document.getElementById('login-modal').style.display = 'none';
});
