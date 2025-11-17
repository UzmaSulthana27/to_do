export const apiBase = "";

function headers(token) {
  const h = { "Content-Type": "application/json" };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

export async function get(url, token) {
  const res = await fetch(apiBase + url, { headers: headers(token) });
  return res.json();
}

export async function post(url, body, token) {
  const res = await fetch(apiBase + url, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return res.json();
}

export async function put(url, body, token) {
  const res = await fetch(apiBase + url, {
    method: "PUT",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return res.json();
}

export async function del(url, token) {
  const res = await fetch(apiBase + url, {
    method: "DELETE",
    headers: headers(token)
  });
  return res.json();
}
