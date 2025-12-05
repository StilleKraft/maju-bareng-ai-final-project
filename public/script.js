document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const userInput = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");

  if (!chatForm || !userInput || !chatBox) {
    console.error("Required DOM elements are missing.");
    return;
  }

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const message = userInput.value.trim();
    if (!message) return;

    // 1. Add user's message to chat box
    appendMessage("user", message);
    userInput.value = "";

    // 2. Show temporary "Thinking..." bot message
    const thinkingId = "thinking-" + Date.now();
    appendMessage("bot", "Thinking...", thinkingId);

    try {
      // 3. Send POST request to /api/chat
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation: [
            {
              role: "user",
              content: message,
            },
          ],
        }),
      });

      // Remove "Thinking..." message
      removeMessage(thinkingId);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      // 4. Show AI's reply
      if (data.output) {
        appendMessage("bot", data.output);
      } else {
        appendMessage("bot", "Sorry, no response received.");
      }
    } catch (error) {
      console.error("Error:", error);
      removeMessage(thinkingId);
      appendMessage("bot", "Failed to get response from server.");
    }
  });

  function appendMessage(sender, text, id = null) {
    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${sender}-message`;
    
    if (sender === "bot") {
      // Parse markdown for bot messages
      const htmlContent = typeof marked !== "undefined" ? marked.parse(text) : text;
      messageDiv.innerHTML = `<strong>AI:</strong> ${htmlContent}`;
    } else {
      messageDiv.textContent = `You: ${text}`;
    }

    if (id) {
      messageDiv.id = id;
    }
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight; // Auto-scroll to bottom
  }

  function removeMessage(id) {
    const element = document.getElementById(id);
    if (element) {
      element.remove();
    }
  }
});
