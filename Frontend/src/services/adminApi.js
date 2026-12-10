import { request } from "./api";

export async function getAdminDestinations({ page = 1, pageSize = 50, search = "", isPublished = null } = {}) {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("page_size", pageSize);
  if (search) params.append("search", search);
  if (isPublished !== null) params.append("is_published", isPublished);

  return request(`/admin/destinations?${params.toString()}`);
}

export async function createAdminDestination(payload) {
  const isForm = payload instanceof FormData;
  return request("/admin/destinations", {
    method: "POST",
    body: isForm ? payload : JSON.stringify(payload),
  });
}

export async function updateAdminDestination(id, payload) {
  const isForm = payload instanceof FormData;
  return request(`/admin/destinations/${id}`, {
    method: "PUT",
    body: isForm ? payload : JSON.stringify(payload),
  });
}

export async function deleteAdminDestination(id) {
  return request(`/admin/destinations/${id}`, {
    method: "DELETE",
  });
}

export async function getAdminAnalytics() {
  return request("/admin/analytics/overview");
}

export async function getAdminUsers({ page = 1, pageSize = 50, search = "" } = {}) {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("page_size", pageSize);
  if (search) params.append("search", search);
  return request(`/admin/users?${params.toString()}`);
}

export async function updateAdminUser(id, payload) {
  return request(`/admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function getAdminProjects({ page = 1, pageSize = 50, search = "" } = {}) {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("page_size", pageSize);
  if (search) params.append("search", search);
  return request(`/admin/projects?${params.toString()}`);
}

export async function deleteAdminProject(id) {
  return request(`/admin/projects/${id}`, {
    method: "DELETE",
  });
}
