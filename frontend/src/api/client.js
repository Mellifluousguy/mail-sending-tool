import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const checkBackendHealth = async (timeoutMs = 3000) => {
  try {
    const response = await apiClient.get("/health", { timeout: timeoutMs });
    return { ok: true, data: response.data };
  } catch (err) {
    try {
      const fallback = await apiClient.get("/", { timeout: timeoutMs });
      return { ok: true, data: fallback.data };
    } catch (fallbackErr) {
      return { ok: false, error: fallbackErr };
    }
  }
};


export const getCompanies = async () => {
  const response = await apiClient.get("/companies");
  return response.data;
};

export const uploadCsvFile = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.post("/upload-csv", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteCsv = async () => {
  const response = await apiClient.delete("/delete-csv");
  return response.data;
};

export const getAttachments = async () => {
  const response = await apiClient.get("/attachments");
  return response.data;
};

export const uploadAttachments = async (files) => {
  const formData = new FormData();
  Array.from(files).forEach((file, index) => {
    formData.append(`file_${index}`, file);
  });
  const response = await apiClient.post("/upload-attachments", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteAttachment = async (filename) => {
  const response = await apiClient.delete(`/attachments/${filename}`);
  return response.data;
};

export const sendEmails = async (payload) => {
  const response = await apiClient.post("/send-emails", payload);
  return response.data;
};

export const sendTestEmail = async (payload) => {
  const response = await apiClient.post("/test-email", payload);
  return response.data;
};

export const sendEmailsStream = async (payload, onEvent) => {
  const response = await fetch(`${API_BASE_URL}/send-emails-stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to start streaming dispatch");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const jsonStr = line.replace(/^data:\s*/, "").trim();
          if (jsonStr) {
            const data = JSON.parse(jsonStr);
            onEvent(data);
          }
        } catch (e) {
          console.error("Error parsing SSE event:", e);
        }
      }
    }
  }
};
