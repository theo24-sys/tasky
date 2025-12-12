"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import {
  Clock,
  TrendingUp,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

export default function TaskSubmitPage({ params }) {
  const [task, setTask] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTaskAndUser();
  }, []);

  async function loadTaskAndUser() {
    try {
      setLoading(true);
      setError("");

      // SSR safety check
      if (typeof window === "undefined") return;

      const userPhone = localStorage.getItem("userPhone");
      if (!userPhone) {
        window.location.href = "/auth/signin";
        return;
      }

      // Fetch user profile
      const userRes = await fetch(`/api/users/profile?phone=${userPhone}`);
      if (!userRes.ok) {
        window.location.href = "/auth/signin";
        return;
      }

      const userData = await userRes.json();
      setUser(userData.user);

      // Fetch specific task
      const tasksRes = await fetch(
        `/api/tasks?userId=${userData.user.id}&taskId=${params.taskId}`,
      );
      if (!tasksRes.ok) {
        throw new Error("Failed to load task");
      }

      const tasksData = await tasksRes.json();
      if (!tasksData.tasks || tasksData.tasks.length === 0) {
        throw new Error("Task not found or no longer available");
      }

      setTask(tasksData.tasks[0]);
    } catch (err) {
      console.error("Error loading task:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!selectedAnswer) {
      setError("Please select an answer");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await fetch("/api/tasks/submit-gk-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          taskId: task.id,
          submissionData: selectedAnswer,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setResult(data);

      // Redirect after 3 seconds
      setTimeout(() => {
        if (typeof window !== "undefined") {
          window.location.href = "/available-tasks";
        }
      }, 3000);
    } catch (err) {
      console.error("Submission error:", err);
      setError(err.message);
      setSubmitting(false);
    }
  }

  function handleLogout() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("userPhone");
    window.location.href = "/auth/signin";
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading task...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !task) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation user={user} isLoggedIn={!!user} onLogout={handleLogout} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Task Not Available
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => (window.location.href = "/available-tasks")}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all"
            >
              Back to Tasks
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Success Result Screen
  if (result) {
    const isCorrect = result.status === "approved";

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div
            className={`rounded-2xl shadow-xl p-8 text-center ${
              isCorrect
                ? "bg-gradient-to-br from-green-400 to-emerald-600 text-white"
                : "bg-gradient-to-br from-red-400 to-rose-600 text-white"
            }`}
          >
            {isCorrect ? (
              <CheckCircle className="w-24 h-24 mx-auto mb-4" />
            ) : (
              <XCircle className="w-24 h-24 mx-auto mb-4" />
            )}

            <h2 className="text-3xl font-bold mb-2">
              {isCorrect ? "Correct!" : "Incorrect"}
            </h2>
            <p className="text-lg opacity-90 mb-6">{result.message}</p>

            {isCorrect && (
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 mb-6 inline-block">
                <p className="text-sm opacity-90 mb-1">Reward Credited</p>
                <p className="text-4xl font-bold">KES {result.reward}</p>
              </div>
            )}

            {!isCorrect && result.correctAnswer && (
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-6">
                <p className="text-sm opacity-90 mb-1">Correct Answer:</p>
                <p className="text-xl font-bold">{result.correctAnswer}</p>
              </div>
            )}

            <p className="text-sm opacity-75">
              Redirecting to available tasks in 3 seconds...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Task Submission Form
  const isAdminBroadcast = task.isBroadcast;
  const epr =
    task.effectivePayoutRate || task.reward / task.estimatedMinutes || 0;
  const options = task.submissionOptions || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => (window.location.href = "/available-tasks")}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Tasks</span>
        </button>

        {/* Task Card */}
        <div
          className={`rounded-2xl shadow-xl p-8 ${
            isAdminBroadcast
              ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-white"
              : "bg-white"
          }`}
        >
          {/* Admin Broadcast Badge */}
          {isAdminBroadcast && (
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4 w-fit">
              <Star className="w-5 h-5" />
              <span className="text-sm font-bold">SPONSORED TASK</span>
            </div>
          )}

          {/* Task Header */}
          <h1
            className={`text-3xl font-bold mb-2 ${isAdminBroadcast ? "text-white" : "text-gray-900"}`}
          >
            {task.title}
          </h1>
          <p
            className={`text-lg mb-6 ${isAdminBroadcast ? "text-white/90" : "text-gray-600"}`}
          >
            {task.description}
          </p>

          {/* Task Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div
              className={`${isAdminBroadcast ? "bg-white/20 backdrop-blur-sm" : "bg-indigo-50"} rounded-xl p-4 text-center`}
            >
              <p
                className={`text-sm mb-1 ${isAdminBroadcast ? "text-white/80" : "text-gray-600"}`}
              >
                Brand
              </p>
              <p
                className={`font-bold ${isAdminBroadcast ? "text-white" : "text-gray-900"}`}
              >
                {task.brandName || "TaskPesa"}
              </p>
            </div>
            <div
              className={`${isAdminBroadcast ? "bg-white/20 backdrop-blur-sm" : "bg-indigo-50"} rounded-xl p-4 text-center`}
            >
              <Clock
                className={`w-5 h-5 mx-auto mb-1 ${isAdminBroadcast ? "text-white" : "text-indigo-600"}`}
              />
              <p
                className={`text-sm ${isAdminBroadcast ? "text-white/80" : "text-gray-600"}`}
              >
                {task.estimatedMinutes || 5} min
              </p>
            </div>
            <div
              className={`${isAdminBroadcast ? "bg-white/20 backdrop-blur-sm" : "bg-indigo-50"} rounded-xl p-4 text-center`}
            >
              <TrendingUp
                className={`w-5 h-5 mx-auto mb-1 ${isAdminBroadcast ? "text-white" : "text-indigo-600"}`}
              />
              <p
                className={`text-sm ${isAdminBroadcast ? "text-white/80" : "text-gray-600"}`}
              >
                KES {epr.toFixed(2)}/min
              </p>
            </div>
            <div
              className={`${isAdminBroadcast ? "bg-white/20 backdrop-blur-sm" : "bg-green-100"} rounded-xl p-4 text-center`}
            >
              <p
                className={`text-sm mb-1 ${isAdminBroadcast ? "text-white/80" : "text-green-700"}`}
              >
                Reward
              </p>
              <p
                className={`text-xl font-bold ${isAdminBroadcast ? "text-white" : "text-green-700"}`}
              >
                KES {task.reward}
              </p>
            </div>
          </div>

          {/* Instructions */}
          {task.instructions && (
            <div
              className={`${isAdminBroadcast ? "bg-white/20 backdrop-blur-sm" : "bg-gray-50"} rounded-xl p-6 mb-6`}
            >
              <h3
                className={`font-bold mb-3 ${isAdminBroadcast ? "text-white" : "text-gray-900"}`}
              >
                Instructions:
              </h3>
              <p
                className={`whitespace-pre-line ${isAdminBroadcast ? "text-white/90" : "text-gray-700"}`}
              >
                {task.instructions}
              </p>
            </div>
          )}

          {/* Submission Form */}
          <form onSubmit={handleSubmit}>
            <div
              className={`${isAdminBroadcast ? "bg-white/20 backdrop-blur-sm" : "bg-indigo-50"} rounded-xl p-6`}
            >
              <h3
                className={`font-bold mb-4 ${isAdminBroadcast ? "text-white" : "text-gray-900"}`}
              >
                Select Your Answer:
              </h3>

              <div className="space-y-3">
                {options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${
                      selectedAnswer === option
                        ? isAdminBroadcast
                          ? "bg-white/40 backdrop-blur-sm border-2 border-white"
                          : "bg-indigo-600 text-white border-2 border-indigo-600"
                        : isAdminBroadcast
                          ? "bg-white/10 backdrop-blur-sm border-2 border-white/30 hover:bg-white/20"
                          : "bg-white border-2 border-gray-200 hover:border-indigo-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="answer"
                      value={option}
                      checked={selectedAnswer === option}
                      onChange={(e) => setSelectedAnswer(e.target.value)}
                      className="w-5 h-5"
                    />
                    <span className="font-semibold text-lg">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mt-4">
                <p className="text-red-800 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !selectedAnswer}
              className={`w-full mt-6 py-4 rounded-xl font-bold text-lg transition-all ${
                submitting || !selectedAnswer
                  ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                  : isAdminBroadcast
                    ? "bg-white text-orange-600 hover:bg-gray-100"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Submitting...
                </span>
              ) : (
                "Submit Answer"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
