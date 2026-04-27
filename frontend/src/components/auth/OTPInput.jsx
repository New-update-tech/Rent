import { useRef } from "react";
const OTPInput = ({ length, onChange }) => {
  const inputsRef = useRef([]);
  const handleChange = (e, index) => {
    const value = e.target.value;
    if (value.length > 1) {
      return;
    }
    onChange(value, index);
    if (value && index < length - 1) {
      inputsRef.current[index + 1].focus();
    }
  };
  return (
    <div style={{ display: "flex", gap: "10px" }}>
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          type="text"
          maxLength="1"
          ref={(el) => (inputsRef.current[index] = el)}
          onChange={(e) => handleChange(e, index)}
          style={{
            width: "40px",
            height: "40px",
            textAlign: "center",
            fontSize: "18px",
            border: "1px solid #ccc",
            outline: "none",
          }}
        />
      ))}
    </div>
  );
};

export default OTPInput;
