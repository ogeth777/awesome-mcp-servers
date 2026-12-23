export async function readJsonBody(request, maxBytes) {
  const length = request.headers.get("content-length");
  if (length !== null && Number(length) > maxBytes) {
    return { ok: false, status: 413, error: "Request too large" };
  }
  if (!request.body) {
    return { ok: false, status: 400, error: "Invalid JSON" };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try {
          await reader.cancel();
        } catch {
          // The size limit has already been enforced.
        }
        return { ok: false, status: 413, error: "Request too large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON" };
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { ok: true, value: JSON.parse(decoded) };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON" };
  }
}
