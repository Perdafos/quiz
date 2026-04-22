import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import Dashboard from '../components/Dashboard/Dashboard';
import Login from '../components/Login/Login';
import Preferences from '../components/Preferences/Preferences';
import useToken from './useToken';
import axios from 'axios';
import { useState, useEffect } from 'react';

function App() {

  const { token, setToken } = useToken();

  const TOTAL_SOAL = 10;
  const [triviaQuestion, setTriviaQuestion] = useState([]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [Points, setPoints] = useState(0);
  const [allPossibleAnswers, setAllPossibleAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [resumeSeconds, setResumeSeconds] = useState(null);
  const Timer = ({ onTimeUp }) => {
    const [seconds, setSeconds] = useState(resumeSeconds !== null ? resumeSeconds : 15);
    useEffect(() => {
      localStorage.setItem("quiz_seconds", seconds);
      if (seconds <= 0) {
        onTimeUp();
        return;
      }
      const timerId = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timerId);
    }, [seconds, onTimeUp]);
    return <div>Time remaining: {seconds}s</div>;
  };

  async function combineAllAnswers(incorrectAnswers, correctAnswer) {
    let allAnswers = [];
    incorrectAnswers.map((item) => {
      item.incorrect_answers.map((incorrectAnswer) => {
        allAnswers.push(incorrectAnswer);
      });
    });
    allAnswers.push(correctAnswer);
    allAnswers.sort(() => Math.random() - 0.5);
    setAllPossibleAnswers(allAnswers);
  }

  async function getTriviaData() {
    setLoading(true);
    setErrorMsg("");
    try {
      const resp = await axios.get("https://opentdb.com/api.php?amount=1&category=17&difficulty=medium&type=multiple");
      setTriviaQuestion(resp.data.results);
      setCorrectAnswer(resp.data.results[0].correct_answer);
      await combineAllAnswers(resp.data.results, resp.data.results[0].correct_answer);
    } catch (err) {
      if (err.response && err.response.status === 429) {
        setErrorMsg("API limit reached (429). Silakan coba beberapa saat lagi.");
      } else {
        setErrorMsg("Gagal mengambil soal. Cek koneksi atau API.");
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    const saved = localStorage.getItem("quiz_state");
    const savedSeconds = localStorage.getItem("quiz_seconds");
    if (saved) {
      const data = JSON.parse(saved);
      setTriviaQuestion(data.triviaQuestion || []);
      setCorrectAnswer(data.correctAnswer || "");
      setPoints(data.Points || 0);
      setAllPossibleAnswers(data.allPossibleAnswers || []);
      setCorrectCount(data.correctCount || 0);
      setWrongCount(data.wrongCount || 0);
      setAnsweredCount(data.answeredCount || 0);
      setQuizFinished(data.quizFinished || false);
    } else {
      getTriviaData();
    }
    if (savedSeconds) {
      setResumeSeconds(Number(savedSeconds));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "quiz_state",
      JSON.stringify({
        triviaQuestion,
        correctAnswer,
        Points,
        allPossibleAnswers,
        correctCount,
        wrongCount,
        answeredCount,
        quizFinished,
      })
    );
  }, [triviaQuestion, correctAnswer, Points, allPossibleAnswers, correctCount, wrongCount, answeredCount, quizFinished]);

  function verifyAnswer(selectedAnswer) {
    setAnsweredCount((prev) => {
      const next = prev + 1;
      if (next >= TOTAL_SOAL) {
        setQuizFinished(true);
      } else {
        localStorage.removeItem("quiz_seconds");
        getTriviaData();
      }
      return next;
    });
    if (selectedAnswer === correctAnswer) {
      setCorrectCount((prev) => prev + 1);
      setPoints((prev) => prev + 1);
    } else {
      setWrongCount((prev) => prev + 1);
      setPoints((prev) => prev - 1);
    }
  }

  function removeCharacters(question) {
    return question
      .replace(/(&quot\;)/g, '"')
      .replace(/(&rsquo\;)/g, '"')
      .replace(/(&#039\;)/g, "\'")
      .replace(/(&amp\;)/g, '"');
  }

  if(!token) {
    return <Login setToken={setToken} />
  }

  if (quizFinished) {
    localStorage.removeItem("quiz_state");
    localStorage.removeItem("quiz_seconds");

    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-gray-200 shadow-lg rounded-xl p-8 flex flex-col items-center">
          <h1 className="text-3xl font-bold text-black mb-6 text-center tracking-tight">Kuis Selesai!</h1>
          
          <div className="w-full flex flex-col gap-4 text-lg">
            <div className="flex justify-between border-b pb-2">
              <span className="font-semibold text-gray-600">Total Soal:</span>
              <span className="font-bold text-black">{TOTAL_SOAL}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="font-semibold text-gray-600">Terjawab:</span>
              <span className="font-bold text-black">{answeredCount}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="font-semibold text-green-600">Benar:</span>
              <span className="font-bold text-green-600">{correctCount}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="font-semibold text-red-600">Salah:</span>
              <span className="font-bold text-red-600">{wrongCount}</span>
            </div>
            <div className="flex justify-between pt-2 mt-2">
              <span className="font-bold text-black text-xl">Total Points:</span>
              <span className="font-bold text-black text-2xl">{Points}</span>
            </div>
          </div>

          <button
            onClick={() => {
              setQuizFinished(false);
              setPoints(0);
              setCorrectCount(0);
              setWrongCount(0);
              setAnsweredCount(0);
              getTriviaData();
            }}
            className="mt-8 w-full py-3 px-4 bg-black hover:bg-gray-800 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
          >
            Mulai Ulang Kuis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-gray-200 shadow-lg p-8 flex flex-col items-center">
        <h1 className="text-3xl font-bold text-black mb-6 text-center tracking-tight">Quiz</h1>
        <div className="w-full flex justify-between items-center mb-2">
          <span className="text-md font-semibold text-gray-800">Total Soal: <span className="font-bold">{TOTAL_SOAL}</span></span>
          <span className="text-md font-semibold text-gray-800">Dikerjakan: <span className="font-bold">{answeredCount}</span></span>
        </div>
        <Timer onTimeUp={() => setQuizFinished(true)} />
        <div className="w-full flex justify-between items-center mb-6">
          <span className="text-lg font-semibold text-gray-800">Points:</span>
          <span className="text-2xl font-bold text-black">{Points}</span>
        </div>
        {errorMsg && (
          <div className="w-full mb-4 text-center text-red-600 font-semibold">{errorMsg}</div>
        )}
        {loading ? (
          <div className="w-full flex justify-center items-center h-32 animate-pulse text-lg text-gray-400">Trivia Question Loading...</div>
        ) : (
          triviaQuestion.length > 0 && (
            <div className="w-full">
              <div className="mb-6 text-center text-xl font-medium text-black">
                {removeCharacters(triviaQuestion[0].question)}
              </div>
              <div className="grid grid-cols-1 gap-4">
                {allPossibleAnswers.map((answer, idx) => (
                  <button
                    key={idx}
                    onClick={() => verifyAnswer(answer)}
                    className="w-full py-3 px-4 bg-gray-100 hover:bg-black hover:text-white text-black font-semibold rounded-lg border border-gray-300 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    {removeCharacters(answer)}
                  </button>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default App;