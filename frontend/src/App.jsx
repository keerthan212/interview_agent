import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./App.css";

const API_BASE = "http://127.0.0.1:8000/api/interview";

// List of available job roles
const JOB_ROLES = [
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Software Engineer",
  "DevOps Engineer",
  "Data Scientist",
  "Machine Learning Engineer",
  "Data Engineer",
  "Product Manager",
  "Project Manager",
  "UI/UX Designer",
  "Mobile Developer",
  "iOS Developer",
  "Android Developer",
  "React Developer",
  "Node.js Developer",
  "Python Developer",
  "Java Developer",
  "C++ Developer",
  "C# Developer",
  "Go Developer",
  "Rust Developer",
  "Cloud Engineer",
  "AWS Engineer",
  "Azure Engineer",
  "Security Engineer",
  "Cybersecurity Analyst",
  "QA Engineer",
  "Test Engineer",
  "System Administrator",
  "Network Administrator",
  "Database Administrator",
  "Business Analyst",
  "Technical Lead",
  "Engineering Manager",
  "Software Architect",
  "Solutions Architect",
  "Scrum Master",
  "Agile Coach",
  "Product Owner",
  "Business Intelligence Analyst",
  "Data Analyst",
  "Systems Analyst",
  "IT Support Specialist",
  "Help Desk Technician",
  "IT Consultant",
  "Salesforce Developer",
  "Blockchain Developer",
  "Game Developer",
  "Embedded Systems Engineer",
  "Firmware Engineer",
];

