import type { FormSubmission, InterventionOption } from "@app/shared";
import { apiRequest } from "./client";

export function createSubmission(data: {
  nombre: string;
  apellidos: string;
  lugar: string;
}) {
  return apiRequest<{ submission: FormSubmission }>("/api/submissions", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateSubmissionStep1(
  id: string,
  data: { nombre: string; apellidos: string; lugar: string }
) {
  return apiRequest<{ submission: FormSubmission }>(
    `/api/submissions/${id}/step-1`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
}

export function updateSubmissionStep2(
  id: string,
  data: { interventionOptionId: string }
) {
  return apiRequest<{ submission: FormSubmission }>(
    `/api/submissions/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
}

export function markSubmissionCompleted(id: string) {
  return apiRequest<{ submission: FormSubmission }>(
    `/api/submissions/${id}/complete`,
    { method: "POST" }
  );
}

export function deleteSubmission(id: string) {
  return apiRequest<void>(`/api/submissions/${id}`, {
    method: "DELETE",
  });
}

export function listSubmissions(search?: string) {
  const params =
    search && search.trim()
      ? `?q=${encodeURIComponent(search.trim())}`
      : "";
  return apiRequest<{ submissions: FormSubmission[] }>(
    `/api/submissions${params}`
  );
}

export function getInterventionOptions() {
  return apiRequest<{ options: InterventionOption[] }>(
    "/api/options/intervention"
  );
}
