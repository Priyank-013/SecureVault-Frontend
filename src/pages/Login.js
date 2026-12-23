import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api";
import OtpInput from "../components/OtpInput";

const OTP_TTL_SECONDS = 300;

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const [otpStep, setOtpStep] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpSuccess, setOtpSuccess] = useState(false);
  const [otpShake, setOtpShake] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(OTP_TTL_SECONDS);
  const [resending, setResending] = useState(false);

  const emailRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!otpStep) emailRef.current?.focus();
  }, [otpStep]);

  useEffect(() => {
    if (!otpStep || otpSuccess) return;
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [otpStep, secondsLeft, otpSuccess]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.login(email, password);
      const data = await response.json();

      setSentEmail(data.email || email);
      setSecondsLeft(OTP_TTL_SECONDS);
      setOtp("");
      setOtpError("");
      setOtpSuccess(false);
      setOtpStep(true);
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (code) => {
    const finalCode = code ?? otp;
    if (finalCode.length !== 6) return;

    setOtpError("");
    setOtpLoading(true);

    try {
      const response = await api.verifyOtp(sentEmail, finalCode);
      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("userEmail", data.email);
      sessionStorage.removeItem("guestMode");

      setOtpSuccess(true);
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      setOtpError(err.message || "Invalid OTP. Please try again.");
      setOtpShake(true);
      setTimeout(() => setOtpShake(false), 500);
      setOtp("");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpChange = (val) => {
    setOtp(val);
    if (val.length === 6) handleVerify(val);
  };

  const handleResend = async () => {
    setResending(true);
    setOtpError("");
    try {
      const res = await api.resendOtp(sentEmail);
      if (!res.ok) throw new Error(await api.parseError(res));
      setSecondsLeft(OTP_TTL_SECONDS);
      setOtp("");
    } catch (err) {
      setOtpError(err.message || "Could not resend. Try again.");
    } finally {
      setResending(false);
    }
  };

  const handleBackToLogin = () => {
    setOtpStep(false);
    setOtp("");
    setOtpError("");
    setOtpSuccess(false);
    setPassword("");
  };

  const handleGuestMode = () => {
    sessionStorage.setItem("guestMode", "true");
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    navigate("/dashboard");
  };

  const expired = secondsLeft <= 0;

  return (
    <div className="login-page">
      {!otpStep ? (
        <div className="login-shell fade-in" key="login-step">
          <div className="login-wordmark" onClick={() => navigate("/")}>
            Secure<span>Vault</span>
          </div>
          <p className="login-tagline">Log in to your vault</p>

          {error && <div className="login-error">{error}</div>}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className={`login-field ${focusedField === "email" ? "is-focused" : ""}`}>
              <label className="login-label" htmlFor="email">Email</label>
              <input
                ref={emailRef}
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                className="login-input"
                required
                disabled={loading}
                spellCheck={false}
              />
              <span className="login-underline" />
            </div>

            <div className={`login-field ${focusedField === "password" ? "is-focused" : ""}`}>
              <label className="login-label" htmlFor="password">Password</label>
              <div className="login-password-row">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  className="login-input"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              <span className="login-underline" />
            </div>

            <button type="submit" className="btn-primary login-submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Log in with OTP"}
            </button>
          </form>

          <div className="login-footer">
            <div className="login-footer-row">
              <span className="login-footer-text">Don't have a vault?</span>
              <button className="login-link-accent" onClick={() => navigate("/signup")}>
                Sign up →
              </button>
            </div>
            <div className="login-footer-divider" />
            <div className="login-footer-row login-footer-row-dim">
              <button className="login-link-dim" onClick={handleGuestMode}>
                or explore as guest →
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="login-shell fade-in" key="otp-step">
          <div className="login-wordmark" onClick={() => navigate("/")}>
            Secure<span>Vault</span>
          </div>
          <p className="login-tagline">Check your email</p>

          <p className="otp-subtext">
            We sent a 6-digit code to<br />
            <span className="otp-email mono">{sentEmail}</span>
          </p>

          {otpError && <div className="login-error">{otpError}</div>}
          {otpSuccess && (
            <div className="login-error login-error-success">✓ Verified</div>
          )}

          <OtpInput
            value={otp}
            onChange={handleOtpChange}
            disabled={otpLoading || otpSuccess || expired}
            hasError={otpShake}
          />

          <p className={`otp-timer ${expired ? "otp-timer-expired" : ""}`}>
            {expired
              ? "Code expired. Request a new one."
              : `Code expires in ${formatTime(secondsLeft)}`}
          </p>

          <button
            type="button"
            className="btn-primary login-submit"
            onClick={() => handleVerify()}
            disabled={otp.length !== 6 || otpLoading || otpSuccess || expired}
          >
            {otpLoading ? "Verifying..." : "Verify"}
          </button>

          <div className="login-footer">
            <div className="login-footer-row">
              <button
                className="login-link-accent"
                onClick={handleResend}
                disabled={resending || secondsLeft > 240}
              >
                {resending ? "Sending..." : "Resend code"}
              </button>
            </div>
            <div className="login-footer-divider" />
            <div className="login-footer-row login-footer-row-dim">
              <button className="login-link-dim" onClick={handleBackToLogin}>
                ← Back to login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;