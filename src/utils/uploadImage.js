const CLOUDINARY_CLOUD_NAME = "dypzap5r1";
const CLOUDINARY_UPLOAD_PRESET = "lost_and_found";

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData
    }
  );

  if (!response.ok) throw new Error("Image upload failed");

  const data = await response.json();
  return data.secure_url;
};