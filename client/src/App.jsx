import { useState } from "react";

export default function App() {
  const [messages, setMessages] = useState([]);  // Array of { role: 'user' | 'assistant', content: string }
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);  // Add user message to chat
    setInput("");
    setIsLoading(true);

    try {
      //const res = await fetch("/api/chat", {
      const res = await fetch("http://localhost:3000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMessage] }),  // Send full history
      });
      const data = await res.json();

      if (data.reply) {
        const botMessage = { role: "assistant", content: data.reply };
        setMessages((prev) => [...prev, botMessage]);  // Add bot response
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: "Error: No response from bot." }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Error: Failed to connect to server." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "Arial, sans-serif" }}>
      {/* Chat Messages Area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          backgroundColor: "#f5f5f5",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "#888", marginTop: "50px" }}>
            Start a conversation by typing a message below.
          </div>
        )}
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "70%",
              padding: "10px 15px",
              borderRadius: "18px",
              backgroundColor: msg.role === "user" ? "#007bff" : "#e9ecef",
              color: msg.role === "user" ? "#fff" : "#000",
              wordWrap: "break-word",
            }}
          >
            {msg.content}
          </div>
        ))}
        {isLoading && (
          <div style={{ alignSelf: "flex-start", padding: "10px 15px", color: "#888" }}>
            Bot is typing...
          </div>
        )}
      </div>

      {/* Input Area */}
      <div style={{ padding: "20px", borderTop: "1px solid #ddd", backgroundColor: "#fff" }}>
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            style={{
              flex: 1,
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "20px",
              outline: "none",
            }}
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            style={{
              padding: "10px 20px",
              border: "none",
              borderRadius: "20px",
              backgroundColor: isLoading ? "#ccc" : "#007bff",
              color: "#fff",
              cursor: isLoading ? "not-allowed" : "pointer",
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}