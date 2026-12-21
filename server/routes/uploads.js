import { Router } from "express";
import { z } from "zod";
import { uploadImage, cloudinaryReady } from "../utils/cloudinary.js";

const router = Router();

const schema = z.object({
  image: z.string().max(4_000_000)
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, "Please choose a PNG, JPG or WEBP photo"),
});

// Owner only (set in server.js). Sends the photo to Cloudinary, returns its link.
router.post("/image", async (req, res) => {
  if (!cloudinaryReady()) {
    return res.status(503).json({ error: "Photo upload is not set up on the server yet" });
  }
  const { image } = schema.parse(req.body);
  try {
    res.status(201).json({ url: await uploadImage(image) });
  } catch (err) {
    console.error("Upload failed:", err.message);
    res.status(502).json({ error: "The photo could not be uploaded. Try again." });
  }
});

export default router;
