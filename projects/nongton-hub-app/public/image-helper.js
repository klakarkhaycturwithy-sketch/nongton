const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_DIMENSION_PX = 1280;
const JPEG_QUALITY = 0.85;

function scaleDimensions(sourceWidth, sourceHeight) {
  const longestSide = Math.max(sourceWidth, sourceHeight);
  if (longestSide <= MAX_DIMENSION_PX) {
    return { targetWidth: sourceWidth, targetHeight: sourceHeight };
  }
  const scaleRatio = MAX_DIMENSION_PX / longestSide;
  return {
    targetWidth: Math.round(sourceWidth * scaleRatio),
    targetHeight: Math.round(sourceHeight * scaleRatio)
  };
}

function encodeCanvasToAttachment(canvasElement, fileName) {
  const dataUrl = canvasElement.toDataURL("image/jpeg", JPEG_QUALITY);
  const commaPos = dataUrl.indexOf(",");
  const base64String = commaPos >= 0 ? dataUrl.slice(commaPos + 1) : "";
  const byteSize = Math.floor((base64String.length * 3) / 4);
  return {
    base64: base64String,
    mimeType: "image/jpeg",
    previewUrl: dataUrl,
    fileName: fileName || "photo.jpg",
    byteSize
  };
}

function loadBitmapFromFile(fileObject) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(fileObject);
    const imageNode = new Image();
    imageNode.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(imageNode);
    };
    imageNode.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to decode selected image."));
    };
    imageNode.src = objectUrl;
  });
}

export async function prepareImageFile(fileObject) {
  if (!fileObject) {
    throw new Error("No image selected.");
  }
  if (!ALLOWED_MIME_TYPES.has(fileObject.type)) {
    throw new Error("Only JPEG, PNG, and WebP images are supported.");
  }

  const loadedImage = await loadBitmapFromFile(fileObject);
  const { targetWidth, targetHeight } = scaleDimensions(
    loadedImage.naturalWidth || loadedImage.width,
    loadedImage.naturalHeight || loadedImage.height
  );

  const canvasElement = document.createElement("canvas");
  canvasElement.width = targetWidth;
  canvasElement.height = targetHeight;
  const drawContext = canvasElement.getContext("2d");
  drawContext.drawImage(loadedImage, 0, 0, targetWidth, targetHeight);
  return encodeCanvasToAttachment(canvasElement, fileObject.name || "uploaded-image.jpg");
}

export function captureVideoFrame(videoElement) {
  const sourceWidth = videoElement.videoWidth || 640;
  const sourceHeight = videoElement.videoHeight || 480;
  const { targetWidth, targetHeight } = scaleDimensions(sourceWidth, sourceHeight);

  const canvasElement = document.createElement("canvas");
  canvasElement.width = targetWidth;
  canvasElement.height = targetHeight;
  const drawContext = canvasElement.getContext("2d");
  drawContext.drawImage(videoElement, 0, 0, targetWidth, targetHeight);
  return encodeCanvasToAttachment(canvasElement, "camera-photo.jpg");
}

export function extractClipboardImageFile(clipboardEvent) {
  const transferEntries = clipboardEvent.clipboardData?.items;
  if (!transferEntries) {
    return null;
  }
  for (const transferEntry of transferEntries) {
    if (transferEntry.kind === "file" && ALLOWED_MIME_TYPES.has(transferEntry.type)) {
      return transferEntry.getAsFile();
    }
  }
  return null;
}

export function stopCameraStream(mediaStream) {
  if (!mediaStream) {
    return;
  }
  for (const mediaTrack of mediaStream.getTracks()) {
    mediaTrack.stop();
  }
}
