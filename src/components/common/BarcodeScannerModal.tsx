import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, Upload, Barcode, CheckCircle, AlertCircle } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (barcodeResult: string) => void;
  title?: string;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  title = 'Barcode & QR Scanner'
}) => {
  const [activeTab, setActiveTab] = useState<'camera' | 'file' | 'manual'>('camera');
  const [manualCode, setManualCode] = useState('');
  const [scannerError, setScannerError] = useState('');
  const [scannedResult, setScannedResult] = useState('');
  const qrRegionRef = useRef<HTMLDivElement>(null);
  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!isOpen || activeTab !== 'camera') {
      stopCamera();
      return;
    }

    const timer = setTimeout(() => {
      startCamera();
    }, 300);

    return () => {
      clearTimeout(timer);
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    try {
      setScannerError('');
      if (!qrRegionRef.current) return;
      const html5Qrcode = new Html5Qrcode('qr-reader-region');
      html5QrcodeRef.current = html5Qrcode;

      await html5Qrcode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          setScannedResult(decodedText);
          onScanSuccess(decodedText);
          stopCamera();
        },
        () => {
          // Frame scan error - safe to ignore
        }
      );
    } catch (err: any) {
      console.warn('Camera scan start warning:', err);
      setScannerError('Camera access unavailable or blocked. You can upload an image file or type the code manually below.');
    }
  };

  const stopCamera = () => {
    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      html5QrcodeRef.current.stop().catch(() => {}).then(() => {
        html5QrcodeRef.current?.clear();
        html5QrcodeRef.current = null;
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScannerError('');
    try {
      const html5Qrcode = new Html5Qrcode('qr-reader-region-file');
      const result = await html5Qrcode.scanFile(file, true);
      setScannedResult(result);
      onScanSuccess(result);
    } catch (err) {
      setScannerError('Could not detect a clear barcode/QR code in the uploaded image.');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    setScannedResult(manualCode.trim());
    onScanSuccess(manualCode.trim());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden relative my-8">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Barcode className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">{title}</h3>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'camera'
                ? 'bg-white text-emerald-700 border-b-2 border-emerald-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Camera className="w-4 h-4" /> Camera
          </button>
          <button
            onClick={() => setActiveTab('file')}
            className={`flex-1 py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'file'
                ? 'bg-white text-emerald-700 border-b-2 border-emerald-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" /> Image File
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'manual'
                ? 'bg-white text-emerald-700 border-b-2 border-emerald-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Barcode className="w-4 h-4" /> Type Code
          </button>
        </div>

        <div className="p-5">
          {scannedResult && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-[10px] text-emerald-600 uppercase tracking-wider font-extrabold">Scanned Result</p>
                <p className="text-sm font-mono">{scannedResult}</p>
              </div>
            </div>
          )}

          {scannerError && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <p>{scannerError}</p>
            </div>
          )}

          {/* CAMERA TAB */}
          {activeTab === 'camera' && (
            <div className="space-y-3 text-center">
              <div
                id="qr-reader-region"
                ref={qrRegionRef}
                className="w-full bg-slate-100 rounded-xl overflow-hidden min-h-[260px] border border-slate-200 flex items-center justify-center"
              ></div>
              <p className="text-[11px] text-slate-500 font-medium">
                Point your mobile or webcam at the product barcode or customer pickup QR code.
              </p>
            </div>
          )}

          {/* FILE UPLOAD TAB */}
          {activeTab === 'file' && (
            <div className="space-y-4 text-center">
              <div id="qr-reader-region-file" className="hidden"></div>
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 hover:bg-slate-50 transition cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">Click or Drag Image to Scan Barcode</p>
                <p className="text-[11px] text-slate-500 mt-1">Supports PNG, JPG, WEBP barcode & QR images</p>
              </div>
            </div>
          )}

          {/* MANUAL TYPE TAB */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Enter Barcode / Booking Pass Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 8901234567890 or BK-8910"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-800"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition"
              >
                Submit Code
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
