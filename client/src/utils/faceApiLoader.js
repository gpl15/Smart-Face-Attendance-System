import * as faceapi from 'face-api.js';

// Model weight files must be present in /public/models -- see the README
// for the exact files to download (ssdMobilenetv1, faceLandmark68,
// faceRecognition). This loader is idempotent, so it's safe to call from
// multiple components without re-downloading models.
let modelsLoaded = false;

export const loadFaceApiModels = async () => {
  if (modelsLoaded) return;
  const MODEL_URL = '/models';

  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);

  modelsLoaded = true;
};

export const getFaceDescriptor = async (imageOrVideoEl) => {
  const detection = await faceapi
    .detectSingleFace(imageOrVideoEl)
    .withFaceLandmarks()
    .withFaceDescriptor();
  return detection || null;
};

export const buildFaceMatcher = (labeledUsers, threshold = 0.5) => {
  // labeledUsers: [{ _id, name, faceDescriptor: number[] }]
  const labeledDescriptors = labeledUsers
    .filter((u) => Array.isArray(u.faceDescriptor) && u.faceDescriptor.length === 128)
    .map(
      (u) =>
        new faceapi.LabeledFaceDescriptors(u._id, [new Float32Array(u.faceDescriptor)])
    );

  if (labeledDescriptors.length === 0) return null;
  return new faceapi.FaceMatcher(labeledDescriptors, threshold);
};

export { faceapi };
