import React, { useState, useEffect } from "react";
import { Text } from "react-native";

export default function TypingText({ text = "", speed = 30, style }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!text) return; // si text undefined ou vide, on ne fait rien

    setDisplayedText("");
    let index = -1;
    const chars = Array.from(text);

    const interval = setInterval(() => {
      if (index < chars.length) {
        setDisplayedText((prev) => prev + chars[index]);
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <Text style={style}>{displayedText}</Text>;
}
