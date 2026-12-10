import * as faceapi from '@vladmandic/face-api'

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model'

let loadingPromise = null
let loaded = false

export function areModelsLoaded() {
  return loaded
}

export function loadFaceModels() {
  if (loaded) return Promise.resolve()
  if (loadingPromise) return loadingPromise
  loadingPromise = Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]).then(() => { loaded = true })
  return loadingPromise
}

const detectorOptions = () => new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })

// Detecta um único rosto (o maior/mais confiante) e retorna descriptor Float32Array (128)
export async function getSingleFaceDescriptor(input) {
  const result = await faceapi
    .detectSingleFace(input, detectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor()
  return result || null
}

// Detecta todos os rostos com descriptor
export async function getAllFaceDescriptors(input) {
  const results = await faceapi
    .detectAllFaces(input, detectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptors()
  return results
}

// Converte Float32Array para Array normal (Firestore não aceita Float32Array)
export function descriptorToArray(descriptor) {
  return Array.from(descriptor)
}

export function arrayToDescriptor(arr) {
  return new Float32Array(arr)
}

// Distância euclidiana
export function euclideanDistance(a, b) {
  return faceapi.euclideanDistance(a, b)
}

// Threshold recomendado pelo face-api.js: 0.6 (menor = mais estrito)
export const MATCH_THRESHOLD = 0.5

export { faceapi }
