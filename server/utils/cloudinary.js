import { createHash } from "node:crypto";

// Signature Cloudinary checks to be sure the upload really comes from us.
export function signParams(params, secret) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + secret).digest("hex");
}

export function cloudinaryReady() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

// Uploads one image (as a data URL) and returns its https address.
export async function uploadImage(dataUrl) {
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: "bakedesk", timestamp };
  const body = new URLSearchParams({
    file: dataUrl,
    api_key: process.env.CLOUDINARY_API_KEY,
    ...params,
    signature: signParams(params, process.env.CLOUDINARY_API_SECRET),
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body, signal: AbortSignal.timeout(30000) }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || `Cloudinary returned ${res.status}`);
  return data.secure_url;
}
