import { useEffect, useState } from "react";

const BASE_URL = "https://makeitdone-api.onrender.com"; // no trailing slash

export default function App() {
  const [serverReady, setServerReady] = useState(false);
  const [loadingServer, setLoadingServer] = useState(true);
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 Robust server wake-up hook
  useEffect(() => {
    let isMounted = true;

    const checkServer = async () => {
      try {
        const res = await fetch(`${BASE_URL}/health`, {
          cache: "no-store",
        });

        if (res.ok && isMounted) {
          setServerReady(true);
          setLoadingServer(false);
          return;
        }
      } catch (err) {
        // ignore errors, retry
      }

      setTimeout(checkServer, 5000);
    };

    checkServer();

    return () => {
      isMounted = false;
    };
  }, []);

  const downloadBlob = async (res, fallbackName) => {
    const blob = await res.blob();

    const disposition = res.headers.get("Content-Disposition");
    let filename = fallbackName;

    if (disposition && disposition.includes("filename=")) {
      filename = disposition.split("filename=")[1];
    }

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  const handleSingleUpload = async (endpoint) => {
    if (!file) return alert("Select a file first");

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        body: formData,
      });

      await downloadBlob(res, "output");
    } catch (err) {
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
    } catch (err) {
      alert("Request failed");
    }

    setLoading(false);
  };

  // 🔥 Server loading screen (Render cold start)
  if (loadingServer) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white text-xl">
        Waking up server... ⏳ (can take ~2-5 min)
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Converter Dashboard</h1>

      {loading && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center text-white text-lg">
          Processing... ⏳
        </div>
      )}

      {/* Image Convert */}
      <div className="border p-4 rounded shadow space-y-3">
        <h2 className="text-xl font-semibold">Image Convert</h2>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <div className="flex gap-2">
          <button
            onClick={() => handleSingleUpload("/images/png_to_jpg")}
            className="px-4 py-2 bg-black text-white rounded"
          >
            PNG → JPG
          </button>
          <button
            onClick={() => handleSingleUpload("/images/jpg_to_png")}
            className="px-4 py-2 bg-black text-white rounded"
          >
            JPG → PNG
          </button>
        </div>
      </div>

      {/* Compress */}
      <div className="border p-4 rounded shadow space-y-3">
        <h2 className="text-xl font-semibold">Compress Image</h2>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button
          onClick={() => handleSingleUpload("/images/compress_to_200kb")}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Compress to 200KB
        </button>
      </div>

      {/* Remove Transparency */}
      <div className="border p-4 rounded shadow space-y-3">
        <h2 className="text-xl font-semibold">Remove Transparency</h2>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button
          onClick={() => handleSingleUpload("/images/remove_transparency")}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Remove Transparency
        </button>
      </div>

      {/* Images → PDF */}
      <div className="border p-4 rounded shadow space-y-3">
        <h2 className="text-xl font-semibold">Images → PDF</h2>
        <input
          multiple
          type="file"
          onChange={(e) => setFiles([...e.target.files])}
        />
        <button
          onClick={handleMultiUpload}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Convert to PDF
        </button>
      </div>

      {/* PDF → Images */}
      <div className="border p-4 rounded shadow space-y-3">
        <h2 className="text-xl font-semibold">PDF → Images</h2>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button
          onClick={() => handleSingleUpload("/pdf/pdf_to_images")}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Convert to ZIP
        </button>
      </div>
    </div>
  );
}
