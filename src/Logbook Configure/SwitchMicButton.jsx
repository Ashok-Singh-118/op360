import React, { useState, useEffect } from "react";
import "./SwitchButton.css";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";

const SwitchMicButton = ({
  isPublicAccess = false,
  setIsPublicAccess,
  offLabel = "Mic OFF",
  onLabel = "Mic ON",
  OffIcon = MicOffIcon,
  OnIcon = MicIcon,
  updatedGridDataTest,
  setGridDataTest,
  onPassiveFieldChange,
  pollObj,
  setPollObj,
}) => {
  const subscriptionKey =
    "D4fvUDK3hnHElKGCSADuSBvZrDvzxjKgBbeVayGqW9AvxYFk3ahcJQQJ99AKACYeBjFXJ3w3AAAYACOGkbZq";
  const serviceRegion = "eastus";

  const [isDay, setIsDay] = useState(isPublicAccess);
  const [recognizer, setRecognizer] = useState(null);
  const [transcription, setTranscription] = useState("");
  const [interimResult, setInterimResult] = useState("");
  const [socket, setSocket] = useState(null);

  // Initialize WebSocket
  useEffect(() => {
    console.log("I M IN USE_EFFECT");
    const ws = new WebSocket("wss://op360.greenware.app:5000/ws");
    ws.onopen = () => {
      console.log("WebSocket connection established.");
    };
    ws.onmessage = (message) => {
      console.log("WebSocket received:", message.data);
      handleWebSocketData(message.data); // Handle the incoming WebSocket data
    };
    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    ws.onclose = () => {
      console.log("WebSocket connection closed.");
    };
    setSocket(ws);

    return () => {
      ws.close();
    };
  }, []);

  function excelReferenceToCellId(excelRef) {
    const match = excelRef.match(/^([A-Z]+)(\d+)$/);
    if (!match) {
      throw new Error("Invalid Excel reference format.");
    }
    const columnLetters = match[1];
    const row = match[2];

    let col = 0;
    for (let i = 0; i < columnLetters.length; i++) {
      col *= 26;
      col += columnLetters.charCodeAt(i) - 65 + 1;
    }

    return `_${row}_${col}`;
  }

  function transformObjectKeys(obj) {
    const transformedObj = {};
    for (const [key, value] of Object.entries(obj)) {
      const newKey = excelReferenceToCellId(key);
      transformedObj[newKey] = value;
    }
    return transformedObj;
  }

  const handleWebSocketData = async (data) => {
    try {
      const parsedData = JSON.parse(data); // Parse the WebSocket data
      const transformedData = transformObjectKeys(parsedData); // Transform the keys

      if (Object.keys(transformedData).length > 0) {
        // Use functional state update to ensure the latest state is used
        updatedGridDataTest = updatedGridDataTest.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (
              transformedData.hasOwnProperty(cell.cellId) ||
              transformedData.hasOwnProperty(cell.aliasId)
            ) {
              return {
                ...cell,
                value:
                  transformedData[cell.cellId] !== undefined
                    ? transformedData[cell.cellId]
                    : transformedData[cell.aliasId],
              };
            }
            return cell;
          }),
        }));

        await setGridDataTest(updatedGridDataTest);

        // Retrieve the latest grid data after the state update
        const latestGridData = updatedGridDataTest;

        // Process each cell asynchronously
        await Promise.all(
          latestGridData.flatMap((item) =>
            item.cellData.map((cell) => {
              if (
                transformedData.hasOwnProperty(cell.cellId) ||
                transformedData.hasOwnProperty(cell.aliasId)
              ) {
                return onPassiveFieldChange(
                  cell,
                  latestGridData,
                  setGridDataTest,
                  pollObj,
                  setPollObj
                );
              }
              return null;
            })
          )
        );
      } else {
        console.log("No data to update from WebSocket.");
      }
    } catch (error) {
      console.error("Error processing WebSocket data:", error);
    }
  };

  const startRecognition = () => {
    const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(
      subscriptionKey,
      serviceRegion
    );

    speechConfig.speechRecognitionLanguage = "en-IN";

    const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
    const speechRecognizer = new SpeechSDK.SpeechRecognizer(
      speechConfig,
      audioConfig
    );

    setRecognizer(speechRecognizer);

    speechRecognizer.recognizing = (s, e) => {
      setInterimResult(e.result.text);
    };

    speechRecognizer.recognized = (s, e) => {
      if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
        const finalText = e.result.text;
        setTranscription((prev) => `${prev} ${finalText}`);
        setInterimResult("");

        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(finalText);
          console.log("Sent to WebSocket:", finalText);
        }
      } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
        console.log("No speech recognized.");
      }
    };

    speechRecognizer.startContinuousRecognitionAsync();
  };

  const stopRecognition = () => {
    if (recognizer) {
      recognizer.stopContinuousRecognitionAsync(() => {
        console.log("Recognition stopped.");
        setRecognizer(null);
        setInterimResult("");
        setTranscription("");
      });
    }
  };

  const toggleSwitch = () => {
    const newState = !isDay;
    console.log("Toggle state:", newState);

    if (newState) {
      console.log("My Socket : ", socket);
      // if (socket.onopen() === undefined) {
      //   alert("No Connection Build");
      //   return;
      // }
      setIsPublicAccess(newState);
      setIsDay(newState);
      startRecognition();
    } else {
      stopRecognition();
      setIsPublicAccess(newState);
      setIsDay(newState);
    }
  };

  return (
    <div>
      <div
        className={`switch-container ${isDay ? "night" : "day"}`}
        onClick={toggleSwitch}
      >
        <div className="switch-ball">{isDay ? <OnIcon /> : <OffIcon />}</div>
        <span className={`switch-label ${isDay ? "label-day" : "label-night"}`}>
          {isDay ? onLabel : offLabel}
        </span>
      </div>
      {isDay && (
        <div className="transcription-container">
          <p>Transcription:</p>
          <div className="transcription-text">
            {transcription}{" "}
            <span className="interim-text">{interimResult}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SwitchMicButton;
