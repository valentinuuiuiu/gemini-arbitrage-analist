export async function safeParseRequestBody(req: Request) {
  try {
    const text = await req.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch (error) {
    console.error('Error parsing request body:', error);
    return {};
  }
}

export async function safeParseJsonResponse(res: Response) {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error('Error parsing JSON response:', error);
    return null;
  }
}
