import React, { useState } from "react";
import axios from "axios";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const askQuestion = async () => {
    const res = await axios.post("http://localhost:8000/api/interview/ask", {
      role: "developer",
      difficulty: "easy",
      history: []
    });

    setQuestion(res.data.question);
  };

  const evaluate = async () => {
    const res = await axios.post("http://localhost:8000/api/interview/evaluate", {
      question,
      answer
    });
    alert(JSON.stringify(res.data, null, 2));
  };

  return (
    <div className="p-6">
      <h1>AI Interview Agent</h1>

      <button onClick={askQuestion}>Start Interview</button>

      {question && (
        <>
          <p><b>Question:</b> {question}</p>
          <textarea onChange={(e) => setAnswer(e.target.value)} />
          <button onClick={evaluate}>Submit Answer</button>
        </>
      )}
    </div>
  );
}
