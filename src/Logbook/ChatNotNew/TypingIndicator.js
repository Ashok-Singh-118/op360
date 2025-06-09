import React, { useEffect, useState } from "react";

const TypingIndicator = ({ text = "Analysing", dotCount = 3, speed = 500 }) => {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) =>
        prev.length < dotCount ? prev + "." : ""
      );
    }, speed);

    return () => clearInterval(interval);
  }, [dotCount, speed]);

  return (
    <span style={{ fontStyle: "italic", color: "#555" }}>
      🔍 {text}{dots}
    </span>
  );
};

export default TypingIndicator;