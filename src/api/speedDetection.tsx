/* eslint-disable @typescript-eslint/no-explicit-any */
export const SpeedDetection = async (
  file: File,
  coordinates: number[],
  width: string,
  height: string,
  max_speed: string,
  conf: string
): Promise<any> => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("coordinates", coordinates.join(","));
    formData.append("width", width);
    formData.append("height", height);
    formData.append("max_speed", max_speed);
    formData.append("conf", conf);

    const response = await fetch(
     `${import.meta.env.VITE_BASE_URL}/estimate_speed/`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error uploading video:", error);
    throw error;
  }
};
