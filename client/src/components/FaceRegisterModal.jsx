import { useEffect, useRef, useState } from 'react';
import { X, ScanFace, Loader2, CheckCircle2 } from 'lucide-react';
import { loadFaceApiModels, getFaceDescriptor } from '../utils/faceApiLoader';
import { registerFaceDescriptorApi } from '../services/api';

const FaceRegisterModal = ({ open, onClose, targetUser, onRegistered }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | capturing | success | error
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const start = async () => {
      try {
        setStatus('loading');
        await loadFaceApiModels();
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus('ready');
      } catch (err) {
        setError('Could not access the camera, or face models failed to load. Check camera permissions.');
        setStatus('error');
      }
    };
    start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  if (!open) return null;

  const handleCapture = async () => {
    setStatus('capturing');
    setError('');
    try {
      const detection = await getFaceDescriptor(videoRef.current);
      if (!detection) {
        setError('No face detected. Center your face in the frame and try again.');
        setStatus('ready');
        return;
      }
      await registerFaceDescriptorApi(targetUser._id, Array.from(detection.descriptor));
      setStatus('success');
      onRegistered?.();
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register face data');
      setStatus('ready');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl glass p-6 animate-popIn">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
            <ScanFace size={19} /> Register face — {targetUser?.name}
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-graphite-900/5 dark:hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-xl bg-graphite-950">
          <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-6 rounded-xl border-2 border-scan-cyan/60" />
          {status === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-graphite-950/70 text-mist-50 text-sm gap-2">
              <Loader2 size={16} className="animate-spin" /> Starting camera…
            </div>
          )}
          {status === 'success' && (
            <div className="absolute inset-0 flex items-center justify-center bg-graphite-950/70 text-scan-green text-sm gap-2">
              <CheckCircle2 size={18} /> Face registered!
            </div>
          )}
        </div>

        {error && <p className="mt-3 text-xs text-scan-red">{error}</p>}

        <button
          onClick={handleCapture}
          disabled={status !== 'ready'}
          className="btn-primary mt-4 w-full disabled:opacity-50"
        >
          {status === 'capturing' ? 'Processing…' : 'Capture face'}
        </button>
        <p className="mt-2 text-center text-xs text-graphite-900/50 dark:text-mist-50/50">
          Look straight at the camera in good lighting for the best match accuracy.
        </p>
      </div>
    </div>
  );
};

export default FaceRegisterModal;
