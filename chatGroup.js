const TEXT = 0;
const USER_CONNECTED = 1;
const USER_DISCONNECTED = 2;
const PRIVATE_CHAT_REQUEST = 3;

class ChatGroup {
    /**
     * Initializes a chat group, sets up state, and initiates server connection.
     * @param {string} roomName - The name of the chat room.
     */
	constructor(roomName) {
        console.log("ChatGroup created for room:", roomName);
		this.roomName = roomName;
        this.roomID = "CHAT8-" + roomName;
		this.activeUsers = [];
        this.isActive = false;
        this.currentUserID = null;

        this.history = [];

        this.sendMsg = document.querySelector("#send_msg");
        this.inputMsg = document.querySelector("#input_msg");
        this.messagesContainer = document.querySelector(".chat-messages");

        this.boundOnSendMsgClick = this.onSendMsgClick.bind(this);

        this.connectServer();
	}

    /**
     * Establishes a WebSocket connection to the sillyserver.
     */
	connectServer() {
        console.log("Connecting to server...", this.roomID);
		this.server = new SillyClient();
		this.server.connect(
			"wss://sillyserver.gti.upf.edu",
			this.roomID
		);

		this.server.on_ready = (userID) => this.onConnectSuccess(userID);

        this.server.on_user_connected = this.onNewUserConnected.bind(this);
        this.server.on_user_disconnected = this.onUserDisconnected.bind(this);
        this.server.on_message = this.onRecievedMessage.bind(this);
	}

    /**
     * Pushes a message object into the local history array.
     * @param {object} message - The message object to store.
     */
    addMessage(message)
    {
        console.log("Adding message to history:", message);
        this.history.push(message);
    }

    /**
     * Adds a user to the active list and refreshes the UI.
     * @param {object} user - The user object to add.
     */
    addActiveUser(user)
    {
        console.log("Adding active user:", user.name);
        //this.activeUsers.push(user);
        //this.updateActiveUsers();

        const index = this.findUserIdByUserId(user.id);
        if (index === -1) {
            this.activeUsers.push(user);
            this.updateActiveUsers();
        }
    }

    /**
     * Removes a user from the active list by ID and refreshes the UI.
     * @param {string} userID - The ID of the user to remove.
     */
    removeActiveUser(userID)
    {
        console.log("Removing active user ID:", userID);
        //this.activeUsers.splice(this.findUserIdByUserId(userID), 1);
        //this.updateActiveUsers();
        const index = this.findUserIdByUserId(userID);
        if (index >= 0) {
            this.activeUsers.splice(index, 1);
            this.updateActiveUsers();
        }
    }

    /**
     * Activates the group view, rendering history and attaching input listeners.
     */
    switchON() {
        console.log("Switching ON room:", this.roomName);
        this.addHistoryMessages();
        this.updateActiveUsers();
        
        this.sendMsg.addEventListener("click", this.boundOnSendMsgClick);

        document.querySelector('.chat-header h2').innerText = this.roomName;
        this.isActive = true;
    }

    /**
     * Deactivates the group view, clearing messages and detaching input listeners.
     */
    switchOFF() {
        console.log("Switching OFF room:", this.roomName);
        this.deleteHistoryMessage();
        
        this.sendMsg.removeEventListener("click", this.boundOnSendMsgClick);

        this.isActive = false;
    }

    /**
     * Callback for successful server connection. Broadcasts presence to the room.
     * @param {string} userID - The unique ID assigned by the server.
     */
	onConnectSuccess(userID) {
        this.currentUserID = userID;
		console.log("Connection successful. User ID:", userID);

        let myUser = {
            name: currentUser.name,
            avatar: currentUser.avatar,
            id: this.currentUserID
        };

        this.addActiveUser(myUser);

        let newMessage = {
            authorID: this.currentUserID,
            authorName: currentUser.name,
            msg: currentUser.avatar,
            type: USER_CONNECTED
        };

        this.addMessage(newMessage);
        if (this.isActive) this.displayMessage(newMessage);

        this.server.sendMessage(JSON.stringify(newMessage));
	}

    /**
     * Handles a new user connection. If this client is the host (lowest ID), it syncs history.
     * @param {string} userID - The ID of the newly connected user.
     */
    onNewUserConnected(userID)
    {
        console.log("New user connected to room:", userID);
        let existingUsers = this.activeUsers.filter(u => u.id !== userID);

        existingUsers.sort((a, b) => a.id - b.id);
        let smallestIDUser = existingUsers[0];

        if (this.currentUserID === smallestIDUser.id) {
            console.log("Host detected. Syncing history to user:", userID);
        
            this.history.forEach(oldMessage => {
                this.server.sendMessage(JSON.stringify(oldMessage), [userID]);
            });
        }
    }

