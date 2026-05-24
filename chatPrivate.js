class ChatPrivate extends ChatGroup {
    /**
     * Initializes a private chat.
     * @param {user} otherUser - The person you chat with.
     */
    constructor(otherUser) {
        let names = [currentUser.name, otherUser.name];
        names.sort();
        let uniqueSuffix = names.join("-");

        super(uniqueSuffix); 

        this.roomName = otherUser.name;

        console.log(`Private Chat Initialized. ID: ${this.roomID}, Display Name: ${this.roomName}`);
    }
}
