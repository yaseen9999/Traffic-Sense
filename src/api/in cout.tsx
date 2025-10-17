/* eslint-disable @typescript-eslint/no-explicit-any */
export const InOutCount= async (
  file: File,
  coordinates: number[]
): Promise<any> => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    // ✅ Append each number individually (no JSON)
   
    formData.append("coordinates", coordinates.join(","));
    const response = await fetch(
    `${import.meta.env.VITE_BASE_URL}/count_vehicles/`,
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
