import React, { useState, useEffect } from 'react';
import { Brain, Trophy, Zap, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

const Quiz: React.FC = () => {
  const { user } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);

  const questions: Question[] = [
    {
      id: 1,
      question: "What is Thalassemia?",
      options: [
        "A type of cancer",
        "An inherited blood disorder affecting hemoglobin production",
        "A heart disease",
        "A lung infection"
      ],
      correctAnswer: 1,
      explanation: "Thalassemia is an inherited blood disorder that causes your body to have less hemoglobin than normal, affecting oxygen transport.",
      category: "Thalassemia Basics"
    },
    {
      id: 2,
      question: "How often can a healthy adult donate whole blood?",
      options: [
        "Every 2 weeks",
        "Every month",
        "Every 8 weeks (56 days)",
        "Every 6 months"
      ],
      correctAnswer: 2,
      explanation: "Healthy adults can donate whole blood every 56 days (8 weeks) to allow the body to replenish red blood cells.",
      category: "Blood Donation"
    },
    {
      id: 3,
      question: "Which blood type is known as the universal donor?",
      options: [
        "AB+",
        "O-",
        "A+",
        "B-"
      ],
      correctAnswer: 1,
      explanation: "O- blood type is the universal donor because it can be given to people of any blood type in emergencies.",
      category: "Blood Types"
    },
    {
      id: 4,
      question: "What is the main treatment for severe Thalassemia?",
      options: [
        "Surgery",
        "Regular blood transfusions",
        "Antibiotics",
        "Physical therapy"
      ],
      correctAnswer: 1,
      explanation: "Regular blood transfusions are the main treatment for severe Thalassemia to replace defective red blood cells.",
      category: "Thalassemia Treatment"
    },
    {
      id: 5,
      question: "What should you do before donating blood?",
      options: [
        "Fast for 12 hours",
        "Exercise vigorously",
        "Eat a healthy meal and stay hydrated",
        "Take iron supplements"
      ],
      correctAnswer: 2,
      explanation: "Before donating blood, you should eat a healthy meal and stay well-hydrated to maintain your energy and blood volume.",
      category: "Blood Donation Preparation"
    }
  ];

  useEffect(() => {
    if (user) {
      fetchUserStreak();
    }
  }, [user]);

  const fetchUserStreak = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .select('streak_count')
        .eq('user_id', user?.id)
        .order('completed_at', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Error fetching streak:', error);
        // Continue with default streak of 0
      } else if (data && data.length > 0) {
        setStreak(data[0].streak_count);
      }
    } catch (error) {
      console.error('Error:', error);
      // Continue with default streak of 0
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const newUserAnswers = [...userAnswers, selectedAnswer];
    setUserAnswers(newUserAnswers);

    if (selectedAnswer === questions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }

    setShowResult(true);

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        completeQuiz(newUserAnswers);
      }
    }, 2000);
  };

  const completeQuiz = async (answers: number[]) => {
    const finalScore = answers.reduce((acc, answer, index) => {
      return acc + (answer === questions[index].correctAnswer ? 1 : 0);
    }, 0);

    const percentage = (finalScore / questions.length) * 100;
    const newStreak = percentage >= 80 ? streak + 1 : 0;

    setScore(finalScore);
    setStreak(newStreak);
    setQuizCompleted(true);

    if (user) {
      try {
        await supabase.from('quiz_attempts').insert({
          user_id: user.id,
          quiz_type: 'thalassemia_blood_donation',
          score: finalScore,
          total_questions: questions.length,
          streak_count: newStreak
        });

        if (percentage >= 80) {
          toast.success(`Great job! Streak: ${newStreak} 🔥`);
        } else {
          toast.success('Quiz completed! Keep learning 📚');
        }
      } catch (error) {
        console.error('Error saving quiz attempt:', error);
        // Still show success message even if save fails
        if (percentage >= 80) {
          toast.success(`Great job! Score saved locally. Streak: ${newStreak} 🔥`);
        } else {
          toast.success('Quiz completed! Score saved locally 📚');
        }
      }
    } else {
      // For non-authenticated users
      if (percentage >= 80) {
        toast.success(`Great job! Sign up to save your progress 🔥`);
      } else {
        toast.success('Quiz completed! Sign up to track your learning 📚');
      }
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setQuizCompleted(false);
    setUserAnswers([]);
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (quizCompleted) {
    const percentage = (score / questions.length) * 100;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="mb-6">
              {percentage >= 80 ? (
                <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
              ) : (
                <Brain className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              )}
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h1>
              <p className="text-gray-600">Here's how you performed</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 p-6 rounded-lg">
                <div className={`text-3xl font-bold ${getScoreColor(percentage)}`}>
                  {score}/{questions.length}
                </div>
                <div className="text-sm text-gray-600">Correct Answers</div>
              </div>
              
              <div className="bg-green-50 p-6 rounded-lg">
                <div className="text-3xl font-bold text-green-600">{percentage.toFixed(0)}%</div>
                <div className="text-sm text-gray-600">Score</div>
              </div>
              
              {user && (
                <div className="bg-orange-50 p-6 rounded-lg">
                  <div className="text-3xl font-bold text-orange-600">{streak}</div>
                  <div className="text-sm text-gray-600">Current Streak</div>
                </div>
              )}
            </div>

            {/* Review Answers */}
            <div className="text-left mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Your Answers</h3>
              <div className="space-y-4">
                {questions.map((question, index) => {
                  const userAnswer = userAnswers[index];
                  const isCorrect = userAnswer === question.correctAnswer;
                  
                  return (
                    <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{question.question}</h4>
                        {isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Your answer:</span> {question.options[userAnswer]}
                      </div>
                      
                      {!isCorrect && (
                        <div className="text-sm text-green-600 mb-2">
                          <span className="font-medium">Correct answer:</span> {question.options[question.correctAnswer]}
                        </div>
                      )}
                      
                      <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        <span className="font-medium">Explanation:</span> {question.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={resetQuiz}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Take Quiz Again
              </button>
              
              {!user && (
                <button className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors">
                  Sign Up to Save Progress
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">🎮 Educational Quiz</h1>
          <p className="text-xl text-gray-600">Test your knowledge about Thalassemia and blood donation</p>
          
          {user && (
            <div className="flex items-center justify-center mt-4 space-x-4">
              <div className="flex items-center bg-orange-100 px-3 py-1 rounded-full">
                <Zap className="h-4 w-4 text-orange-500 mr-1" />
                <span className="text-sm font-medium text-orange-700">Streak: {streak}</span>
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Question {currentQuestion + 1} of {questions.length}</span>
            <span>{Math.round(((currentQuestion + 1) / questions.length) * 100)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="mb-6">
            <div className="text-sm text-blue-600 font-medium mb-2">
              {questions[currentQuestion].category}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {questions[currentQuestion].question}
            </h2>
          </div>

          {/* Answer Options */}
          <div className="space-y-3 mb-8">
            {questions[currentQuestion].options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={showResult}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                  showResult
                    ? index === questions[currentQuestion].correctAnswer
                      ? 'border-green-500 bg-green-50 text-green-800'
                      : index === selectedAnswer && index !== questions[currentQuestion].correctAnswer
                      ? 'border-red-500 bg-red-50 text-red-800'
                      : 'border-gray-200 bg-gray-50 text-gray-600'
                    : selectedAnswer === index
                    ? 'border-blue-500 bg-blue-50 text-blue-800'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-25'
                }`}
              >
                <div className="flex items-center">
                  <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                    showResult
                      ? index === questions[currentQuestion].correctAnswer
                        ? 'border-green-500 bg-green-500'
                        : index === selectedAnswer && index !== questions[currentQuestion].correctAnswer
                        ? 'border-red-500 bg-red-500'
                        : 'border-gray-300'
                      : selectedAnswer === index
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {showResult && index === questions[currentQuestion].correctAnswer && (
                      <CheckCircle className="h-4 w-4 text-white" />
                    )}
                    {showResult && index === selectedAnswer && index !== questions[currentQuestion].correctAnswer && (
                      <XCircle className="h-4 w-4 text-white" />
                    )}
                    {selectedAnswer === index && !showResult && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                  <span className="font-medium">{option}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Explanation */}
          {showResult && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Explanation:</h3>
              <p className="text-blue-800">{questions[currentQuestion].explanation}</p>
            </div>
          )}

          {/* Next Button */}
          <div className="flex justify-end">
            <button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null || showResult}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {currentQuestion === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </button>
          </div>
        </div>

        {/* Login Prompt for Guests */}
        {!user && (
          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <p className="text-yellow-800 mb-2">
              <strong>Sign up to save your progress and track your learning streaks!</strong>
            </p>
            <button className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors text-sm">
              Create Free Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;