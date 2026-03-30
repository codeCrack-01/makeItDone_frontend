import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const BASE_URL = "https://makeitdone-api.onrender.com/"; // replace

export default function App() {
  const [serverReady, setServerReady] = useState(false);
  const [loadingServer, setLoadingServer] = useState(true);
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch(`${BASE_URL}/health`);
        if (res.ok) {
          setServerReady(true);
          setLoadingServer(false);
        } else {
          setTimeout(checkServer, 5000);
        }
      } catch {
        setTimeout(checkServer, 5000);
      }
    };

    checkServer();
  }, []);

  const downloadBlob = async (res, filename) => {
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  const handleSingleUpload = async (endpoint) => {
    if (!file) return alert("Select file first");
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      body: formData,
    });

    await downloadBlob(res, "output");
    setLoading(false);
  };

  const handleMultiUpload = async () => {
    if (!files.length) return alert("Select images first");
    setLoading(true);

    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));

    const res = await fetch(`${BASE_URL}/pdf/images_to_pdf`, {
      method: "POST",
      body: formData,
    });

    await downloadBlob(res, "output.pdf");
    setLoading(false);
  };

  if (loadingServer) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white text-xl">
        Starting backend server... This may take a few minutes ⏳
      </div>
    );
  }

  return (
    <div className="p-6 grid gap-6">
      <h1 className="text-3xl font-bold">Converter Dashboard</h1>

      {loading && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center text-white text-lg">
          Processing... Please wait ⏳
        </div>
      )}

      <Card>
        <CardContent className="p-4 grid gap-3">
          <h2 className="text-xl font-semibold">Image Convert</h2>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <div className="flex gap-2">
            <Button onClick={() => handleSingleUpload("/images/png_to_jpg")}>
              PNG → JPG
            </Button>
            <Button onClick={() => handleSingleUpload("/images/jpg_to_png")}>
              JPG → PNG
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 grid gap-3">
          <h2 className="text-xl font-semibold">Compress Image</h2>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <Button
            onClick={() => handleSingleUpload("/images/compress_to_200kb")}
          >
            Compress to 200KB
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 grid gap-3">
          <h2 className="text-xl font-semibold">Remove Transparency</h2>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <Button
            onClick={() => handleSingleUpload("/images/remove_transparency")}
          >
            Remove Transparency
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 grid gap-3">
          <h2 className="text-xl font-semibold">Images → PDF</h2>
          <input
            multiple
            type="file"
            onChange={(e) => setFiles([...e.target.files])}
          />
          <Button onClick={handleMultiUpload}>Convert to PDF</Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 grid gap-3">
          <h2 className="text-xl font-semibold">PDF → Images</h2>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <Button onClick={() => handleSingleUpload("/pdf/pdf_to_images")}>
            Convert to ZIP
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
