// src/ChatBot.js
import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  TextField,
  IconButton,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Box,
  Button,
} from "@mui/material";
import ReactMarkdown from "react-markdown";

import SendIcon from "@mui/icons-material/Send";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";

import { Dropdown } from "primereact/dropdown";

import { sendMessageToBot } from "./chatApi";
import TypingIndicator from "../Chatbot/TypingIndicator";
import { getAllActiveFormInfo } from "../LogbookApi";
import { getUserDetailsByUserID } from "../../UserModuleUpdated/UsermoduleApi";
import { getCurrentUser } from "../../UserModuleUpdated/helper";
import { m } from "framer-motion";

const ChatUI = () => {
  // const logbookOptions = [
  //   { label: "Nimyle FC Pine With AAE Bulk", value: 2237 },

  //   { label: "NimyleFC 80599", value: 37 },
  //   // { label: "Downtime Shuffle V2", value: 36 },
  //   // { label: "Downtime Shuffle", value: 35 },
  //   // { label: "Downtime", value: 47 },
  //   // { label: "Daily Report", value: 29 },
  //   // { label: "Maintenance", value: 30 },
  //   // { label: "Inspection Q1", value: 31 },
  //   { label: "Safety Check", value: 32 },
  //   { label: "Safety Test", value: 51 },
  // ];
  const [logbookOptions, setLogbookOptions] = useState([]);
  const [logbookId, setLogbookId] = useState(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcription, setTranscription] = useState("");
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [chatHistory, setChatHistory] = useState([
    { role: "assistant", content: "Hi! How can I help you today? 🤖" },
  ]);

  // Load chat history from localStorage
  useEffect(() => {
    console.log("logbookId", logbookId);
    const saved = localStorage.getItem(`chatbot_messages_${logbookId}`);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([
        { sender: "bot", text: "Hi! How can I help you today? 🤖" },
      ]);
    }
  }, [logbookId]);
  useEffect(() => {
    fetchAllActiveForms();
  }, []);

  const fetchAllActiveForms = async () => {
    // console.log("fetchAllActiveForms() called");
    // const userID='info@greenwave.co.in'
    let userID = getCurrentUser();
    // userID = decryptTokenId(userID);
    // console.log("Current userID : ", userID);

    const userDetails = await getUserDetailsByUserID(userID);

    let currentUserGroupDetails = [];
    if (userDetails) {
      // setCurrentUser(userDetails);
      currentUserGroupDetails = userDetails.group.map((data) => {
        return data.groupID;
      });
    }

    let finalFormList = [];
    const allForms = await getAllActiveFormInfo();

    if (allForms) {
      allForms.forEach((logbook) => {
        if (
          currentUserGroupDetails.some(
            (data) => logbook.userGroup.split(",").includes(data) //* if the logbook contains groups as of the current user groups then include those logbooks
          )
          // || userDetails.department.deptId.trim().toLowerCase() === logbook.department.trim().toLowerCase()
        ) {
          finalFormList.push(logbook);
        }
      });
    }

    setLogbookOptions(finalFormList);
    // // console.log("Final Logbook forms :", finalFormList);
    // let map = new Map();
    // if (finalFormList) {
    //   finalFormList.forEach((form) => {
    //     // console.log("Form : ", form);
    //     map.set(form.formID, form);
    //   });

    //   console.log("My logbook map : ", map);
    //   // setAllActiveFormsMap(map);
    //   // console.log("Form Map : ", map);
    // }
  };

  // Save chat to localStorage and scroll
  useEffect(() => {
    if (logbookId) {
      localStorage.setItem(
        `chatbot_messages_${logbookId}`,
        JSON.stringify(messages)
      );
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, logbookId]);

  const handleSend = async () => {
    if (!input.trim() || !logbookId) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, { sender: "user", text: input }]);
    setInput("");
    setIsTyping(true);

    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);

    await fetchBotResponse(logbookId, updatedHistory);
  };

  const fetchBotResponse = async (logbookId, history) => {
    let streamedMessage = "";

    try {
      const reply = await sendMessageToBot(logbookId, history);

      const chunks = reply.split(""); // Simulate streaming by characters
      for (let i = 0; i < chunks.length; i++) {
        streamedMessage += chunks[i];
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          const updated = [...prev];
          if (last?.sender === "streaming") updated.pop();
          return [...updated, { sender: "streaming", text: streamedMessage }];
        });
        await new Promise((res) => setTimeout(res, 20));
      }

      setMessages((prev) => {
        const updated = [...prev];
        if (updated[updated.length - 1]?.sender === "streaming") {
          updated.pop();
        }
        return [...updated, { sender: "bot", text: streamedMessage }];
      });

      const botMessage = { role: "assistant", content: streamedMessage };
      setChatHistory((prev) => [...prev, botMessage]);
    } catch (err) {
      const errMsg = err.message || "Connection failed.";
      setMessages((prev) => [...prev, { sender: "bot", text: errMsg }]);
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", content: errMsg },
      ]);
    }

    setIsTyping(false);
  };

  const handleClearChat = () => {
    if (logbookId) {
      localStorage.removeItem(`chatbot_messages_${logbookId}`);
    }
    setMessages([{ sender: "bot", text: "Hi! How can I help you today? 🤖" }]);
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser does not support Speech Recognition 😢");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setTranscription("Listening...");
    };

    recognition.onend = () => {
      setListening(false);
      setTranscription("");
    };

    recognition.onerror = (event) => {
      console.error("Speech error:", event.error);
      setListening(false);
      if (event.error === "not-allowed") alert("Microphone blocked.");
    };

    recognition.onresult = async (event) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript && logbookId) {
        setTranscription("");
        setInput("");

        const userMessage = { role: "user", content: finalTranscript };
        const updatedHistory = [...chatHistory, userMessage];

        setChatHistory(updatedHistory);
        setMessages((prev) => [
          ...prev,
          { sender: "user", text: finalTranscript },
        ]);
        setIsTyping(true);

        await fetchBotResponse(logbookId, updatedHistory);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <Container
      maxWidth="sm"
      sx={{ py: 2, height: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Typography variant="h4" align="center" gutterBottom>
        🤖 ChatBook 📖
      </Typography>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Dropdown
          value={logbookId}
          onChange={(e) => setLogbookId(e.value)}
          options={logbookOptions}
          optionLabel="formName"
          optionValue="formID"
          placeholder="Select Logbook"
          style={{ width: "200px" }}
        />
        <Button variant="outlined" color="error" onClick={handleClearChat}>
          🗑️ Clear Chat
        </Button>
      </Box>

      <Paper
        sx={{
          flexGrow: 1,
          overflowY: "auto",
          maxHeight: "60vh",
          mb: 2,
          p: 2,
          bgcolor: "#f5f5f5",
        }}
      >
        <List>
          {messages.map((msg, i) => (
            <ListItem
              key={i}
              sx={{
                justifyContent:
                  msg.sender === "user" ? "flex-end" : "flex-start",
                flexDirection: msg.sender === "user" ? "row-reverse" : "row",
              }}
            >
              <ListItemAvatar>
                <Avatar
                  sx={{ bgcolor: msg.sender === "bot" ? "orange" : "blue" }}
                >
                  {msg.sender === "bot" || msg.sender === "streaming"
                    ? "🤖"
                    : "🐵"}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                disableTypography
                sx={{
                  maxWidth: "75%",
                  bgcolor: msg.sender === "user" ? "#1976d2" : "#e0e0e0",
                  color: msg.sender === "user" ? "#fff" : "#000",
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  ml: msg.sender === "bot" ? 1 : 0,
                  mr: msg.sender === "user" ? 1 : 0,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {msg.sender === "bot" || msg.sender === "streaming" ? (
                  <div style={{ color: "#000" }}>
                    {/* <ReactMarkdown>{msg.text}</ReactMarkdown> */}
                    {msg.text ? (
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    ) : (
                      <Typography variant="body1">Finding...</Typography>
                    )}
                  </div>
                ) : (
                  msg.text
                )}
              </ListItemText>
            </ListItem>
          ))}
        </List>
        <div ref={messagesEndRef} />
      </Paper>

      {transcription && (
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ mb: 1, ml: 1, fontStyle: "italic" }}
        >
          🎙️ {transcription}
        </Typography>
      )}

      <Box display="flex" gap={1}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder={
            logbookId
              ? "Type a message or use mic..."
              : "Select logbook to chat..."
          }
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={!logbookId}
        />
        <IconButton
          onClick={startListening}
          color={listening ? "error" : "primary"}
          disabled={!logbookId}
        >
          {listening ? <MicOffIcon /> : <MicIcon />}
        </IconButton>
        <IconButton color="primary" onClick={handleSend} disabled={!logbookId}>
          <SendIcon />
        </IconButton>
      </Box>
    </Container>
  );
};

export default ChatUI;
