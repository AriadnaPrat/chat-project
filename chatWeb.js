class ChatWeb {
    /**
     * Initializes the web application, setting up group lists and DOM event listeners.
     */
    constructor() {
        console.log("ChatWeb initialized.");
        this.groupList = [];
        this.activeGroup = null;

        this.chatListContainer = document.querySelector('.chat-list');
        this.newGroupBtn = document.getElementById('add-group-btn');
        this.newGroupInput = document.getElementById('new-group-id');

        if (emoji){
            emoji.registerEmojiPicker();
        }

        this.newGroupBtn.onclick = () => this.onAddNewGroupClick();
    }

    /**
     * Creates a new chat group instance and adds it to the visual interface.
     * @param {string} roomName - The name of the room to be created.
     */
    addGroup(roomName) {
        let existingId = this.findGroupIdByName(roomName);
        if (existingId !== -1) {
            console.log("Group already exists. Switching to:", roomName);
            let existingGroup = this.groupList[existingId];
            // Assuming the DOM order matches the groupList order
            let existingElement = this.chatListContainer.children[existingId];
            this.onGroupChange(existingGroup, existingElement);
            return;
        }

        console.log("Adding new group:", roomName);
        let newGroup = new ChatGroup(roomName);
        this.groupList.push(newGroup);

        let groupElement = document.createElement('div');
        groupElement.className = 'chat-list-item';

        groupElement.innerHTML = `
            <img
                src="avatars/team.png"
                alt="Avatar"
                class="chat-avatar"
            />
            <div class="chat-info">
                <span class="chat-name">${roomName}</span>
            </div>
        `;

        groupElement.onclick = () => {
            this.onGroupChange(newGroup, groupElement);
        };

        this.chatListContainer.appendChild(groupElement);

        let newId = this.groupList.length - 1;
        this.switchToGroup(newId);
    }

    /**
     * Creates a new chat private instance and adds it to the visual interface.
     * @param {string} otherUserName - The name of the person you chat with.
     */
    addPrivate(otherUser) {
        let existingId = this.findGroupIdByName(otherUser.name);
        if (existingId !== -1) {
            console.log("Private chat already exists. Switching to:", otherUser.name);
            let existingGroup = this.groupList[existingId];
            let existingElement = this.chatListContainer.children[existingId];
            this.onGroupChange(existingGroup, existingElement);
            return;
        }

        console.log("Adding new private with:", otherUser.name);
        let newGroup = new ChatPrivate(otherUser);
        this.groupList.push(newGroup);

        let groupElement = document.createElement('div');
        groupElement.className = 'chat-list-item';
        
        let avatarId = otherUser.avatar;

        groupElement.innerHTML = `
            <img
                src="avatars/${avatarId}.png"
                alt="Avatar"
                class="chat-avatar"
            />
            <div class="chat-info">
                <span class="chat-name">${otherUser.name}</span>
            </div>
        `;

        groupElement.onclick = () => {
            this.onGroupChange(newGroup, groupElement);
        };

        this.chatListContainer.appendChild(groupElement);

        let newId = this.groupList.length - 1;
        this.switchToGroup(newId);
    }

    /**
     * Deactivates the current group and activates the target group by ID.
     * @param {number} newGroupID - The index of the group in the groupList array.
     */
    switchToGroup(newGroupID) {
        console.log("Switching to group index:", newGroupID);
        if (this.activeGroup !== null) this.activeGroup.switchOFF();
        let newGroup = this.groupList[newGroupID];
        newGroup.switchON();
        this.activeGroup = newGroup;
    }

    /**
     * Handles the UI updates when a user clicks a group item.
     * @param {ChatGroup} group - The group object being selected.
     * @param {HTMLElement} element - The DOM element representing the group.
     */
    onGroupChange(group, element) {
        console.log("User clicked group:", group.roomName);
        document.querySelectorAll('.chat-list-item').forEach(item => {
            item.classList.remove('active');
        });
        element.classList.add('active');

        let groupId = this.findGroupIdByName(group.roomName);
        this.switchToGroup(groupId);
        
        console.log("Switched to group:", group.roomName);
    }

    /**
     * Triggered when the user attempts to create a new group via the input button.
     * Validates input and existence before creation.
     */
    onAddNewGroupClick() {
        let roomName = this.newGroupInput.value.trim();

        if (roomName === "") {
            console.warn("Attempted to add group with empty name.");
            alert("Please enter a room name.");
            return;
        }

        this.addGroup(roomName);
        this.newGroupInput.value = "";
    }

    /**
     * Helper to find the index of a group object by its name.
     * @param {string} roomName - The name to search for.
     * @returns {number} The index of the group.
     */
    findGroupIdByName(roomName) {
        return this.groupList.findIndex(group => group.roomName === roomName);
    }

}

const theChatGroupList = new ChatWeb();
