import { APIResponse } from "./types";

const API_BASE = (
  (typeof window === "undefined" ? process.env.API_URL : undefined)
  ?? process.env.NEXT_PUBLIC_API_URL
  ?? "http://localhost:8000"
).replace(/\/+$/, "");

//Defines the options you can pass to the fetchAPI.
interface FetchAPIOptions<T = unknown> {
  endPoint: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  data?: T | FormData;
  id?: string | number;
  slug?: string;
  revalidateSeconds?: number;
  setError?: (msg: string) => void;
  headers?: Record<string, string>;
}

//heplers -> it checks if the data contains any files or not.
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasFiles = (data: unknown): boolean => {
  if (data instanceof File) return true;
  if (Array.isArray(data)) return data.some((item) => hasFiles(item));
  if (isRecord(data))
    return Object.values(data).some((value) => hasFiles(value));
  return false;
};

//coverts json obj into formdata
const toFormData = (
  data: Record<string, unknown>,
  formData = new FormData(),
  key = "",
): FormData => {
  Object.entries(data).forEach(([k, v]) => {
    const formKey = key ? `${key}[${k}]` : k;
    if (v instanceof File) {
      formData.append(formKey, v);
    } else if (Array.isArray(v)) {
      const hasFile = v.some((i) => i instanceof File);
      if (hasFile) {
        v.forEach((item) => {
          if (item instanceof File) {
            formData.append(formKey, item);
          }
        });
      } else {
        const cleaned = v.filter((i) => i !== null && i !== undefined);
        if (cleaned.length > 0) {
          formData.append(formKey, JSON.stringify(cleaned));
        }
      }
    } else if (v && typeof v === "object") {
      const nestedFiles: Record<string, File[]> = {};
      const extractNestedFiles = (obj: unknown, path: string[] = []): unknown => {
        if (obj instanceof File) {
          const fullPath = [...path].join(".");
          if (!nestedFiles[fullPath]) nestedFiles[fullPath] = [];
          nestedFiles[fullPath].push(obj);
          return undefined;
        }
        if (Array.isArray(obj)) {
          return obj
            .map((item, idx) =>
              extractNestedFiles(item, [...path, String(idx)]),
            )
            .filter((i) => i !== undefined);
        }
        if (isRecord(obj)) {
          const cleaned: Record<string, unknown> = {};
          Object.entries(obj).forEach(([key, val]) => {
            const result = extractNestedFiles(val, [...path, key]);
            if (result !== undefined) cleaned[key] = result;
          });
          return Object.keys(cleaned).length > 0 ? cleaned : undefined;
        }
        return obj;
      };

      const cleanedObj = extractNestedFiles(v, [k]);

      Object.entries(nestedFiles).forEach(([fullPath, files]) => {
        files.forEach((file) => formData.append(fullPath, file));
      });
      if (cleanedObj && Object.keys(cleanedObj).length > 0) {
        formData.append(formKey, JSON.stringify(cleanedObj));
      } else if (v !== null && v !== undefined) {
        formData.append(formKey, String(v));
      }
    }
  });
  return formData;
};


export const fetchAPI = async <TResponse = unknown, TData = unknown>({
  endPoint = "", method = "GET", data, id, slug, setError, headers: customHeaders = {},
}: FetchAPIOptions<TData>): Promise<APIResponse<TResponse>> => {
    //Combines API_BASE + endpoint + id/slug to form the request URL.
  const urlParts = [API_BASE, endPoint];
  if (slug) urlParts.push(slug);
  else if (id) urlParts.push(String(id));
  const url = urlParts.join("/");
  //Checks if data contains files. If yes, it converts to FormData.
//If no files, sets Content-Type to application/json.
  const headers: Record<string, string> = { ...customHeaders };

  let finalData: unknown = data;
  
  if (data && !(data instanceof FormData)) {
    if (hasFiles(data) && isRecord(data)) {
      finalData = toFormData(data);
    } else {
      headers["Content-Type"] = "application/json";
    }
  }

  //send fetch request with following fileds
  try {
    const response = await fetch(url, {
      method,
      headers,
      credentials: "include", //(sends cookies)
      body: //(JSON or FormData)
        method !== "GET" && finalData
          ? finalData instanceof FormData
            ? finalData
            : JSON.stringify(finalData)
          : undefined,
      cache: "no-store", //(always fresh data)
    });


    //handle errors
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = "Something went wrong.";

      try {
        const json = JSON.parse(errorText);
     const parsed: unknown = json;
     const errorObject = isRecord(parsed) ? parsed : undefined;
     const raw = errorObject?.detail ?? errorObject?.message ?? errorObject?.error ?? errorText;

if (Array.isArray(raw)) {
  // FastAPI 422 validation errors: [{ loc, msg, type }, ...]
  errorMessage = raw.map((entry) => {
    if (typeof entry === "string") return entry;
    if (isRecord(entry) && typeof entry.msg === "string") return entry.msg;
    return "Invalid request.";
  }).join(", ");
} else {
  errorMessage = String(raw);
}
      } catch {
        errorMessage = errorText || errorMessage;
      }

      if (setError) setError(errorMessage);
      return { success: false, error: errorMessage, data: null };
    }

   // If everything is fine, returns the JSON wrapped in APIResponse
    const json = await response.json();
    return { success: true, data: json, error: null };
    //Catch Network Errors
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to connect to the server.";
    if (setError) setError(errorMessage);
    return { success: false, error: errorMessage, data: null };
  }
};

export type {APIResponse}

 
