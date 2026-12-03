import { useEffect, useRef, useState, type ChangeEvent } from "react";
import * as tus from "tus-js-client";
import { supabase } from "../lib/supabase";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);

type ResumeRecord = {
  id: string;
  original_name: string | null;
  uploaded_at: string;
};

function validateResume(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_TYPES.has(file.type)) {
    return "Choose a PDF, DOC or DOCX file.";
  }
  if (file.size < 1 || file.size > MAX_FILE_SIZE) {
    return "The resume must be smaller than or equal to 5 MB.";
  }
  return null;
}

export default function ResumeUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "uploading" | "complete" | "error">("idle");
  const [message, setMessage] = useState("");
  const [resume, setResume] = useState<ResumeRecord | null>(null);

  useEffect(() => {
    let active = true;
    async function loadResume() {
      if (!supabase) return;
      const client = supabase;
      const { data: userData } = await client.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) return;
      const { data } = await client
        .from("resumes")
        .select("id, original_name, uploaded_at")
        .eq("candidate_id", userId)
        .order("uploaded_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (active && data) setResume(data);
    }
    void loadResume();
    return () => { active = false; };
  }, []);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setMessage("");
    setProgress(0);
    setStatus("idle");
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const error = validateResume(file);
    if (error) {
      setSelectedFile(null);
      setStatus("error");
      setMessage(error);
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
  }

  async function uploadResume() {
    if (!supabase || !selectedFile) return;
    const client = supabase;
    setMessage("");
    setProgress(0);
    setStatus("uploading");
    try {
      const [{ data: sessionData }, { data: userData }] = await Promise.all([
        client.auth.getSession(),
        client.auth.getUser(),
      ]);
      const session = sessionData.session;
      const userId = userData.user?.id;
      if (!session?.access_token || !userId) throw new Error("Your session has expired. Sign in again.");

      const projectUrl = import.meta.env.VITE_SUPABASE_URL as string;
      const parsed = new URL(projectUrl);
      const storageOrigin = parsed.hostname.endsWith(".supabase.co")
        ? `${parsed.protocol}//${parsed.hostname.replace(".supabase.co", ".storage.supabase.co")}`
        : parsed.origin;
      const extension = selectedFile.name.split(".").pop()?.toLowerCase() ?? "pdf";
      const objectPath = `${userId}/${crypto.randomUUID()}.${extension}`;
      const upload = new tus.Upload(selectedFile, {
        endpoint: `${storageOrigin}/storage/v1/upload/resumable`,
        retryDelays: [0, 3000, 5000, 10000],
        headers: {
          authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY as string,
        },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        chunkSize: 6 * 1024 * 1024,
        metadata: {
          bucketName: "resumes",
          objectName: objectPath,
          contentType: selectedFile.type,
          cacheControl: "3600",
        },
        onError: (error) => {
          setStatus("error");
          setMessage(error.message || "Upload failed. Please try again.");
        },
        onProgress: (uploaded, total) => {
          setProgress(total > 0 ? Math.min(100, Math.round((uploaded / total) * 100)) : 0);
        },
        onSuccess: () => {
          void (async () => {
            const { data, error } = await client
              .from("resumes")
              .insert({
                candidate_id: userId,
                storage_path: objectPath,
                original_name: selectedFile.name,
              })
              .select("id, original_name, uploaded_at")
              .single();
            if (error || !data) {
              await client.storage.from("resumes").remove([objectPath]);
              setStatus("error");
              setMessage("The file uploaded but its profile record could not be saved. Please retry.");
              return;
            }
            setResume(data);
            setProgress(100);
            setStatus("complete");
            setMessage("Resume uploaded successfully.");
            setSelectedFile(null);
            if (inputRef.current) inputRef.current.value = "";
          })().catch(() => {
            setStatus("error");
            setMessage("Unable to save the resume record. Please retry.");
          });
        },
      });
      const previous = await upload.findPreviousUploads();
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to upload your resume.");
    }
  }

  return (
    <section className="resume-upload-section" aria-labelledby="resume-title">
      <div className="resume-heading">
        <div>
          <p className="eyebrow">YOUR APPLICATION DOCUMENT</p>
          <h2 id="resume-title">Resume</h2>
          <p className="profile-intro">Upload a PDF, DOC or DOCX file. Maximum size: 5 MB. Your resume stays private.</p>
        </div>
      </div>
      <div className={`resume-upload-control resume-${status}`}>
        <label className="resume-file-picker">
          <span aria-hidden="true">⌁</span>
          <span className="resume-file-name">{selectedFile?.name ?? resume?.original_name ?? "Choose your resume"}</span>
          <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={chooseFile} disabled={status === "uploading"} />
        </label>
        <button type="button" className="resume-upload-button" onClick={() => void uploadResume()} disabled={!selectedFile || status === "uploading"}>
          {status === "uploading" ? "Uploading…" : status === "complete" ? "Completed ✓" : "Upload"}
        </button>
        {status === "uploading" && (
          <div className="resume-progress-track" role="progressbar" aria-label="Resume upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <span style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
      {message && <p className={status === "error" ? "resume-message resume-error" : "resume-message"} role={status === "error" ? "alert" : "status"}>{message}</p>}
      {resume && status !== "complete" && <p className="resume-current">Current resume: {resume.original_name ?? "Uploaded file"}</p>}
    </section>
  );
}