// Role Autocomplete Component
const RoleAutocomplete = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredRoles, setFilteredRoles] = useState(JOB_ROLES);
  const [inputValue, setInputValue] = useState(value);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);

    if (newValue.trim() === "") {
      setFilteredRoles(JOB_ROLES);
    } else {
      const filtered = JOB_ROLES.filter((role) =>
        role.toLowerCase().includes(newValue.toLowerCase())
      );
      setFilteredRoles(filtered);
    }
    setIsOpen(true);
  };

  const handleSelect = (selectedRole) => {
    setInputValue(selectedRole);
    onChange(selectedRole);
    setIsOpen(false);
  };

  const handleFocus = () => {
    setIsOpen(true);
    if (inputValue.trim() === "") {
      setFilteredRoles(JOB_ROLES);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="autocomplete-wrapper" ref={wrapperRef}>
      <div className="autocomplete-input-wrapper">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          className="control-input autocomplete-input"
          placeholder="Type or select a role..."
        />
        <span className="autocomplete-arrow">▼</span>
      </div>
      {isOpen && filteredRoles.length > 0 && (
        <div className="autocomplete-dropdown">
          {filteredRoles.slice(0, 10).map((role, index) => (
            <div
              key={index}
              className="autocomplete-option"
              onClick={() => handleSelect(role)}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <span>{role}</span>
            </div>
          ))}
          {filteredRoles.length > 10 && (
            <div className="autocomplete-more">
              +{filteredRoles.length - 10} more roles
            </div>
          )}
        </div>
      )}
      {isOpen && filteredRoles.length === 0 && (
        <div className="autocomplete-dropdown">
          <div className="autocomplete-no-results">
            No roles found. You can type a custom role.
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  const [role, setRole] = useState("Full Stack Developer");
  const [difficulty, setDifficulty] = useState("easy");
  const [history, setHistory] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [micPermissionGranted, setMicPermissionGranted] = useState(null);
  const messagesEndRef = useRef(null);
  const speechSynthesisRef = useRef(null);
  const recognitionRef = useRef(null);
  const currentQuestionRef = useRef(currentQuestion);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Keep currentQuestion ref updated
  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);

  // Auto-submit function for voice answers
  const handleAutoSubmit = async (voiceAnswer, question = null) => {
    const questionToEvaluate = question || currentQuestionRef.current;
    if (!questionToEvaluate || !voiceAnswer.trim()) {
      return;
    }

    try {
      setLoading(true);

      // Add user's voice answer to chat
      setMessages((prev) => [
        ...prev,
        { sender: "user", text: voiceAnswer, type: "answer" },
      ]);

      const res = await axios.post(`${API_BASE}/evaluate`, {
        question: questionToEvaluate,
        answer: voiceAnswer,
        role: role || "",
        difficulty: difficulty || "",
      });

      const { scores, feedback } = res.data;

      const feedbackText = `Scores → Depth: ${scores.depth}/10, Accuracy: ${scores.accuracy}/10, Communication: ${scores.communication}/10, Overall: ${scores.overall}/10.\nFeedback: ${feedback}`;

      setMessages((prev) => [
        ...prev,
        { sender: "agent", text: feedbackText, type: "feedback", scores },
      ]);

      setAnswer("");
      setCurrentQuestion(""); // Clear current question after evaluation
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.detail || err.message || "Error during evaluation. Check backend logs.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Text-to-Speech function
  const speakText = (text) => {
    if (!voiceEnabled) return;

    // Stop any ongoing speech
    if (speechSynthesisRef.current) {
      window.speechSynthesis.cancel();
    }

    // Check if browser supports speech synthesis
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure voice settings
      utterance.rate = 0.9; // Slightly slower for clarity
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      utterance.lang = 'en-US';

      // Try to use a more natural voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => 
        voice.name.includes('Google') || 
        voice.name.includes('Natural') ||
        voice.name.includes('Samantha') ||
        voice.name.includes('Alex')
      );
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Handle speech events
      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        speechSynthesisRef.current = null;
        setIsSpeaking(false);
      };

      utterance.onerror = (error) => {
        console.error('Speech synthesis error:', error);
        speechSynthesisRef.current = null;
        setIsSpeaking(false);
      };

      speechSynthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech synthesis not supported in this browser');
    }
  };

  // Initialize Speech Recognition
  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true; // Keep listening until stopped
      recognition.interimResults = true; // Show interim results
      recognition.lang = 'en-US';
      
      let finalTranscript = '';
      
      recognition.onstart = () => {
        setIsListening(true);
        finalTranscript = '';
      };
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        
        // Process all results
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Update answer with both final and interim results
        const fullTranscript = finalTranscript + interimTranscript;
        setAnswer(fullTranscript.trim());
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'no-speech') {
          // Don't alert on no-speech, just stop
          setIsListening(false);
        } else if (event.error === 'not-allowed') {
          setMicPermissionGranted(false);
          alert('Microphone permission denied. Please click "Request Microphone Access" to enable it.');
          setIsListening(false);
        } else if (event.error === 'aborted') {
          // User stopped, this is normal
          setIsListening(false);
        } else {
          setIsListening(false);
        }
      };
      
      recognition.onend = () => {
        setIsListening(false);
        // Auto-submit if there's a final transcript
        if (finalTranscript.trim()) {
          // Small delay to ensure state is updated
          setTimeout(() => {
            const currentAnswer = finalTranscript.trim();
            if (currentAnswer) {
              setAnswer(currentAnswer);
              // Auto-submit the answer - get current question from ref
              const questionToUse = currentQuestionRef.current;
              if (questionToUse && currentAnswer) {
                handleAutoSubmit(currentAnswer, questionToUse);
              }
            }
          }, 500);
        }
      };
      
      recognitionRef.current = recognition;
    } else {
      setIsSpeechSupported(false);
      console.warn('Speech recognition not supported in this browser');
    }

    // Load voices when component mounts
    if ('speechSynthesis' in window) {
      // Some browsers load voices asynchronously
      const loadVoices = () => {
        window.speechSynthesis.getVoices();
      };
      
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  // Stop speech function
  const stopSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      speechSynthesisRef.current = null;
      setIsSpeaking(false);
    }
  };

  // Replay current question
  const replayQuestion = () => {
    if (currentQuestion) {
      speakText(currentQuestion);
    } else {
      // Find the last question from messages
      const lastQuestion = messages
        .filter(msg => msg.sender === "agent" && msg.type === "question")
        .pop();
      
      if (lastQuestion) {
        speakText(lastQuestion.text);
      } else {
        alert("No question available to replay. Please start the interview first.");
      }
    }
  };


  // Request microphone permission
  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermissionGranted(true);
      // Stop the stream immediately as we just needed permission
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      setMicPermissionGranted(false);
      if (error.name === 'NotAllowedError') {
        alert('Microphone permission denied. Please allow microphone access in your browser settings and try again.');
      } else if (error.name === 'NotFoundError') {
        alert('No microphone found. Please connect a microphone and try again.');
      } else {
        alert('Error accessing microphone: ' + error.message);
      }
      return false;
    }
  };

  // Check microphone permission
  const checkMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermissionGranted(true);
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      setMicPermissionGranted(false);
      return false;
    }
  };

  // Check microphone permission on mount
  useEffect(() => {
    if (isSpeechSupported && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      checkMicrophonePermission();
    }
  }, [isSpeechSupported]);

  // Start voice input
  const startListening = async () => {
    if (!currentQuestion) {
      alert("Please start the interview first by clicking 'Start Interview'");
      return;
    }
    
    // Check and request microphone permission if needed
    if (micPermissionGranted === false || micPermissionGranted === null) {
      const hasPermission = await checkMicrophonePermission();
      if (!hasPermission) {
        const granted = await requestMicrophonePermission();
        if (!granted) {
          return;
        }
      }
    }
    
    if (recognitionRef.current && !isListening) {
      try {
        setAnswer(""); // Clear previous answer
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setIsListening(false);
        if (error.message.includes('not-allowed') || error.name === 'NotAllowedError') {
          setMicPermissionGranted(false);
          alert('Microphone permission denied. Please allow microphone access and try again.');
        }
      }
    }
  };

  // Stop voice input and auto-submit
  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      // The onend handler will handle auto-submission
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      stopListening();
    };
  }, []);

  const startOrNextQuestion = async () => {
    try {
      setLoading(true);
      setFinished(false);

      const res = await axios.post(`${API_BASE}/ask`, {
        role,
        difficulty,
        history,
      });

      const { question, finished: isFinished = false } = res.data;

      if (!question) {
        alert("No question received from backend.");
        return;
      }

      setCurrentQuestion(question);
      setHistory((prev) => [...prev, question]);

      setMessages((prev) => [
        ...prev,
        { sender: "agent", text: question, type: "question" },
      ]);

      // Speak the question
      speakText(question);

      if (isFinished) {
        setFinished(true);
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.detail || err.message || "Error contacting backend. Check if FastAPI is running.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!currentQuestion) {
      alert("Click 'Start / Next Question' first.");
      return;
    }
    if (!answer.trim()) {
      alert("Please type an answer.");
      return;
    }

    try {
      setLoading(true);

      setMessages((prev) => [
        ...prev,
        { sender: "user", text: answer, type: "answer" },
      ]);

      const res = await axios.post(`${API_BASE}/evaluate`, {
        question: currentQuestion,
        answer,
        role: role || "",
        difficulty: difficulty || "",
      });

      const { scores, feedback } = res.data;

      const feedbackText = `Scores → Depth: ${scores.depth}/10, Accuracy: ${scores.accuracy}/10, Communication: ${scores.communication}/10, Overall: ${scores.overall}/10.\nFeedback: ${feedback}`;

      setMessages((prev) => [
        ...prev,
        { sender: "agent", text: feedbackText, type: "feedback", scores },
      ]);

      setAnswer("");
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.detail || err.message || "Error during evaluation. Check backend logs.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  return (
    <div className="app-wrapper">
      <div className="app-container">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <h1 className="app-title">AI Interview Agent</h1>
            <p className="app-subtitle">
              Practice your interview skills with AI-powered questions and real-time feedback
            </p>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="main-card">
          {/* Controls Section */}
          <div className="controls-section">
            <div className="control-item">
              <label className="control-label">
                Role Position
              </label>
              <RoleAutocomplete
                value={role}
                onChange={setRole}
              />
            </div>

            <div className="control-item">
              <label className="control-label">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="control-select"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="control-item">
              <label className="control-label">
                Actions
              </label>
              <div className="action-button-wrapper">
                <button
                  onClick={startOrNextQuestion}
                  disabled={loading}
                  className={`btn btn-primary ${messages.length > 0 ? 'btn-next' : 'btn-start'}`}
                  title={messages.length > 0 ? "Get the next interview question" : "Start your interview session"}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span className="button-text">
                        {messages.length === 0 ? "Start Interview" : "Next Question"}
                      </span>
                      {messages.length > 0 && (
                        <span className="question-count">({history.length})</span>
                      )}
                    </>
                  )}
                </button>
                {messages.length > 0 && (
                  <div className="action-hint">
                    {history.length} question{history.length !== 1 ? 's' : ''} asked
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="chat-section">
            <div className="section-header">
              <label className="section-title">
                Interview Dialogue
              </label>
              <div className="voice-controls">
                <button
                  onClick={() => {
                    setVoiceEnabled(!voiceEnabled);
                    if (voiceEnabled) {
                      stopSpeech();
                    }
                  }}
                  className={`voice-toggle ${voiceEnabled ? 'voice-enabled' : 'voice-disabled'}`}
                  title={voiceEnabled ? "Disable voice assistant" : "Enable voice assistant"}
                >
                  <span className="voice-label">{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
                </button>
                {(currentQuestion || messages.some(msg => msg.sender === "agent" && msg.type === "question")) && (
                  <button
                    onClick={replayQuestion}
                    className="voice-replay"
                    title="Replay the current question"
                    disabled={!voiceEnabled}
                  >
                    Replay Question
                  </button>
                )}
                {voiceEnabled && isSpeaking && (
                  <button
                    onClick={stopSpeech}
                    className="voice-stop"
                    title="Stop current speech"
                  >
                    Stop
                  </button>
                )}
              </div>
            </div>
            <div className="chat-container">
              {messages.length === 0 && (
                <div className="empty-state">
                  <p>Click <strong>"Start / Next Question"</strong> to begin your interview</p>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`message ${msg.sender === "user" ? "message-user" : "message-agent"}`}
                >
                  <div className={`message-bubble ${msg.type === "feedback" ? "message-feedback" : ""}`}>
                    <div className="message-header">
                      <span className="message-sender">
                        {msg.sender === "user" ? "You" : "AI Agent"}
                      </span>
                      {msg.type && (
                        <span className="message-type">
                          {msg.type === "question" ? "Question" : msg.type === "feedback" ? "Feedback" : ""}
                        </span>
                      )}
                    </div>
                    <div className="message-content">{msg.text}</div>
                    {msg.scores && (
                      <div className="scores-display">
                        <div className="score-item">
                          <span className="score-label">Depth</span>
                          <div className="score-bar-container">
                            <div 
                              className="score-bar" 
                              style={{ width: `${msg.scores.depth * 10}%` }}
                            />
                          </div>
                          <span className="score-value">{msg.scores.depth}/10</span>
                        </div>
                        <div className="score-item">
                          <span className="score-label">Accuracy</span>
                          <div className="score-bar-container">
                            <div 
                              className="score-bar" 
                              style={{ width: `${msg.scores.accuracy * 10}%` }}
                            />
                          </div>
                          <span className="score-value">{msg.scores.accuracy}/10</span>
                        </div>
                        <div className="score-item">
                          <span className="score-label">Communication</span>
                          <div className="score-bar-container">
                            <div 
                              className="score-bar" 
                              style={{ width: `${msg.scores.communication * 10}%` }}
                            />
                          </div>
                          <span className="score-value">{msg.scores.communication}/10</span>
                        </div>
                        <div className="score-item score-overall">
                          <span className="score-label">Overall</span>
                          <div className="score-bar-container">
                            <div 
                              className="score-bar score-bar-overall" 
                              style={{ width: `${msg.scores.overall * 10}%` }}
                            />
                          </div>
                          <span className="score-value">{msg.scores.overall}/10</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Answer Section */}
          <div className="answer-section">
            <label className="section-title">
              Your Response
            </label>
            <div className="textarea-container">
              <textarea
                rows={5}
                placeholder="Type your answer here... Be detailed and specific."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="answer-textarea"
                disabled={!currentQuestion || loading}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey && !loading && currentQuestion && answer.trim()) {
                    submitAnswer();
                  }
                }}
              />
              <div className="textarea-footer">
                <div className="textarea-stats">
                  <span className="word-count">{wordCount} words</span>
                  <span className="hint-text">Press Ctrl + Enter to submit</span>
                </div>
                {isSpeechSupported && currentQuestion && (
                  <div className="voice-input-controls">
                    {micPermissionGranted === false && (
                      <button
                        onClick={requestMicrophonePermission}
                        className="voice-input-btn voice-permission-btn"
                        title="Click to request microphone access"
                      >
                        <span>Request Microphone Access</span>
                      </button>
                    )}
                    {micPermissionGranted !== false && (
                      <>
                        {!isListening ? (
                          <button
                            onClick={startListening}
                            disabled={loading}
                            className="voice-input-btn voice-start"
                            title="Click to record your answer. It will be automatically submitted when you stop."
                          >
                            <span>Record Answer</span>
                          </button>
                        ) : (
                          <button
                            onClick={stopListening}
                            className="voice-input-btn voice-stop-btn"
                            title="Click to stop recording and submit your answer"
                          >
                            <span className="voice-pulse"></span>
                            <span>Stop & Submit</span>
                          </button>
                        )}
                        {isListening && (
                          <span className="recording-indicator">Recording...</span>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Section */}
          <div className="submit-section">
            <button
              onClick={submitAnswer}
              disabled={loading || !currentQuestion || !answer.trim()}
              className="btn btn-submit"
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  <span>Evaluating...</span>
                </>
              ) : (
                <span>Submit Answer</span>
              )}
            </button>
            {finished && (
              <div className="completion-badge">
                <span>Interview completed — no more questions</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
