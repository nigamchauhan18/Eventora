import ChatBot from "react-chatbotify";
import "../../../assets/EventoraChatbot.css";

const askEventoraAI = async (message) => {
  try {
    const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL}/api/chatbot`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      },
    );
    const data = await response.json();
    console.log("Chatbot API Response:", data);
    if (!response.ok) {
      throw new Error(data.reply || `HTTP Error: ${response.status}`);
    }
    if (!data.success) {
      throw new Error(data.reply || "Chatbot request failed.");
    }
    return data.reply;
  } catch (error) {
    console.error("Chatbot API Error:", error);
    throw error;
  }
};

const EventoraChatbot = () => {
  const flow = {
    start: {
      message:
        "👋 Hello! Welcome to Eventora!\n\n" +
        "I'm your AI-powered Eventora Assistant. 🤖\n\n" +
        "You can ask me about events, ticket prices, locations, and recommendations.",
      path: "aiChat",
    },

    aiChat: {
      function: async (params) => {
        const userMessage = params.userInput?.trim();
        if (!userMessage) {
          await params.injectMessage("Please enter a question.");
          return;
        }
        try {
          const answer = await askEventoraAI(userMessage);
          await params.injectMessage(answer);
        } catch (error) {
          console.error("Eventora AI Error:", error);
          await params.injectMessage(
            "Sorry! I'm having trouble connecting to Eventora AI. Please try again.",
          );
        }
      },
      path: "aiChat",
    },
  };

  const settings = {
    general: {
      primaryColor: "#7952e8",
      secondaryColor: "#ffffff",
      fontFamily: "DM Sans, sans-serif",
      showHeader: true,
      showFooter: true,
    },
    header: {
      title: "Eventora Assistant 🤖",
    },
    tooltip: {
      mode: "CLOSE",
      text: "Need help? Chat with us!",
    },
    chatWindow: {
      defaultOpen: false,
      showTypingIndicator: true,
      showScrollbar: true,
    },
    chatInput: {
      enabledPlaceholderText: "Ask me anything...",
      disabledPlaceholderText: "Please wait...",
      characterLimit: 500,
      blockSpam: true,
    },
    chatHistory: {
      storageKey: "eventora_ai_chat_history",
      maxEntries: 30,
    },
  };

  const styles = {
    chatWindowStyle: {
      borderRadius: "18px",
      boxShadow: "0 10px 40px rgba(50, 30, 100, 0.15)",
      border: "1px solid #eee9ff",
    },
    headerStyle: {
      background: "linear-gradient(135deg, #7952e8, #6338d1)",
      color: "#ffffff",
      fontFamily: "DM Sans, sans-serif",
      fontWeight: "700",
    },
    bodyStyle: {
      backgroundColor: "#fcfbff",
      padding: "15px",
    },
    botBubbleStyle: {
      backgroundColor: "#ffffff",
      color: "#242139",
      border: "1px solid #eee9ff",
      borderRadius: "14px",
      padding: "12px 15px",
      fontSize: "13px",
      lineHeight: "1.6",
    },
    userBubbleStyle: {
      background: "linear-gradient(135deg, #7952e8, #6338d1)",
      color: "#ffffff",
      borderRadius: "14px",
      padding: "12px 15px",
      fontSize: "13px",
      lineHeight: "1.6",
    },
    chatInputContainerStyle: {
      backgroundColor: "#ffffff",
      borderTop: "1px solid #eee9ff",
      padding: "12px",
    },
    chatInputAreaStyle: {
      borderRadius: "12px",
      border: "1px solid #e5ddff",
      backgroundColor: "#fcfbff",
      fontSize: "13px",
      padding: "10px",
    },
    sendButtonStyle: {
      backgroundColor: "#7952e8",
      borderRadius: "10px",
    },
    chatButtonStyle: {
      background: "linear-gradient(135deg, #7952e8, #6338d1)",
      boxShadow: "0 6px 20px rgba(121, 82, 232, 0.35)",
    },
  };

  return (
    <div className="eventora-chatbot-wrapper">
      <ChatBot flow={flow} settings={settings} styles={styles} />
    </div>
  );
};

export default EventoraChatbot;
