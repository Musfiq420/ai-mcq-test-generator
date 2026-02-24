"use client";

import { useState } from "react";
import axios from "axios";

export default function Home() {
  // State for inputs
  const [file, setFile] = useState(null);
  const [numQuestions, setNumQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");
  const [language, setLanguage] = useState("Bengali");

  // State for UI feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mcqs, setMcqs] = useState(null);

  // New State for Test Mode
  const [userAnswers, setUserAnswers] = useState({}); // Stores { questionIndex: "selected option text" }
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Handle File Selection
  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
  };

  // Handle Option Click (Selecting an answer)
  const handleSelectOption = (questionIndex, optionText) => {
    // Don't allow changing answers after submission
    if (testSubmitted) return;

    setUserAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionText,
    }));
  };

  // Calculate Results
  const handleTestSubmit = () => {
    if (!mcqs || !mcqs.content.questions) return;

    let correctCount = 0;
    mcqs.content.questions.forEach((q, index) => {
      const userAnswer = userAnswers[index];
      
      // Find the correct option object in the question
      // Handling both object format { text: "...", isCorrect: true } and string format
      let correctText = "";
      if (q.options && Array.isArray(q.options)) {
        const correctOpt = q.options.find(opt => 
          typeof opt === 'object' ? opt.isCorrect : opt === q.answer
        );
        correctText = typeof correctOpt === 'object' ? correctOpt.text : correctOpt;
      }

      if (userAnswer === correctText) {
        correctCount++;
      }
    });

    setScore(correctCount);
    setTestSubmitted(true);
  };

  // Reset Test for new attempt
  const resetTest = () => {
    setUserAnswers({});
    setTestSubmitted(false);
    setScore(0);
  };

  // Handle Form Submission (Generate MCQs)
  const handleGenerateMCQs = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError("Please select a file.");
      return;
    }

    setLoading(true);
    setError("");
    setMcqs(null);
    resetTest(); // Reset test state for new generation

    const formData = new FormData();
    
    formData.append("file", file);

    formData.append("num_questions", numQuestions);
    formData.append("difficulty", difficulty);
    formData.append("language", language);

    try {
      const response = await axios.post("https://musfiq420-ai-mcq-generator-api.hf.space/api/generate-mcqs", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMcqs(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to generate MCQs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
          AI MCQ Test Platform
        </h1>

        {/* Form Section */}
        <form onSubmit={handleGenerateMCQs} className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-8">
          
          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
              Upload File (PDF, PNG, JPG)
            </label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
            {file && (
              <p className="mt-2 text-xs text-gray-500">
                Selected: {file.name}
              </p>
            )}
          </div>

          {/* Inputs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Number of Questions
              </label>
              <input
                type="number"
                value={numQuestions}
                onChange={(e) => setNumQuestions(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Language
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 rounded-md text-white font-semibold transition-colors ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Generating..." : "Generate Test"}
          </button>
        </form>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Test Section */}
        {mcqs && mcqs.content && (
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
            
            {/* Header with Score (shown only after submit) */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                {testSubmitted ? "Test Results" : "Answer the Questions"}
              </h2>
              {testSubmitted && (
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  Score: {score} / {mcqs.content.questions?.length || 0}
                </div>
              )}
            </div>

            <div className="space-y-8">
              {mcqs.content.questions?.map((q, index) => {
                // Determine data structure (object vs string)
                let correctText = "";
                const options = q.options?.map(opt => {
                  if (typeof opt === 'object' && opt !== null) {
                    if (opt.isCorrect) correctText = opt.text;
                    return opt.text;
                  } else {
                    if (opt === q.answer) correctText = opt;
                    return opt;
                  }
                });

                return (
                  <div key={index} className="border-b pb-4 dark:border-gray-700 last:border-b-0">
                    <p className="font-semibold text-gray-800 dark:text-white mb-3 text-lg">
                      {index + 1}. {q.question}
                    </p>
                    
                    <div className="grid grid-cols-1 gap-2 pl-2">
                      {options?.map((optText, i) => {
                        const isSelected = userAnswers[index] === optText;
                        const isCorrectAnswer = optText === correctText;
                        
                        // Dynamic Classes based on state
                        let btnClass = "bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200";
                        
                        if (testSubmitted) {
                          // After Submission Logic
                          if (isCorrectAnswer) {
                            btnClass = "bg-green-100 dark:bg-green-900 border-green-500 text-green-800 dark:text-green-100 font-semibold border-2";
                          } else if (isSelected && !isCorrectAnswer) {
                            btnClass = "bg-red-100 dark:bg-red-900 border-red-500 text-red-800 dark:text-red-100 border-2";
                          } else {
                            btnClass = "bg-gray-50 dark:bg-gray-800 opacity-50";
                          }
                        } else {
                          // Before Submission Logic
                          if (isSelected) {
                            btnClass = "bg-blue-600 text-white border-blue-600";
                          }
                        }

                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSelectOption(index, optText)}
                            disabled={testSubmitted}
                            className={`w-full text-left p-3 rounded-md transition-all border border-transparent ${btnClass}`}
                          >
                            <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span> {optText}
                          </button>
                        );
                      })}
                    </div>

                    {/* Show Explanation only after submission */}
                    {testSubmitted && q.explanation && (
                      <div className="mt-4 p-3 bg-blue-50 dark:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-300">
                        <span className="font-bold">Explanation:</span> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex gap-4">
              {!testSubmitted ? (
                <button
                  onClick={handleTestSubmit}
                  disabled={Object.keys(userAnswers).length !== mcqs.content.questions?.length}
                  className={`w-full py-3 px-4 rounded-md font-semibold transition-colors ${
                    Object.keys(userAnswers).length !== mcqs.content.questions?.length
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700 text-white"
                  }`}
                >
                  Submit Test
                </button>
              ) : (
                <button
                  onClick={resetTest}
                  className="w-full py-3 px-4 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
                >
                  Try Again
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}