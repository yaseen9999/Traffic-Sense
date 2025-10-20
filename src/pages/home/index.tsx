/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  useState,
  useCallback,
  useEffect,
  useRef,
  useLayoutEffect,
} from "react";
import { useDropzone } from "react-dropzone";
import Sidebar from "../../components/sidebar";
import "./home.css";
import Header from "../../components/header";
import Lottie from "lottie-react";
import aiAnimation from "../../robot.json";
import carAnimation from "../../cars animation.json"; // adjust path if needed
import Output from "../../components/output";
import { InOutCount } from "../../api/in cout";
import { NumberPlate } from "../../api/numberplatevideo";
import { NumberPlateImage } from "../../api/numberplateimage";
import { Wrongway } from "../../api/wrongway";
import { SpeedDetection } from "../../api/speedDetection";
import toast, { Toaster } from "react-hot-toast";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { BsInfoCircle } from "react-icons/bs";

const Home = () => {
  const [selectedItem, setSelectedItem] = useState({
    name: "Speed Detection",
    description:
      "Detect and measure vehicle speeds in real-time using advanced traffic sense algorithms. Upload a video or image to analyze traffic patterns and identify speed violations.",
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fileType, setFileType] = useState<"image" | "video" | null>(null);
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [showLottie, setShowLottie] = useState(false);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  const [responseCompleted, setResponseCompleted] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [file, setFile] = useState<any>(null);
  const [wrongWayType, setWrongWayType] = useState("single");
  const [apiResponse, setApiResponse] = useState();
  const [selectedDirection, setSelectedDirection] = useState("");
  const [inputs, setInputs] = useState({
    width: "",
    height: "",
    max_speed: "",
    conf: "",
  });

  const canvasRef = useRef(null);
  // const imgRef = useRef(null);
  const [imageSize, setImageSize] = useState({
    width: 0,
    height: 0,
    naturalWidth: 0,
    naturalHeight: 0,
  });
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const onMenuItemClick = ({
    name,
    description,
  }: {
    name: string;
    description: string;
  }) => {
    setSelectedItem({ name, description });
    setPreview(null);
    setResponseCompleted(false);
    setShowLottie(false);
    setPoints([]);
    setError("");
    setFileInfo(null);
    setFileType(null);
    setFile("");
    setInputs({ width: "", height: "", max_speed: "", conf: "" });
  };
  useLayoutEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current as HTMLCanvasElement | null;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const parent = canvas.parentElement;
      if (!parent) return;

      const newWidth = parent.clientWidth;
      const newHeight = parent.clientHeight;

      // preserve scale
      const scaleX = newWidth / imageSize.width;
      const scaleY = newHeight / imageSize.height;

      setImageSize((prev) => ({
        ...prev,
        width: newWidth,
        height: newHeight,
      }));

      // scale points responsively
      setPoints((prev) =>
        prev.map((p) => ({
          x: p.x * scaleX,
          y: p.y * scaleY,
        }))
      );
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [imageSize.width, imageSize.height]);
  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement | null;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!imageSize.width || !imageSize.height) return;

    const limit =
      selectedItem.name === "Speed Detection"
        ? 4
        : selectedItem.name === "In/Out Count"
        ? 2
        : selectedItem.name === "Number Plate"
        ? 0
        : selectedItem.name === "Wrong-Way"
        ? wrongWayType === "single"
          ? 4
          : 8 // Double road requires 8 points
        : Infinity;
    const validPoints = points.slice(0, limit);

    // Draw lines for points
    if (validPoints.length > 1) {
      ctx.strokeStyle = "lime";
      ctx.lineWidth = 2;

      // Handle Wrong-Way double road (up to 8 points)
      if (selectedItem.name === "Wrong-Way" && wrongWayType === "double") {
        // First quadrilateral (points 1-4)
        const startPoints = validPoints.slice(
          0,
          Math.min(4, validPoints.length)
        );
        if (startPoints.length > 1) {
          ctx.beginPath();
          startPoints.forEach((p, i) => {
            const x = (p.x / imageSize.naturalWidth) * imageSize.width;
            const y = (p.y / imageSize.naturalHeight) * imageSize.height;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          // Close the shape only if exactly 4 points
          if (startPoints.length === 4) {
            const firstStart = startPoints[0];
            ctx.lineTo(
              (firstStart.x / imageSize.naturalWidth) * imageSize.width,
              (firstStart.y / imageSize.naturalHeight) * imageSize.height
            );
          }
          ctx.stroke();
        }

        // Second quadrilateral (points 5-8)
        const endPoints = validPoints.slice(4, validPoints.length);
        if (endPoints.length > 1) {
          ctx.beginPath();
          endPoints.forEach((p, i) => {
            const x = (p.x / imageSize.naturalWidth) * imageSize.width;
            const y = (p.y / imageSize.naturalHeight) * imageSize.height;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          // Close the shape only if exactly 4 points
          if (endPoints.length === 4) {
            const firstEnd = endPoints[0];
            ctx.lineTo(
              (firstEnd.x / imageSize.naturalWidth) * imageSize.width,
              (firstEnd.y / imageSize.naturalHeight) * imageSize.height
            );
          }
          ctx.stroke();
        }
      } else {
        // Handle other cases (single road or other types)
        ctx.beginPath();
        validPoints.forEach((p, i) => {
          const x = (p.x / imageSize.naturalWidth) * imageSize.width;
          const y = (p.y / imageSize.naturalHeight) * imageSize.height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });

        // Close shape for other types
        if (
          (selectedItem.name === "Speed Detection" &&
            validPoints.length === 4) ||
          (selectedItem.name === "In/Out Count" && validPoints.length === 2) ||
          (selectedItem.name === "Wrong-Way" &&
            wrongWayType === "single" &&
            validPoints.length === 4)
        ) {
          const first = validPoints[0];
          ctx.lineTo(
            (first.x / imageSize.naturalWidth) * imageSize.width,
            (first.y / imageSize.naturalHeight) * imageSize.height
          );
        }
        ctx.stroke();
      }
    }

    // Draw point markers with color coding
    validPoints.forEach((p, i) => {
      const x = (p.x / imageSize.naturalWidth) * imageSize.width;
      const y = (p.y / imageSize.naturalHeight) * imageSize.height;

      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      // Color points: blue for start (1-4), yellow for end (5-8)
      ctx.fillStyle =
        selectedItem.name === "Wrong-Way" && wrongWayType === "double"
          ? i < 4
            ? "blue" // Start points
            : "yellow" // End points
          : "red"; // Default for other cases
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = "12px Arial";
      ctx.fillStyle = "white";
      ctx.fillText(String(i + 1), x - 3, y - 10);
    });

    // Validate point order for Wrong-Way double
    if (
      selectedItem.name === "Wrong-Way" &&
      wrongWayType === "double" &&
      validPoints.length === 8
    ) {
      const startPoints = validPoints.slice(0, 4);
      const endPoints = validPoints.slice(4, 8);

      // Check for valid quadrilateral (simplified: ensure 4 points)
      const isValidQuad = (points: { x: number; y: number }[]) => {
        if (points.length !== 4) return false;
        // Optional: Add convex quadrilateral check using cross-product
        return true;
      };

      if (!isValidQuad(startPoints) || !isValidQuad(endPoints)) {
        console.warn("Invalid quadrilateral detected in start or end points.");
      }
    }
  }, [points, imageSize, selectedItem, wrongWayType]);
  useEffect(() => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    // decide how many points needed based on selectedItem
    const limit =
      selectedItem.name === "Speed Detection"
        ? 4
        : selectedItem.name === "In/Out Count"
        ? 2
        : selectedItem.name === "Wrong-Way"
        ? wrongWayType === "single"
          ? 4
          : 8
        : Infinity;

    // hide controls until points complete
    if (points.length < limit) {
      video.controls = false;
    } else if (points.length === limit) {
      video.controls = true; // show controls when all points drawn
    }
  }, [points, selectedItem.name, wrongWayType]);
  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement | null;
    if (!canvas) return;

    const limit =
      selectedItem.name === "Speed Detection"
        ? 4
        : selectedItem.name === "In/Out Count"
        ? 2
        : selectedItem.name === "Wrong-Way"
        ? wrongWayType === "single"
          ? 4
          : 8
        : Infinity;

    if (points.length < limit) {
      // Allow clicking canvas to add points
      canvas.style.pointerEvents = "auto";
    } else {
      // Disable canvas clicks, so video is clickable
      canvas.style.pointerEvents = "none";
    }
  }, [points, selectedItem.name, wrongWayType]);

  const handleFileInput = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const validImageTypes = ["image/jpeg"];
    const validVideoTypes = ["video/mp4"];
    // const maxSize = 20 * 1024 * 1024; // 20MB

    setError("");
    setPreview(null);
    setFileType(null);

    const isNumberPlate = selectedItem.name
      .toLowerCase()
      .includes("number plate");

    // 🧠 Allow both image & video if Number Plate, else only video
    if (!isNumberPlate && !validVideoTypes.includes(file.type)) {
      setError("Please upload a video (MP4) for this mode.");
      return;
    }

    if (
      isNumberPlate &&
      ![...validImageTypes, ...validVideoTypes].includes(file.type)
    ) {
      setError("Invalid file type. Only JPG MP4 are supported.");
      return;
    }

    // if (file.size > maxSize) {
    //   setError("File size exceeds 20MB limit");
    //   return;
    // }

    const fileUrl = URL.createObjectURL(file);
    setPreview(fileUrl);
    setFileType(file.type.startsWith("image") ? "image" : "video");
    setFileInfo({ name: file.name, size: formatFileSize(file.size) });
    setFile(file);
  };

  const notifyError = (msg: string) => {
    // console.log(msg);
    setError(msg);
    toast.error(msg, { duration: 2500 });
    setTimeout(() => {
      setError("");
    }, 3000);
  };
  const onDrop = useCallback((acceptedFiles: any, fileRejections: any) => {
    setError("");
    setPreview(null);
    setFileType(null);

    if (fileRejections.length > 0) {
      const errorCode = fileRejections[0].errors[0].code;
      if (errorCode === "file-too-large")
        notifyError("File size exceeds 20MB limit");
      else if (errorCode === "file-invalid-type")
        notifyError("Invalid file type. Only JPG MP4are supported");
      else if (errorCode === "too-many-files")
        notifyError("Please upload only one file at a time");
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const fileUrl = URL.createObjectURL(file);
      setPreview(fileUrl);
      setFileType(file.type.startsWith("image") ? "image" : "video");
      setFile(file);
      setFileInfo({ name: file.name, size: formatFileSize(file.size) });
      toast.success("File uploaded successfully!");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: selectedItem.name.toLowerCase().includes("number plate")
      ? {
          "image/jpeg": [".jpg", ".jpeg"],
          "image/png": [".png"],
          "video/mp4": [".mp4"],
        }
      : {
          "video/mp4": [".mp4"],
        },
    // ✅ Removed maxSize & maxFiles restrictions
  });

  const formatFileSize = (size: number) => {
    if (size < 1024) return `${size} bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleRunAiClick = async () => {
    if (!file) {
      if (!file)
        return notifyError("Please upload a file before running AI model.");
      return;
    }

    if (selectedItem.name === "In/Out Count") {
      if (!preview || points.length === 0 || points.length <= 1) {
        return notifyError("Please Select the two points to draw a line ");
      }
    }
    if (selectedItem.name === "Wrong-Way") {
      // no file or preview
      if (!preview) {
        return notifyError("Please upload a valid image or video file.");
      }

      // check point counts based on road type
      if (wrongWayType === "single" && points.length < 4) {
        return notifyError(
          "For single road, please mark 4 area points (top-left, top-right, bottom-right, bottom-left)."
        );
      }

      if (wrongWayType === "double" && points.length < 8) {
        return notifyError(
          "For double road, please mark 8 area points — 4 for each road section each in order  (top-left, top-right, bottom-right, bottom-left)."
        );
      }

      // direction required
      if (!selectedDirection) {
        return notifyError(
          "Please select the road direction before running AI."
        );
      }
    }
    if (selectedItem.name === "Speed Detection") {
      if (!preview || points.length === 0 || points.length <= 3) {
        return notifyError(
          "Please Select the four area points in order top left, top right, bottom right, bottom left"
        );
      }
      if (!inputs.width || !inputs.height || !inputs.max_speed || !inputs.conf)
        return notifyError("Please fill all fields for Speed Detection.");
      if (Number(inputs.conf) < 0 || Number(inputs.conf) > 1)
        return notifyError("Confidence value must be between 0.0 and 1.0.");
      if (Number(inputs.max_speed) < 0 || Number(inputs.max_speed) > 300)
        return notifyError("Max Speed must be between 0 and 300");
    }

    try {
      setShowLottie(true);
      setLoadingAI(true);
      const flattenedPoints = points.flatMap((p) => [p.x, p.y]);

      let result;
      // console.log("AI Response:", result);
      if (selectedItem.name.toLowerCase().includes("in/out count")) {
        result = await InOutCount(file, flattenedPoints);
      } else if (selectedItem.name.toLowerCase().includes("number plate")) {
        if (file.type.startsWith("image")) {
          // ✅ If image → use NumberPlateImage
          result = await NumberPlateImage(file);
        } else {
          // ✅ If video → use NumberPlate
          result = await NumberPlate(file);
        }
      } else if (selectedItem.name.toLowerCase().includes("wrong-way")) {
        result = await Wrongway(file, flattenedPoints, selectedDirection);
      } else if (selectedItem.name.toLowerCase().includes("speed detection")) {
        const { width, height, max_speed, conf } = inputs;

        result = await SpeedDetection(
          file,
          flattenedPoints,
          width,
          height,
          max_speed,
          conf
        );
      } else {
        setShowLottie(false);
        setLoadingAI(false);
        return;
      }

      // console.log("AI Response:", result);
      setApiResponse(result);
      if (result) {
        setPoints([]);
        setResponseCompleted(true);
        setShowLottie(false);
        setLoadingAI(false);
        setFile("");
        setInputs({ width: "", height: "", max_speed: "", conf: "" });
        toast.success("AI processing completed successfully!");
      }
    } catch {
      toast.error("AI processing Failed!");
      setShowLottie(false);
      setLoadingAI(false);
      // setFile(null);
    }
  };
  // useEffect(() => {
  //   console.log("------", apiResponse);
  // }, [apiResponse]);
  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const img = e.target as HTMLImageElement;
    const rect = img.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;

    const trueX = Math.round(x * scaleX);
    const trueY = Math.round(y * scaleY);

    const limit =
      selectedItem.name === "Speed Detection"
        ? 4
        : selectedItem.name === "In/Out Count"
        ? 2
        : selectedItem.name === "Number Plate"
        ? 0
        : selectedItem.name === "Wrong-Way"
        ? wrongWayType === "single"
          ? 4
          : 8
        : Infinity;

    // ✅ Block adding points beyond the limit
    if (points.length < limit) {
      setPoints([...points, { x: trueX, y: trueY }]);
    }
  };

  const handleVideoCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const video = videoRef.current;
    const canvas = canvasRef.current as HTMLCanvasElement | null;
    if (!video || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const scaleX = video.videoWidth / rect.width;
    const scaleY = video.videoHeight / rect.height;

    const trueX = Math.round(x * scaleX);
    const trueY = Math.round(y * scaleY);

    const limit =
      selectedItem.name === "Speed Detection"
        ? 4
        : selectedItem.name === "In/Out Count"
        ? 2
        : selectedItem.name === "Number Plate"
        ? 0
        : selectedItem.name === "Wrong-Way"
        ? wrongWayType === "single"
          ? 4
          : 8
        : Infinity;

    // ✅ Block adding points beyond the limit
    if (points.length < limit) {
      setPoints([...points, { x: trueX, y: trueY }]);
    }
  };

  const handleVideoLoad = () => {
    if (!videoRef.current) {
      return;
    }
    setImageSize({
      width: videoRef.current.clientWidth,
      height: videoRef.current.clientHeight,
      naturalWidth: videoRef.current.videoWidth,
      naturalHeight: videoRef.current.videoHeight,
    });
  };

  return (
    <div className="home-container">
      <Toaster
        position="top-right"
        toastOptions={{
          success: {
            style: {
              background: "#16a34a",
              color: "#fff",
              borderRadius: "12px",
            },
          },
          error: {
            style: {
              background: "white",
              color: "red",
              borderRadius: "12px",
            },
          },
        }}
      />
      <div className="home-content-sidebar ">
        <Sidebar
          onMenuItemClick={onMenuItemClick}
          // onToggle={handleSidebarToggle}
          disabled={loadingAI}
          setPoints={setPoints}
        />
      </div>

      <div className="home-content-main">
        <div className="header-section">
          <Header title={selectedItem.name} />
        </div>

        <div className="home-content">
          <div className="home-content-header">
            <div className="inter-v1 home-content-title">
              {selectedItem.name}
            </div>
            <div className="inter-v1 home-content-description">
              {selectedItem.description}
            </div>
            {selectedItem.name !== "In/Out Count" &&
              selectedItem.name !== "Number Plate" &&
              file &&
              !showLottie && (
                <div
                  style={{
                    color: "green",
                    fontFamily: "Inter",
                    fontSize: "14px",
                  }}
                >
                  Note : Please select the area in order like (top left ,top
                  right ,bottom right ,bottom left )
                </div>
              )}

            {selectedItem.name == "In/Out Count" && file && !showLottie && (
              <div
                style={{
                  color: "green",
                  fontFamily: "Inter",
                  fontSize: "14px",
                }}
              >
                Note : Please select in order (left and right) to draw a line
              </div>
            )}

            {error && (
              <div
                style={{ fontFamily: "Inter", fontSize: "12px", color: "red" }}
              >
                {error}
              </div>
            )}
          </div>
          {selectedItem.name === "Speed Detection" && file && !showLottie && (
            <div className="input-fields-container inter-v1">
              <div className="input-group">
                <label>
                  Width
                  <span data-tooltip-id="widthTip" className="tooltip-icon">
                    <BsInfoCircle />
                  </span>
                </label>
                <input
                  type="number"
                  name="width"
                  min="0"
                  value={inputs.width}
                  onChange={handleInputChange}
                  placeholder="Enter width"
                />
                <Tooltip
                  id="widthTip"
                  place="right"
                  content="Real-world width of detection area (in meters)."
                />
              </div>

              <div className="input-group">
                <label>
                  Height
                  <span data-tooltip-id="heightTip" className="tooltip-icon">
                    <BsInfoCircle />
                  </span>
                </label>
                <input
                  type="number"
                  name="height"
                  min="0"
                  value={inputs.height}
                  onChange={handleInputChange}
                  placeholder="Enter height"
                />
                <Tooltip
                  id="heightTip"
                  place="right"
                  content="Real-world height of detection area (in meters)."
                />
              </div>

              <div className="input-group">
                <label>
                  Max Speed (0–300)
                  <span data-tooltip-id="speedTip" className="tooltip-icon">
                    <BsInfoCircle />
                  </span>
                </label>
                <input
                  type="number"
                  name="max_speed"
                  min="0"
                  max="300"
                  value={inputs.max_speed}
                  onChange={handleInputChange}
                  placeholder="0–300"
                />
                <Tooltip
                  id="speedTip"
                  place="right"
                  content="Maximum speed threshold (0–300 km/h)."
                />
              </div>

              <div className="input-group">
                <label>
                  Confidence (0.0–1.0)
                  <span data-tooltip-id="confTip" className="tooltip-icon">
                    <BsInfoCircle />
                  </span>
                </label>
                <input
                  type="number"
                  name="conf"
                  min="0"
                  max="1"
                  step="0.01"
                  value={inputs.conf}
                  onChange={handleInputChange}
                  placeholder="0.0–1.0"
                />
                <Tooltip
                  id="confTip"
                  place="right"
                  content="Model confidence threshold between 0.0 and 1.0."
                />
              </div>
            </div>
          )}

          {!showLottie && !responseCompleted && (
            <>
              {preview ? (
                <div className="preview-container-wrapper">
                  <div className="preview-container">
                    {fileType === "image" ? (
                      <>
                        <img
                          src={preview}
                          alt="Preview"
                          className="preview-image cursor-crosshair"
                          onClick={handleImageClick}
                          onLoad={(e) => {
                            const img = e.target as HTMLImageElement;
                            setImageSize({
                              width: img.width,
                              height: img.height,
                              naturalWidth: img.naturalWidth,
                              naturalHeight: img.naturalHeight,
                            });
                          }}
                        />

                        {imageSize.width > 0 && (
                          <canvas
                            ref={canvasRef}
                            width={imageSize.width}
                            height={imageSize.height}
                            style={{
                              width: `${imageSize.width}px`,
                              height: `${imageSize.height}px`,
                              // backgroundColor:"red",
                              position: "absolute",
                              top: "0",
                              pointerEvents: "none",
                              left: "0",
                            }}
                          />
                        )}

                        <button
                          className="inter-v1 clear-preview-btn"
                          onClick={() => {
                            setPreview(null);
                            setFileType(null);
                            setError("");
                            setPoints([]);
                            setFile("");
                          }}
                        >
                          x
                        </button>
                        {fileInfo && fileInfo.name && fileInfo.size && (
                          <div className="file-info">
                            <span className="file-name inter-v1">
                              {fileInfo.name}
                            </span>
                            <span className="file-size inter-v1">
                              {fileInfo.size}
                            </span>
                          </div>
                        )}
                        {/* {points?.length > 0 && (
                          <div className="mt-2 text-sm">
                            {points.map((p, i) => (
                              <div key={i}>
                                Point {i + 1}: (x: {p.x}, y: {p.y})
                              </div>
                            ))}
                          </div>
                        )} */}
                      </>
                    ) : (
                      <>
                        <div>
                          <video
                            src={preview}
                            ref={videoRef}
                            className="preview-video"
                            style={{ maxWidth: "100%", maxHeight: "80%" }}
                            onLoadedMetadata={handleVideoLoad}
                            playsInline
                          />

                          <button
                            className="inter-v1 clear-preview-btn"
                            onClick={() => {
                              setPreview(null);
                              setFileType(null);
                              setError("");
                              setPoints([]);
                              setFile("");
                            }}
                            style={{ cursor: "pointer", zIndex: "999" }}
                          >
                            x
                          </button>
                        </div>
                        {imageSize.width > 0 && (
                          <canvas
                            ref={canvasRef}
                            width={imageSize.width}
                            height={imageSize.height}
                            style={{
                              position: "absolute",
                              top: "0",
                              left: "0",

                              zIndex: "12",
                            }}
                            onClick={handleVideoCanvasClick}
                          />
                        )}
                        {/* {points?.length > 0 && (
                          <div className="mt-2 text-sm">
                            {points.map((p, i) => (
                              <div key={i}>
                                Point {i + 1}: (x: {p.x}, y: {p.y})
                              </div>
                            ))}
                          </div>
                        )} */}
                        {fileInfo && fileInfo.name && fileInfo.size && (
                          <div className="file-info">
                            <span className="file-name inter-v1">
                              {fileInfo.name}
                            </span>
                            <span className="file-size inter-v1">
                              {fileInfo.size}
                            </span>
                          </div>
                        )}
                        {selectedItem.name === "Wrong-Way" && (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "24px",
                              padding: "8px 14px",
                              flexWrap: "wrap",
                            }}
                          >
                            {/* Direction selector */}
                            <div className="direction-select-container">
                              <label htmlFor="direction">
                                Select Direction
                                <span
                                  data-tooltip-id="dirTip"
                                  className="tooltip-icon"
                                >
                                  <BsInfoCircle />
                                </span>
                              </label>
                              <select
                                id="direction"
                                value={selectedDirection}
                                onChange={(e) =>
                                  setSelectedDirection(e.target.value)
                                }
                              >
                                <option value="">-- Choose Direction --</option>
                                <option value="up">Up</option>
                                <option value="down">Down</option>
                              </select>
                              <Tooltip
                                id="dirTip"
                                place="right"
                                content="Select the correct travel direction for vehicles."
                              />
                            </div>

                            {/* New radio buttons */}
                            <div className="mode-selector">
                              <label className="mode-label">Mode:</label>
                              <span
                                data-tooltip-id="modeTip"
                                className="tooltip-icon"
                              >
                                <BsInfoCircle />
                              </span>
                              <label className="radio-option">
                                <input
                                  type="radio"
                                  name="wrongWayType"
                                  value="single"
                                  checked={wrongWayType === "single"}
                                  onChange={(e) => {
                                    setWrongWayType(e.target.value);
                                    setPoints([]);
                                  }}
                                />
                                <span className="custom-radio"></span>
                                Single
                              </label>

                              <label className="radio-option">
                                <input
                                  type="radio"
                                  name="wrongWayType"
                                  value="double"
                                  checked={wrongWayType === "double"}
                                  onChange={(e) => {
                                    setWrongWayType(e.target.value);
                                    setPoints([]);
                                  }}
                                />
                                <span className="custom-radio"></span>
                                Double
                              </label>
                              <Tooltip
                                id="modeTip"
                                place="right"
                                content="Single for one road; Double for two-lane opposite roads."
                              />
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="preview-btns-container">
                    <div>
                      {points.length > 0 && (
                        <button
                          className="run-ai-btn inter-v1"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPoints([]);
                            if (videoRef.current) {
                              videoRef.current.controls = false;
                            }
                          }}
                          style={{
                            border: "none",
                            width: "max-content",
                            margin: "0 auto",
                            marginTop: "14px",
                            paddingRight: "46px",
                            paddingLeft: "46px",
                            fontSize: "16px",
                            backgroundColor: "red",
                          }}
                        >
                          Reset Points
                        </button>
                      )}
                    </div>
                    <div className="run-ai-btn-container">
                      <div className="run-ai-btn" onClick={handleRunAiClick}>
                        <img
                          src="./assets/home/runaibutton.png"
                          alt="ai-bt-icon"
                        />

                        <span className="inter-v1 ai-btn-text">
                          Run Ai Model
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="lottie-animation-container-v2">
                    <div
                      {...getRootProps()}
                      className={`drag-drop-container ${
                        isDragActive ? "drag-active" : ""
                      }`}
                      style={{ width: "80%" }}
                    >
                      <input {...getInputProps()} onChange={handleFileInput} />
                      <div className="drag-drop-content">
                        <div className="icon-wrapper">
                          <img
                            src="./assets/home/uploadicon.png"
                            alt="Upload Icon"
                          />
                        </div>
                        <div className="inter-v1 drag-drop-title">
                          Drop your file here or browse
                        </div>
                        {!selectedItem.name
                          .toLowerCase()
                          .includes("number plate") && (
                          <div className="inter-v1 drag-drop-description">
                            Supports videos in MP4 only
                          </div>
                        )}
                        {selectedItem.name
                          .toLowerCase()
                          .includes("number plate") && (
                          <div className="inter-v1 drag-drop-description">
                            Supports images and videos in MP4 only
                          </div>
                        )}

                        {error && (
                          <div
                            className="inter-v1 error-message"
                            style={{ color: "red" }}
                          >
                            {error}
                          </div>
                        )}
                        <div className="drag-drop-btns">
                          {selectedItem.name == "Number Plate" && (
                            <div className="drag-drop-btns-wrapper">
                              <img
                                src="./assets/home/imagesicon.png"
                                alt="image icon"
                              />
                              <span className="inter-v1">Images</span>
                            </div>
                          )}
                          <div className="drag-drop-btns-wrapper">
                            <img
                              src="./assets/home/videoicon.png"
                              alt="video icon"
                            />
                            <span className="inter-v1">Videos</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Lottie
                      animationData={carAnimation}
                      loop={true}
                      className="lottie-animation-cars"
                    />
                  </div>
                </>
              )}
            </>
          )}
          {showLottie && (
            <div className="lottie-animation-container">
              <Lottie
                animationData={aiAnimation}
                loop={true}
                className="lottie-animation"
              />

              <div className="inter-v1 loading-heading">
                Processing with AI Model....
              </div>

              <div className="inter-v1 loading-description">
                Analyzing frames and detecting patterns
              </div>
            </div>
          )}
          {responseCompleted && !showLottie && (
            <Output
              selectedItem={selectedItem}
              apiResponse={apiResponse}
              previewFile={preview}
              setResponseCompleted={setResponseCompleted}
              setPreview={setPreview}
              setPoints={setPoints}
              setFile={setFile}
              // file={file}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
