export function conversationsFromResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.conversations)) return data.conversations;
  if (Array.isArray(data?.data?.conversations)) return data.data.conversations;
  return [];
}
