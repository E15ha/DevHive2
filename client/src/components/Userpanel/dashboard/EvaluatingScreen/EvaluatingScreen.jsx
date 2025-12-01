import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Lottie from "lottie-react";
import loadingAnim from "../../../../assets/Loading_Animation.json";
import "./EvaluatingScreen.css";

export default function EvaluatingScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const payload = location.state?.payload;

  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState("");
  const [startTime] = useState(Date.now()); // ⭐ Track start timestamp

  // TIMER UI
  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(t);
  }, []);

  // API CALL WITH MINIMUM 30 SEC WAIT
  useEffect(() => {
    if (!payload) return;

    axios
      .post("http://localhost:8080/api/evaluate-skills", payload)
      .then(async (res) => {
        const now = Date.now();
        const elapsed = (now - startTime) / 1000;

        const MIN_WAIT = 30; // seconds
        const waitMore = Math.max(0, MIN_WAIT - elapsed) * 1000;

        // ⭐ Guarantee minimum 30 sec delay
        setTimeout(() => {
          // ✅ PASS BOTH API DATA AND ORIGINAL LEVEL
          navigate("/skill-assessment/result", { 
            state: { 
              apiData: res.data, 
              level: payload.level 
            } 
          });
        }, waitMore);
      })
      .catch((err) => {
        console.error("Evaluation error:", err);
        setError("Network error or Server timeout. Redirecting...");

        // ⭐ Wait 5 seconds before redirecting to dashboard on error
        setTimeout(() => {
          navigate("/dashboard");
        }, 5000); 
      });

  }, [payload, navigate, startTime]);

  return (
    <div className="eval-container">

      {/* LEFT SIDE — TIMER */}
      <div className="timer-box">
        <h2>⏳ {timeLeft}s</h2>
        <p>Estimated time remaining</p>
      </div>

      {/* CENTER — LOTTIE ANIMATION */}
      <div className="center-box">
        <Lottie
          animationData={loadingAnim}
          loop={true}
          style={{ width: 390, height: 390 }}
        />
        <h3>Evaluating your skills using Model</h3>

        {error && <p className="error">{error}</p>}
      </div>

    </div>
  );
}