/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import "./output.css";

const Output = ({
  selectedItem,
  setResponseCompleted,
  setPreview,
  setPoints,
  setFile,
  apiResponse,
}: any) => {
  const [selectedViolationImage, setSelectedViolationImage] = useState<
    string | null
  >(null);
  const [analyzedImage, setAnalyzedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyzeNewFile = () => {
    setPoints([]);
    setResponseCompleted(false);
    setPreview(false);
    setFile(null);
  };

  const getHeadingText = (item: any): string => {
    if (!item?.name) return "Analysis Complete";
    switch (item.name) {
      case "Speed Detection":
        return "Speed Analysis Complete";
      case "In/Out Count":
        return "Count Analysis Complete";
      case "Number Plate":
        return "Plate Detection Complete";
      case "Wrong-Way":
        return "Wrong-Way Detection Complete";
      default:
        return "Analysis Complete";
    }
  };

  const handleAnalyzeImage = async () => {
    if (!selectedViolationImage) return;

    try {
      setLoading(true);

      // Extract clean /media/... path
      const imagePath = selectedViolationImage.replace(
        `${import.meta.env.VITE_BASE_URL}`,
        ""
      );

      // Build FormData
      const formData = new FormData();
      formData.append("image_path", imagePath); // key = image_path, value = /media/violations/...

      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/alpr_image`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (data?.analyzed_image) {
        setAnalyzedImage(
          `${import.meta.env.VITE_BASE_URL}${data.analyzed_image}`
        );
      }
    } catch (err) {
      console.error("Analyze image failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="output-container">
      {/* HEADER */}
      <div className="output-head">
        <div>
          <img
            src="./assets/home/output.png"
            alt=""
            style={{ height: "22px", width: "22px" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div className="inter-v1 output-head-heading-text">
            {getHeadingText(selectedItem)}
          </div>
          <div className="inter-v1 output-head-subheading-text">
            Inference completed successfully
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="output-content">
        {/* LEFT SIDE */}
        <div className="output-content-left-section">
          <div className="annotated-text inter-v1">Annotated Output</div>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "14px" }}
          >
            <div className="left-image">
              <video
                src={
                  apiResponse?.output_video
                    ? `${import.meta.env.VITE_BASE_URL}${
                        apiResponse.output_video
                      }`
                    : apiResponse?.output_path
                    ? `${import.meta.env.VITE_BASE_URL}${
                        apiResponse.output_path
                      }`
                    : ""
                }
                controls
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: "12px",
                }}
              />
            </div>

            {/* VIOLATION IMAGES LIST */}
            {selectedItem.name === "Speed Detection" &&
              apiResponse?.violation_images?.length > 0 && (
                <div className="violation-images-container">
                  <div className="violation-images-scroll">
                    {apiResponse.violation_images.map(
                      (img: string, index: number) => {
                        const fullUrl = `${
                          import.meta.env.VITE_BASE_URL
                        }${img}`;
                        return (
                          <div
                            key={index}
                            className={`violation-image-wrapper ${
                              selectedViolationImage === fullUrl
                                ? "selected"
                                : ""
                            }`}
                            onClick={() => {
                              setSelectedViolationImage(fullUrl);
                              setAnalyzedImage(null); // reset on new selection
                            }}
                            style={{ cursor: "pointer" }}
                          >
                            <img
                              src={fullUrl}
                              alt={`violation-${index}`}
                              className="violation-image"
                              style={{
                                border:
                                  selectedViolationImage === fullUrl
                                    ? "2px solid #007bff"
                                    : "1px solid transparent",
                                borderRadius: "8px",
                              }}
                            />
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* RIGHT SIDE */}
        {selectedItem.name === "Speed Detection" && (
          <div className="output--content-right-section">
            <div className="annotated-text inter-v1">Selected Image</div>
            {selectedViolationImage ? (
              <img
                src={selectedViolationImage}
                alt="selected"
                style={{
                  width: "100%",
                  borderRadius: "12px",
                  objectFit: "contain",
                  marginBottom: "12px",
                  height: "200px",
                }}
              />
            ) : (
              <div className="inter-v1" style={{ marginBottom: "12px" }}>
                Please select a violation image from the left.
              </div>
            )}

            <div className="annotated-text inter-v1">Analyzed Image</div>
            {loading ? (
              <div className="inter-v1" style={{ marginTop: "8px" }}>
                Analyzing image...
              </div>
            ) : analyzedImage ? (
              <img
                src={analyzedImage}
                alt="analyzed"
                style={{
                  width: "100%",
                  borderRadius: "12px",
                  objectFit: "contain",
                  marginBottom: "12px",
                  height: "200px",
                }}
              />
            ) : (
              <div className="inter-v1" style={{ marginBottom: "12px" }}>
                No analyzed image yet.
              </div>
            )}

            <button
              className="analyze-btn inter-v1"
              onClick={handleAnalyzeImage}
              disabled={!selectedViolationImage || loading}
              style={{
                backgroundColor: selectedViolationImage ? "#007bff" : "#cccccc",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "8px 16px",
                cursor: selectedViolationImage ? "pointer" : "not-allowed",
              }}
            >
              {loading ? "Analyzing..." : "Analyze Image"}
            </button>
          </div>
        )}
      </div>

      {/* BOTTOM BUTTONS */}
      <div
        style={{ height: "1px", backgroundColor: "#0000001A", width: "100%" }}
      ></div>
      <div className="output-btns-section">
        <div className="rerun-btn inter-v1">Re-run Analysis</div>
        <div className="analyze-btn inter-v1" onClick={handleAnalyzeNewFile}>
          Analyze New File
        </div>
      </div>
    </div>
  );
};

export default Output;
