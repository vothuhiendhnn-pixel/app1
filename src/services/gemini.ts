/**
 * Frontend Gemini Service
 * Communicates with the Vercel Serverless Function endpoint at /api/gemini
 */

export interface GeminiResponse {
  text: string;
  error?: string;
}

/**
 * Sends a text prompt to the /api/gemini Serverless Function endpoint
 * @param prompt The string prompt to send to Google Gemini
 * @returns The text response returned by the Gemini API
 */
export async function generateGeminiText(prompt: string): Promise<string> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `Request failed with status ${response.status}`
    );
  }

  const data: GeminiResponse = await response.json();
  return data.text;
}
