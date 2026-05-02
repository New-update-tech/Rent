import React, { useRef, useState } from "react";

export default function UploadFile({ onChange, id }) {
  const inputRef = useRef(null);

  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const MAX_SIZE_MB = 5;

  const processFile = (file) => {
    if (!file) return;

    setError("");

    // Max file size validation
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    onChange(file);
    setFileName(file.name);

    // Image preview
    if (file.type.startsWith("image/")) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    const file = e.dataTransfer.files[0];
    processFile(file);
  };

  const removeFile = () => {
    setFileName("");
    setPreview(null);
    setError("");
    onChange(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="w-full">
      {/* Upload Box */}
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-4 cursor-pointer transition
        ${
          dragging
            ? "border-blue-600 bg-blue-50"
            : "border-indigo-500/50 bg-white hover:border-indigo-500"
        }`}
      >
        <p className="text-gray-600 text-center">Drag & drop your file here</p>

        <p className="text-gray-400 text-center">
          Or <span className="text-indigo-500 underline">click</span> to upload
        </p>

        <p className="text-xs text-gray-400">JPG, PNG, PDF • Max 5MB</p>

        <input
          ref={inputRef}
          id={id}
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.pdf"
          capture="environment"
          onChange={handleFileChange}
        />
      </label>

      {/* Error */}
      {error && (
        <p className="mt-3 text-red-600 text-sm font-medium">❌ {error}</p>
      )}

      {/* Success Card */}
      {fileName && !error && (
        <div className="mt-4 border rounded-xl p-4 bg-green-50">
          <p className="text-green-700 font-medium">✅ {fileName}</p>

          {/* Image Preview */}
          {preview && (
            <img
              src={preview}
              alt="preview"
              className="w-28 h-28 object-cover rounded-lg mt-3"
            />
          )}

          {/* PDF Preview */}
          {!preview && fileName.toLowerCase().endsWith(".pdf") && (
            <p className="mt-3 text-sm text-gray-600">📄 PDF selected</p>
          )}

          <button
            type="button"
            onClick={removeFile}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
          >
            Remove File
          </button>
        </div>
      )}
    </div>
  );
}
