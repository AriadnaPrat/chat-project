class Emoji{
    /**
     * Initializes DOM references needed for the emoji picker.
     */
    constructor(){
        this.emojiBtn = document.querySelector("#emoji-btn");
        this.emojiPicker = document.querySelector("#emoji-picker");
        this.inputMsg = document.querySelector("#input_msg");
    }

    /**
     * Registers all event listeners required for the emoji picker.
     * - Toggles emoji picker visibility
     * - Inserts selected emoji into the input field
     * - Closes picker when clicking outside
     */
    registerEmojiPicker() {
        if (!this.emojiBtn || !this.emojiPicker || !this.inputMsg) return;

        /**
         * Toggles the emoji picker when the emoji button is clicked.
         * Stops propagation to prevent immediate closing.
         */
        this.emojiBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.emojiPicker.classList.toggle("hidden");
        });

        /**
         * Global click handler for:
         * - Emoji selection
         * - Closing the picker when clicking outside
         */
        document.addEventListener("click", (e) => {

            // Inserts the clicked emoji into the message input
            if (e.target.closest(".emoji-picker span")) {
                this.inputMsg.value += e.target.textContent;
                this.inputMsg.focus();
            }

            // Closes the emoji picker if click occurs outside of it
            if (!e.target.closest(".emoji-picker") && e.target.id !== "emoji-btn") {
                this.emojiPicker.classList.add("hidden");
            }
        });
    }
}

const emoji = new Emoji();