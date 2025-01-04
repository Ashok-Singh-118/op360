import React, { useState } from "react";
import "./SwitchButton.css";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";

const SwitchMicButton = ({
  isPublicAccess = false,
  setIsPublicAccess,
  offLabel = "Mic OFF",
  onLabel = "Mic ON",
  OffIcon = MicOffIcon,
  OnIcon = MicIcon,
}) => {
  const [isDay, setIsDay] = useState(isPublicAccess);
  const [mediaStream, setMediaStream] = useState(null);
  const [recorder, setRecorder] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcription, setTranscription] = useState("");
  const [recognition, setRecognition] = useState(null);

  const toggleSwitch = async () => {
    const newState = !isDay;
    console.log("Toggle state:", newState);

    setIsPublicAccess(newState);
    setIsDay(newState);

    if (newState) {
      try {
        console.log("Requesting microphone access...");
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        setMediaStream(stream);

        // Start recording
        const mediaRecorder = new MediaRecorder(stream);
        setRecorder(mediaRecorder);

        const chunks = [];
        mediaRecorder.ondataavailable = (event) => {
          chunks.push(event.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: "audio/webm" });
          setAudioBlob(blob);
          console.log("Recording saved.");
          //   downloadAudio(blob); // Save the recording
        };

        mediaRecorder.start();
        console.log("Microphone enabled and recording started.");

        // Initialize speech recognition
        const SpeechRecognition =
          window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
          console.error(
            "Speech Recognition API is not supported in this browser."
          );
          return;
        }

        const recognitionInstance = new SpeechRecognition();
        setRecognition(recognitionInstance);
        recognitionInstance.lang = "en-US"; // Set language
        recognitionInstance.continuous = true; // Keep listening
        recognitionInstance.interimResults = true; // Get partial results

        recognitionInstance.onresult = (event) => {
          const interimTranscription = Array.from(event.results)
            .map((result) => result[0].transcript)
            .join(" ");
          setTranscription(interimTranscription);
          console.log("Transcription:", interimTranscription);
        };

        recognitionInstance.start();
        console.log("Speech recognition started.");
      } catch (error) {
        console.error("Failed to enable the microphone:", error.message);
      }
    } else {
      console.log("Disabling microphone...");

      // Stop speech recognition
      if (recognition) {
        recognition.stop();
        setTranscription();
        console.log("Speech recognition stopped.");
      }

      // Stop recording
      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
        console.log("Recording stopped.");
      }

      // Stop microphone stream
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        setMediaStream(null);
      }
    }
  };

  const downloadAudio = (blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = "recording.webm"; // File name for the recording
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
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
      <div>
        {/* <h3>Live Transcription:</h3> */}
        {/* <p>{transcription}</p> */}
      </div>
    </div>
  );
};

export default SwitchMicButton;
