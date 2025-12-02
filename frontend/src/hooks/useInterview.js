import { useState } from "react";
import axios from "axios";

export default function useInterview() {
  const [history, setHistory] = useState([]);

  const ask = async (role, difficulty) => {
    const res = await axios.post("http://localhost:8000/api/interview/ask", {
      role,
      difficulty,
      history
    });
    return res.data;
  };

  return { ask };
}
