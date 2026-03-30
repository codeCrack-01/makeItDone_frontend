import React, { useEffect, useState } from "react";
import { Loader2, Image as ImageIcon, FileType, Zap } from "lucide-react";

// FIX: Added 'as any' to bypass the Meta error or use the correct Vite syntax
const BASE_URL =
  (import.meta as any).env.VITE_BACKEND_URL ||
  "https://makeitdone-api.onrender.com/";

export default function App() {
  const [serverReady, setServerReady] = useState(false);
  const [loadingServer, setLoadingServer] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  // FIX: Defined the state as an array of Files
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const checkServer = async () => {
      try {
        const res = await fetch(`${BASE_URL}/health`, { cache: "no-store" });
        if (res.ok && isMounted) {
          setServerReady(true);
          setLoadingServer(false);
          return;
        }
      } catch (err) {
        return err;
      }
      setTimeout(checkServer, 5000);
    };
    checkServer();
    return () => {
      isMounted = false;
    };
  }, []);

  // FIX: Added types for res and fallbackName
  const downloadBlob = async (res: Response, fallbackName: string) => {
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fallbackName;
    a.click();
  };

  // FIX: Added string type for endpoint
  const handleSingleUpload = async (endpoint: string) => {
    if (!file) return alert("Select a file first");
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        body: formData,
      });
      await downloadBlob(res, "processed_file");
    } catch {
      alert("Request failed");
    }
    setLoading(false);
  };

  const handleMultiUpload = async () => {
    if (!files.length) return alert("Select images first");
    setLoading(true);
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));

    try {
      const res = await fetch(`${BASE_URL}/pdf/images_to_pdf`, {
        method: "POST",
        body: formData,
      });
      await downloadBlob(res, "output.pdf");
    } catch {
      alert("Request failed");
    }
    setLoading(false);
  };

  if (loadingServer) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-white text-slate-900 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-lg font-medium animate-pulse">
          Waking up server... (2-5 min)
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-2 bg-blue-100 rounded-full mb-2">
            <Zap className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">
            Converter Dashboard
          </h1>
          <p className="text-slate-500 text-lg">
            Simple, powerful, and fast file utilities.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SectionCard
            title="Image Conversion"
            icon={<ImageIcon className="w-5 h-5 text-blue-500" />}
          >
            <FileInput onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <div className="grid grid-cols-2 gap-2 mt-4">
              <CustomButton
                onClick={() => handleSingleUpload("api/images/png_to_jpg")}
              >
                PNG to JPG
              </CustomButton>
              <CustomButton
                variant="outline"
                onClick={() => handleSingleUpload("api/images/jpg_to_png")}
              >
                JPG to PNG
              </CustomButton>
            </div>
          </SectionCard>

          <SectionCard
            title="Optimization"
            icon={<Zap className="w-5 h-5 text-orange-500" />}
          >
            <FileInput onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <div className="flex flex-col gap-2 mt-4">
              <CustomButton
                onClick={() =>
                  handleSingleUpload("api/images/compress_to_200kb")
                }
              >
                Compress to 200KB
              </CustomButton>
              <CustomButton
                variant="ghost"
                onClick={() =>
                  handleSingleUpload("api/images/remove_transparency")
                }
              >
                Remove Transparency
              </CustomButton>
            </div>
          </SectionCard>

          <SectionCard
            title="PDF Management"
            icon={<FileType className="w-5 h-5 text-red-500" />}
            className="md:col-span-2"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Images to PDF
                </label>
                <FileInput
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                />
                <CustomButton className="w-full" onClick={handleMultiUpload}>
                  Create PDF
                </CustomButton>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  PDF to Images
                </label>
                <FileInput
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <CustomButton
                  variant="outline"
                  className="w-full"
                  onClick={() => handleSingleUpload("api/pdf/pdf_to_images")}
                >
                  Extract to ZIP
                </CustomButton>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            <p className="font-bold text-slate-800 text-xl tracking-tight">
              Processing File...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* --- Fixed Component Props Types --- */

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}
const SectionCard = ({
  title,
  icon,
  children,
  className = "",
}: SectionProps) => (
  <div
    className={`bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow ${className}`}
  >
    <div className="flex items-center gap-2 mb-6">
      {icon}
      <h2 className="text-xl font-bold text-slate-800">{title}</h2>
    </div>
    {children}
  </div>
);

interface ButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
}
const CustomButton = ({
  children,
  onClick,
  variant = "primary",
  className = "",
}: ButtonProps) => {
  const styles: Record<string, string> = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 shadow-sm",
    outline:
      "border border-slate-200 bg-transparent text-slate-700 hover:bg-slate-50",
    ghost: "bg-slate-100 text-slate-600 hover:bg-slate-200",
  };
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-all active:scale-95 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const FileInput = ({
  multiple = false,
  onChange,
}: {
  multiple?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => (
  <div className="relative group">
    <input
      type="file"
      multiple={multiple}
      onChange={onChange}
      className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-dashed border-slate-300 rounded-xl p-4 group-hover:border-blue-400 transition-colors"
    />
  </div>
);