    /**
     * Handles user disconnection. If this client is the host, it broadcasts the disconnection event.
     * @param {string} userID - The ID of the disconnected user.
     */
    onUserDisconnected(userID) {
        console.log("User disconnected:", userID);
        let removedUser = this.activeUsers[this.findUserIdByUserId(userID)];
        this.removeActiveUser(userID);

        let existingUsers = this.activeUsers;

        if (this.activeUsers.length > 1) {
            existingUsers.sort((a, b) => a.id - b.id);
            let smallestIDUser = existingUsers[0];

            if (this.currentUserID === smallestIDUser.id) {
                console.log("Host detected. Broadcasting disconnect for:", userID);
            
                let newMessage = {
                    authorID: removedUser.id,
                    authorName: removedUser.name,
                    msg: removedUser.avatar,
                    type: USER_DISCONNECTED
                };

                this.addMessage(newMessage);
                if (this.isActive) this.displayMessage(newMessage);

                this.server.sendMessage(JSON.stringify(newMessage));
            }
        }
    }

    /**
     * Handles incoming messages from the server and updates state/UI accordingly.
     * @param {string} _ - Unused parameter.
     * @param {string} data - The stringified JSON message.
     */
    onRecievedMessage(_, data)
    {
        let message = JSON.parse(data);
        console.log("Received message type:", message.type);

        if (message.type == PRIVATE_CHAT_REQUEST) {
            let userRequesting = {
                name: message.authorName,
                avatar: message.msg,
                id: message.authorID
            }
            theChatGroupList.addPrivate(userRequesting);
            return;
        }

        else if (message.type == USER_CONNECTED) {
            let newUser = {
                name: message.authorName,
                avatar: message.msg,
                id: message.authorID
            };
            this.addActiveUser(newUser);
        }

        else if (message.type == USER_DISCONNECTED) {
            this.removeActiveUser(message.authorID);
        }

        this.addMessage(message);
        if (this.isActive) this.displayMessage(message);
    }

    /**
     * Reads input, creates a text message, displays it, and sends it to the server.
     */
    onSendMsgClick()
    {
        if (this.inputMsg.value != "") {
            console.log(`Sending message in ${this.roomName}:`, this.inputMsg.value);

            let newMessage = {
                authorID: this.currentUserID,
                authorName: currentUser.name,
                msg: this.inputMsg.value,
                type: TEXT
            };

            this.addMessage(newMessage);
            if (this.isActive) this.displayMessage(newMessage);

            this.server.sendMessage(JSON.stringify(newMessage));
            this.inputMsg.value = "";
        }
    }

    /**
     * Handles the logic when the private message button is clicked.
     * @param {string} targetUserID - The ID of the user to message.
     */
    onSendPrivateMessage(targetUserID) {
        console.log("Initiating private chat with:", targetUserID);
        
        let newMessage = {
            authorID: currentUser.id,
            authorName: currentUser.name,
            msg: currentUser.avatar,
            type: PRIVATE_CHAT_REQUEST
        };

        this.server.sendMessage(JSON.stringify(newMessage), [targetUserID]);

        theChatGroupList.addPrivate(this.activeUsers[this.findUserIdByUserId(targetUserID)]);
    }
	
    /**
     * Renders a message object into the DOM.
     * @param {object} message - The message object to display.
     */
    displayMessage(message)
    {
        console.log("Displaying message in UI.");
        if (message.type == TEXT) {
            var elem = document.createElement("div");
            elem.className = "message";
            elem.innerHTML = "User "+message.authorName+" : "+message.msg;
            this.messagesContainer.appendChild(elem);
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }

        else if (message.type == USER_CONNECTED) {
            let elem = document.createElement("p");
            elem.className = "user_connected";
            elem.innerHTML = "User " + message.authorName +" connected";
            this.messagesContainer.appendChild(elem);
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
    }

    /**
     * Renders a single active user into the sidebar list.
     * @param {object} user - The user object to display.
     */
    displayActiveUser(user) {
        let ul = document.querySelector(".active-users-list");

        let li = document.createElement("li");
        li.className = "active-user";

        let userInfo = document.createElement("div");
        userInfo.innerHTML = `
            <img
                src="avatars/${user.avatar}.png"
                alt="Avatar"
                class="chat-avatar"
            />
            <span class="chat-name">${user.name}</span>
        `;

        let pmButton = document.createElement("button");
        pmButton.innerText = "Priv Msg";
        pmButton.className = "pm-btn";

        pmButton.addEventListener("click", () => {
            this.onSendPrivateMessage(user.id);
        });

        li.appendChild(userInfo);
        
        if (user.id !== this.currentUserID) {
            li.appendChild(pmButton);
        }

        ul.appendChild(li);
        ul.scrollTop = ul.scrollHeight;
    }

    /**
     * Clears all message elements from the chat container.
     */
    deleteHistoryMessage() {
        console.log("Clearing chat history from view.");
        document.querySelector('.chat-messages').innerHTML = '';
    }

    /**
     * Iterates through the history array and displays all messages.
     */
    addHistoryMessages() {        
        console.log("Loading chat history to view.");
        this.history.forEach(item => {
            this.displayMessage(item);
        });
    }

    /**
     * Re-renders the entire active user list.
     */
    updateActiveUsers() {
        console.log("Updating active user list UI.");
        let ul = document.querySelector(".active-users-list");
        ul.innerHTML = "";

        this.activeUsers.forEach(user => {
            this.displayActiveUser(user);
        });
    }

    /**
     * Finds a user's index in the activeUsers array by their ID.
     * @param {string} userID - The ID to search for.
     * @returns {number} The index of the user.
     */
    findUserIdByUserId(userID) {
        return this.activeUsers.findIndex(user => user.id === userID);
    }
}
