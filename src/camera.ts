export async function startCamera(video: HTMLVideoElement): Promise<void> {
  if (!navigator.mediaDevices?.getUserMedia) throw new TypeError("mediaDevices unavailable");
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 1280, height: 720, facingMode: "user" },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
}

export function cameraErrorMessage(err: unknown): string {
  const name = err instanceof Error || err instanceof DOMException ? err.name : "";
  switch (name) {
    case "NotAllowedError":
      return "Camera blocked. Please allow camera access in your browser, then reload the page.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No camera found. Connect a webcam and reload the page.";
    case "NotReadableError":
      return "The camera is being used by another app. Close that app, then reload the page.";
    case "TypeError":
      return "This browser can't open the camera here. Open the page over HTTPS in a current Chrome, Edge or Firefox.";
    default:
      return "Something went wrong while starting the camera. Reload the page to try again.";
  }
}
