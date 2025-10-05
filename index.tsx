/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';

// -- ACTION REQUIRED --
// 1. Create a private bin on https://jsonbin.io with the defaultScores object below as content.
// 2. Paste your Bin ID and API Key here.
const JSONBIN_API_KEY = '$2a$10$ZHVwddzyRCRTnm7ygepd7uShIoJ7JK36mx/zNy4qHPiP8Ue9sLDqG'; // <-- PASTE YOUR API KEY HERE
const JSONBIN_BIN_ID = '68e239afd0ea881f4095dc7d';   // <-- PASTE YOUR BIN ID HERE
const JSONBIN_URL = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;


const PREDEFINED_QUESTIONS = [
  {
    question: "What does LAN stand for?",
    options: [
      "Local Access Network",
      "Local Area Network",
      "Large Area Network",
      "Logical Access Node"
    ],
    answer: "Local Area Network"
  },
  {
    question: "Which of the following best describes a Local Area Network (LAN)?",
    options: [
      "A network connecting computers worldwide",
      "A network covering a small geographic area such as a school or office",
      "A wireless connection using satellites",
      "A personal connection between two phones"
    ],
    answer: "A network covering a small geographic area such as a school or office"
  },
  {
    question: "Which device connects multiple computers together within a LAN?",
    options: ["Router", "Switch", "Server", "Modem"],
    answer: "Switch"
  },
  {
    question: "The main function of a router in a LAN is to:",
    options: [
      "Connect computers to the internet",
      "Store user data",
      "Print documents",
      "Power up the computers"
    ],
    answer: "Connect computers to the internet"
  },
  {
    question: "In a LAN, which cable is commonly used to connect computers to the switch?",
    options: ["HDMI cable", "USB cable", "UTP cable", "VGA cable"],
    answer: "UTP cable"
  },
  {
    question: "How does data travel between devices in a LAN network?",
    options: [
      "It jumps randomly from one computer to another",
      "It travels through cables or wireless signals between connected devices",
      "It only moves when a computer is turned off",
      "It stays in one device permanently"
    ],
    answer: "It travels through cables or wireless signals between connected devices"
  },
  {
    question: "Which of the following is not a network device?",
    options: ["Router", "Switch", "Mouse", "Hub"],
    answer: "Mouse"
  },
  {
    question: "Why is a switch important in a LAN network?",
    options: [
      "It stores data like a hard drive",
      "It distributes data to the correct device within the network",
      "It connects the network to the internet",
      "It increases the speed of the CPU"
    ],
    answer: "It distributes data to the correct device within the network"
  },
  {
    question: "In a LAN analogy to the human body, which part acts like the nerves that transmit signals?",
    options: ["Router", "Switch", "Network cables", "Computers"],
    answer: "Network cables"
  },
  {
    question: "Why is it important to design a LAN before actual setup?",
    options: [
      "To make it look good on paper only",
      "To know the network cost and avoid errors during installation",
      "To avoid using cables",
      "To remove computers from the network"
    ],
    answer: "To know the network cost and avoid errors during installation"
  }
];

const defaultScores = {
    "Group 1": 0, "Group 2": 0, "Group 3": 0, "Group 4": 0, "Group 5": 0,
};

const getScores = async () => {
  // FIX: Removed impossible comparison to placeholder string 'YOUR_JSONBIN_BIN_ID'.
  if (!JSONBIN_BIN_ID) {
    console.warn('JSONBin Bin ID is not configured. Using local scores.');
    return defaultScores;
  }
  try {
    const response = await fetch(`${JSONBIN_URL}/latest`, {
        headers: {
            'X-Master-Key': JSONBIN_API_KEY,
        }
    });
    if (!response.ok) {
      if (response.status === 404) {
        console.warn("JSONBin bin not found or empty. Returning default scores.");
        return defaultScores;
      }
      throw new Error(`Failed to fetch scores: ${response.statusText}`);
    }
    const data = await response.json();
    return data.record || defaultScores;
  } catch (e) {
    console.error("Failed to fetch scores from JSONBin", e);
    return defaultScores;
  }
};

