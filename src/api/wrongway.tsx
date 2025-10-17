/* eslint-disable @typescript-eslint/no-explicit-any */
export const Wrongway= async (
  file: File,
  coordinates: number[],
  selectedDirection:string
): Promise<any> => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    // ✅ Append each number individually (no JSON)
   
    formData.append("coordinates", coordinates.join(","));
    formData.append("direction", selectedDirection);
    const response = await fetch(
     `${import.meta.env.VITE_BASE_URL}/wrong_way_detection/`,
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
