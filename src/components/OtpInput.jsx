import { useRef, useEffect } from "react";

function OtpInput({ value, onChange, disabled, hasError }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  const handleChange = (e) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 6);
    onChange(raw);
  };

  return (
    <div className={`otp-input-wrap ${hasError ? "otp-shake" : ""}`}>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className="otp-real-input"
        aria-label="6-digit verification code"
        placeholder="------"
      />
      
    
      <div className="otp-visual-boxes" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const char = value[i] || "";
          const isActive = i === value.length && !disabled;
          return (
            <div
              key={i}
              className={`otp-segment ${char ? "otp-segment-filled" : ""} ${
                isActive ? "otp-segment-active" : ""
              }`}
            >
              {char}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OtpInput;