const setScores = async (newScores) => {
  // FIX: Removed impossible comparisons to placeholder strings for API Key and Bin ID.
  if (!JSONBIN_API_KEY || !JSONBIN_BIN_ID) {
    console.error('JSONBin API Key or Bin ID is not configured. Cannot save scores.');
    return;
  }
  try {
    await fetch(JSONBIN_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': JSONBIN_API_KEY,
      },
      body: JSON.stringify(newScores),
    });
  } catch (e) {
    console.error("Failed to set scores to JSONBin", e);
  }
};


const TeacherDashboard = ({ onBack }) => {
  const [scores, setScoresState] = useState(defaultScores);

  useEffect(() => {
    const fetchScores = async () => {
      const currentScores = await getScores();
      setScoresState(currentScores);
    };

    fetchScores(); // Fetch immediately
    const interval = setInterval(fetchScores, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, []);

  const handleResetScores = async () => {
      await setScores(defaultScores);
      setScoresState(defaultScores);
  };

  const maxScore = PREDEFINED_QUESTIONS.length * 10;

  return (
    <div className="container">
      <h1>Teacher Dashboard</h1>
      <div className="dashboard-content">
        <div className="scoreboard">
          <h2>Scoreboard</h2>
          <table>
            <thead>
              <tr>
                <th>Group</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(scores).map(([group, score]) => (
                <tr key={group}>
                  <td>{group}</td>
                  <td>{score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="score-graph">
          <h2>Real-time Graph</h2>
          <div className="graph-container">
            {Object.entries(scores).map(([group, score]) => (
              <div key={group} className="bar-wrapper">
                <div className="bar" style={{ height: `${(Number(score) / maxScore) * 100}%` }}>
                  <span className="bar-score">{score}</span>
                </div>
                <div className="bar-label">{group}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="button-group">
        <button className="btn" onClick={handleResetScores}>Reset All Scores</button>
        <button className="btn btn-secondary" onClick={onBack}>Back to Homepage</button>
      </div>
    </div>
  );
};


const App = () => {
  const [gameState, setGameState] = useState('start'); // 'start', 'group-selection', 'playing', 'answered', 'finished', 'teacher-login', 'teacher-dashboard'
  const [score, setScore] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: '' });
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherError, setTeacherError] = useState('');
  
  const questionData = PREDEFINED_QUESTIONS[currentQuestionIndex];

  const startGame = () => {
    setGameState('group-selection');
  };
  
  const handleGroupSelect = async (groupNum) => {
    const groupName = `Group ${groupNum}`;
    setSelectedGroup(groupName);

    const currentScores = await getScores();
    currentScores[groupName] = 0;
    await setScores(currentScores);
    
    setScore(0);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setFeedback({ message: '', type: '' });
    setGameState('playing');
  };

  const handleOptionClick = (option) => {
    if (gameState === 'answered') return;
    setSelectedAnswer(option);
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null) return;

    setGameState('answered');

    if (selectedAnswer === questionData.answer) {
      setFeedback({ message: 'Correct!', type: 'correct' });
      const newScore = score + 10;
      setScore(newScore);

      const currentScores = await getScores();
      currentScores[selectedGroup] = newScore;
      await setScores(currentScores);
    } else {
      setFeedback({ message: `Incorrect. The correct answer is: ${questionData.answer}`, type: 'incorrect' });
    }
  };
  
  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < PREDEFINED_QUESTIONS.length) {
      setCurrentQuestionIndex(nextIndex);
      setSelectedAnswer(null);
      setFeedback({ message: '', type: '' });
      setGameState('playing');
    } else {
      setGameState('finished');
    }
  };

  const handlePlayAgain = () => {
    setGameState('group-selection');
  };

  const handleGoToHomepage = () => {
    setGameState('start');
  };
  
  const handleTeacherLogin = (e) => {
    e.preventDefault();
    if (teacherPassword === '2662') {
        setGameState('teacher-dashboard');
        setTeacherError('');
        setTeacherPassword('');
    } else {
        setTeacherError('Incorrect password. Please try again.');
    }
  };

  const renderContent = () => {
    if (gameState === 'start') {
      return (
        <div className="container">
          <svg className="app-logo" width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 20V18M9 18V16M9 18H7C5.89543 18 5 17.1046 5 16V14M9 18H11C12.1046 18 13 17.1046 13 16V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M15 20V18M15 18V16M15 18H17C18.1046 18 19 17.1046 19 16V14M15 18H13C11.8954 18 11 17.1046 11 16V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 4V6M9 6V8M9 6H7C5.89543 6 5 6.89543 5 8V10M9 6H11C12.1046 6 13 6.89543 13 8V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M15 4V6M15 6V8M15 6H17C18.1046 6 19 6.89543 19 8V10M15 6H13C11.8954 6 11 6.89543 11 8V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="2" y="2" width="20" height="20" rx="3" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
          <h1>TLE-ICT Quiz Bowl</h1>
          <p>Test your knowledge in Technology and Livelihood Education - Information and Communications Technology.</p>
          <div className="button-group">
            <button className="btn" onClick={startGame}>
              Start Quiz
            </button>
            <button className="btn btn-secondary" onClick={() => setGameState('teacher-login')}>
              Login as Teacher
            </button>
          </div>
        </div>
      );
    }
    
    if (gameState === 'teacher-login') {
      return (
        <div className="container">
          <h1>Teacher Login</h1>
          <form onSubmit={handleTeacherLogin} className="teacher-login-form">
            <input
              type="password"
              value={teacherPassword}
              onChange={(e) => setTeacherPassword(e.target.value)}
              placeholder="Enter password"
              aria-label="Teacher password"
              className="password-input"
            />
            <button type="submit" className="btn">Login</button>
          </form>
          {teacherError && <p className="feedback incorrect">{teacherError}</p>}
          <button className="btn btn-secondary" onClick={handleGoToHomepage}>Back to Homepage</button>
        </div>
      );
    }

    if (gameState === 'teacher-dashboard') {
      return <TeacherDashboard onBack={handleGoToHomepage} />;
    }

    if (gameState === 'group-selection') {
      return (
        <div className="container">
          <h1>Select Your Group</h1>
          <div className="group-selection-container">
            {[1, 2, 3, 4, 5].map(groupNum => (
              <button key={groupNum} className="btn" onClick={() => handleGroupSelect(groupNum)}>
                Group {groupNum}
              </button>
            ))}
          </div>
          <button className="btn btn-secondary" onClick={handleGoToHomepage}>
            Back to Homepage
          </button>
        </div>
      );
    }

    if (gameState === 'finished') {
      return (
        <div className="container">
            <h1>Quiz Complete!</h1>
            <p className="final-score">Your final score is: {score} / {PREDEFINED_QUESTIONS.length * 10}</p>
            <div className="button-group">
                <button className="btn" onClick={handlePlayAgain}>
                    Play Again
                </button>
                <button className="btn btn-secondary" onClick={handleGoToHomepage}>
                    Back to Homepage
                </button>
            </div>
        </div>
      );
    }

    return (
      <div className="container">
        <header className="quiz-header">
            <span className="group-name">{selectedGroup}</span>
            <span className="score" aria-live="polite">Score: {score}</span>
        </header>
        <div className="question-box" role="region" aria-live="polite">
          <p><strong>Q{currentQuestionIndex + 1}:</strong> {questionData.question}</p>
        </div>
        
        <div className="options-container">
          {questionData.options.map((option, index) => {
            const isAnswered = gameState === 'answered';
            const isCorrect = option === questionData.answer;
            const isSelected = option === selectedAnswer;
            let btnClass = 'option-btn';

            if (isAnswered) {
              if (isCorrect) {
                btnClass += ' correct';
              } else if (isSelected) {
                btnClass += ' incorrect';
              }
            } else if (isSelected) {
                btnClass += ' selected';
            }

            return (
              <button 
                key={index}
                className={btnClass}
                onClick={() => handleOptionClick(option)}
                disabled={isAnswered}
              >
                {option}
              </button>
            );
          })}
        </div>
        
        {gameState === 'playing' && selectedAnswer && (
            <button className="btn" onClick={handleSubmitAnswer}>
                Submit Answer
            </button>
        )}

        {gameState === 'answered' && (
          <>
            <div className={`feedback ${feedback.type}`} aria-live="polite">
              {feedback.message}
            </div>
            <button className="btn" onClick={handleNextQuestion}>
              Next Question
            </button>
          </>
        )}
      </div>
    );
  };

  return renderContent();
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);