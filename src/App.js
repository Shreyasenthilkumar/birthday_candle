import React, { useState, useEffect, useRef } from "react";
import "./App.css";

export default function App() {
  const [stage, setStage] = useState("start"); // start, countdown, blow, celebration
  const [count, setCount] = useState(3);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const rafIdRef = useRef(null);

  // Countdown logic
  useEffect(() => {
    let timer;
    if (stage === "countdown" && count > 0) {
      timer = setTimeout(() => setCount(count - 1), 1000);
    } else if (stage === "countdown" && count === 0) {
      setStage("blow");
    }
    return () => clearTimeout(timer);
  }, [count, stage]);

  // Microphone setup
  useEffect(() => {
    if (stage === "blow") {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
          audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
          const source = audioContextRef.current.createMediaStreamSource(stream);
          const analyser = audioContextRef.current.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          analyserRef.current = analyser;
          dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
          detectBlow();
        })
        .catch(err => {
          console.error("Microphone access denied", err);
        });
    }

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [stage]);

  const detectBlow = () => {
    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;

    const check = () => {
      analyser.getByteTimeDomainData(dataArray);
      let max = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const value = Math.abs(dataArray[i] - 128);
        if (value > max) max = value;
      }
      if (max > 40) { // threshold for blow detection
        setStage("celebration");
        return;
      }
      rafIdRef.current = requestAnimationFrame(check);
    };
    check();
  };

  const handleStart = () => {
    setStage("countdown");
    setCount(3);
  };

  return (
    <div className="container">
      {stage === "start" && (
        <button className="start-btn" onClick={handleStart}>
          Start
        </button>
      )}

      {stage === "countdown" && (
        <div className="countdown">{count}</div>
      )}

      {stage === "blow" && (
        <div className="blow-section">
          <div className="candle">
            🕯️ Blow into your mic! 💨
          </div>
        </div>
      )}

      {stage === "celebration" && (
        <div className="celebration">
          <h1 className="celebration-text">
            Happy Birthday, Bunny! 🐰
          </h1>
          <div className="emoji-floating">
            {["🎈", "🎂", "🍰", "🎁", "⭐", "💖"].map((emoji, i) => (
              <div key={i} className={`emoji emoji-${i}`}>
                {emoji}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
