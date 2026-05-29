"use client";

import { useRef, useState } from "react";
import { CloudUpload, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import {
  MAX_READER_FILE_BYTES,
  MAX_TXT_CHARACTERS,
} from "@/lib/reader/constants";
import { detectReaderFileType } from "@/lib/reader/parser";
import { ParseResultView } from "./ParseResultView";
import { UploadProgressBar } from "./UploadProgressBar";
import type { ParseResult } from "@/lib/reader/types";

interface FileUploaderProps {
  labels: {
    title: string;
    description: string;
    choose: string;
    uploading: string;
    limit: string;
  };
}

export function FileUploader({ labels }: FileUploaderProps) {
  const t = useTranslations("reader");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [uploading, setUploading] = useState(false);

  const uploadFile = async (file: File) => {
    setError(null);
    setParseResult(null);

    const fileType = detectReaderFileType(file.name);

    if (!fileType) {
      setError(t("onlyReaderFileError"));
      return;
    }

    if (file.size > MAX_READER_FILE_BYTES) {
      setError(t("fileSizeError"));
      return;
    }

    if (fileType === "txt") {
      const text = await file.text();
      if (text.length > MAX_TXT_CHARACTERS) {
        setError(t("charLimitError"));
        return;
      }
    }

    setUploading(true);
    setProgress(20);

    const formData = new FormData();
    formData.append("file", file);

    try {
      setProgress(45);
      const response = await fetch("/api/reader/upload", {
        method: "POST",
        body: formData,
      });
      setProgress(82);
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(body.error ?? t("uploadFailed"));
      }

      setParseResult(body.parseResult);
      setProgress(100);
      router.refresh();
      setTimeout(() => {
        if (body.project?.id) router.push(`/reader/${body.project.id}`);
      }, 500);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : t("uploadFailed")
      );
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-[2rem] border border-dashed border-amber-300 bg-amber-50/60 p-6 dark:border-amber-900 dark:bg-amber-950/20">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file) void uploadFile(file);
        }}
        className={
          dragging
            ? "rounded-[1.5rem] border border-amber-500 bg-white p-8 text-center shadow-lg dark:bg-neutral-950"
            : "rounded-[1.5rem] border border-transparent bg-white/70 p-8 text-center dark:bg-neutral-950/70"
        }
      >
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950">
          <CloudUpload className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-black tracking-tight text-neutral-950 dark:text-white">
          {labels.title}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {labels.description}
        </p>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-500">
          {labels.limit}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="rounded-2xl"
          >
            <FileText className="mr-2 h-4 w-4" />
            {uploading ? labels.uploading : labels.choose}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".txt,.epub,text/plain,application/epub+zip"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadFile(file);
              event.currentTarget.value = "";
            }}
          />
        </div>
      </div>

      {uploading && (
        <div className="mt-5">
          <UploadProgressBar value={progress} />
        </div>
      )}
      {error && (
        <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
      {parseResult && (
        <div className="mt-5">
          <ParseResultView result={parseResult} />
        </div>
      )}
    </div>
  );
}
