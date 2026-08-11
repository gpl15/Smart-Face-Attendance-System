import { useEffect, useRef, useState, useCallback } from 'react';
import { ScanFace, Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { loadFaceApiModels, faceapi, buildFaceMatcher } from '../utils/faceApiLoader';
import { fetchFaceData, markAttendanceByFace } from '../services/api';

const FaceAttendance = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const matcherRef = useRef(null);
  const intervalRef = useRef(null);
  const lastMarkedRef = useRef({}); // userId -> timestamp, to avoid spamming the API

  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [lastResult, setLastResult] = useState(null); // { name, confidence, message, ok }

  const setup = useCallback(async () => {
    try {
      setStatus('loading');
      await loadFaceApiModels();
      const users = await fetchFaceData({});
      setEnrolledCount(users.length);
      matcherRef.current = buildFaceMatcher(users);

      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setStatus('ready');
    } catch (err) {
      setError('Could not start the scanner. Check camera permissions and that face models are present in /public/models.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    setup();
    return () => {
      clearInterval(intervalRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [setup]);

  useEffect(() => {
    if (status !== 'ready') return;

    intervalRef.current = setInterval(async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== 4) return;

      const dims = faceapi.matchDimensions(canvas, video, true);
      const detections = await faceapi
        .detectAllFaces(video)
        .withFaceLandmarks()
        .withFaceDescriptors();
      const resized = faceapi.resizeResults(detections, dims);

      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      resized.forEach((detection) => {
        const box = detection.detection.box;
        let label = 'Unknown';
        let confidence = 0;
        let matchedUserId = null;

        if (matcherRef.current) {
          const match = matcherRef.current.findBestMatch(detection.descriptor);
          if (match.label !== 'unknown') {
            matchedUserId = match.label;
            confidence = Math.round((1 - match.distance) * 100);
            label = `${confidence}%`;
          }
        }

        ctx.strokeStyle = matchedUserId ? '#22C55E' : '#EF4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(box.x, box.y, box.width, box.height);
        ctx.fillStyle = matchedUserId ? '#22C55E' : '#EF4444';
        ctx.font = '14px Inter, sans-serif';
        ctx.fillText(label, box.x, box.y - 8);

        if (matchedUserId && confidence >= 55) {
          const lastMark = lastMarkedRef.current[matchedUserId];
          const now = Date.now();
          if (!lastMark || now - lastMark > 15000) {
            lastMarkedRef.current[matchedUserId] = now;
            markAttendanceByFace({ userId: matchedUserId, confidenceScore: confidence })
              .then((res) => {
                setLastResult({
                  ok: !res.alreadyMarked,
                  message: res.message,
                  confidence,
                });
              })
              .catch(() => {});
          }
        }
      });
    }, 1200);

    return () => clearInterval(intervalRef.current);
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Face Attendance</h1>
          <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">
            Point the camera at a registered face — attendance marks automatically on a confident match.
          </p>
        </div>
        <button onClick={setup} className="btn-secondary">
          <RefreshCw size={15} /> Restart scanner
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-2xl bg-graphite-950 shadow-scan-glow">
            <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

            {status === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-graphite-950/80 text-mist-50">
                <Loader2 size={22} className="animate-spin" />
                <p className="text-sm">Starting scanner…</p>
              </div>
            )}
            {status === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-graphite-950/90 px-6 text-center text-scan-red">
                <AlertCircle size={22} />
                <p className="text-sm">{error}</p>
              </div>
            )}
            {status === 'ready' && (
              <>
                <div className="pointer-events-none absolute left-6 top-6 h-8 w-8 border-l-2 border-t-2 border-scan-cyan/70 rounded-tl-lg" />
                <div className="pointer-events-none absolute right-6 top-6 h-8 w-8 border-r-2 border-t-2 border-scan-cyan/70 rounded-tr-lg" />
                <div className="pointer-events-none absolute bottom-6 left-6 h-8 w-8 border-b-2 border-l-2 border-scan-cyan/70 rounded-bl-lg" />
                <div className="pointer-events-none absolute bottom-6 right-6 h-8 w-8 border-b-2 border-r-2 border-scan-cyan/70 rounded-br-lg" />
              </>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <div className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
              <ScanFace size={16} /> Scanner status
            </div>
            <p className="text-xs text-graphite-900/60 dark:text-mist-50/60">
              {enrolledCount} {enrolledCount === 1 ? 'person' : 'people'} enrolled with face data.
            </p>
            {enrolledCount === 0 && (
              <p className="mt-2 text-xs text-scan-amber">
                No one is enrolled yet — register faces from Manage Users first.
              </p>
            )}
          </div>

          {lastResult && (
            <div className={`glass rounded-2xl p-5 ${lastResult.ok ? 'ring-1 ring-scan-green/40' : 'ring-1 ring-scan-amber/40'}`}>
              <div className={`mb-1.5 flex items-center gap-1.5 text-sm font-semibold ${lastResult.ok ? 'text-scan-green' : 'text-scan-amber'}`}>
                <CheckCircle2 size={16} /> Last match
              </div>
              <p className="text-sm">{lastResult.message}</p>
              <p className="mt-1 font-mono text-xs text-graphite-900/50 dark:text-mist-50/50">
                Confidence: {lastResult.confidence}%
              </p>
            </div>
          )}

          <div className="glass rounded-2xl p-5 text-xs text-graphite-900/60 dark:text-mist-50/60">
            <p className="mb-1 font-semibold text-graphite-900 dark:text-mist-50">Tips for best accuracy</p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Even, front-facing lighting works best</li>
              <li>One face in frame at a time for enrollment</li>
              <li>Re-register a face if lighting/appearance changes a lot</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaceAttendance;
