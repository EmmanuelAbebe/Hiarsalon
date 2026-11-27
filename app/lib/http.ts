export function json(data: unknown, init: ResponseInit = {}) {
  return Response.json(data, { ...init });
}

export function badRequest(message = "Bad request") {
  return json({ error: message }, { status: 400 });
}

export function unauthorized(message = "Unauthorized") {
  return json({ error: message }, { status: 401 });
}

export function forbidden(message = "Forbidden") {
  return json({ error: message }, { status: 403 });
}

export function notFound(message = "Not found") {
  return json({ error: message }, { status: 404 });
}

export function serverError(message = "Server error") {
  return json({ error: message }, { status: 500 });
}
