/**
 * The speech recogniser. On a phone app it's expo-speech-recognition's native module; the web has its own
 * version (recognition.web.ts).
 */
export { ExpoSpeechRecognitionModule as Recognition, useSpeechRecognitionEvent as useRecognitionEvent } from 'expo-speech-recognition';

/** What the recogniser reported on the last go (kept on the web only, to show testers) */
export const recognitionLog = () => '';

/** Done with the microphone for now: on the web this throws the recogniser away so Safari turns the mic off */
export const releaseRecognition = () => {};
