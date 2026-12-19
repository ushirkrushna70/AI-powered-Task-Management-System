const fallbackBreakdown = (title, description = '') => {
  const subject = title.trim();
  return [
    `Clarify the expected outcome for: ${subject}`,
    `Collect the information and resources needed${description ? ' from the task brief' : ''}.`,
    `Complete the main work in a focused first draft.`,
    `Review the result, fix gaps and verify the requirements.`,
    `Mark the task complete and record any follow-up work.`
  ];
};

export async function generateWithAI(mode, title, description = '') {
  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  const key = process.env.GEMINI_API_KEY;

  if (provider === 'gemini' && key) {
    const prompt = mode === 'breakdown'
      ? `Break this task into 4 to 6 short, actionable checklist steps. Return only a JSON array of strings. Task: ${title}. Details: ${description}`
      : `Write a clear, practical task description in 2 to 4 sentences. Task: ${title}. Return only the description.`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (!response.ok) throw new Error('AI provider request failed. Check the API key or use mock mode.');
    const data = await response.json();
    const output = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!output) throw new Error('AI provider returned an empty response.');
    if (mode === 'breakdown') {
      const cleaned = output.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (!Array.isArray(parsed)) throw new Error('AI returned an invalid checklist.');
      return { provider: 'Gemini', steps: parsed.slice(0, 8).map(String) };
    }
    return { provider: 'Gemini', description: output };
  }

  if (mode === 'breakdown') return { provider: 'Mock AI', steps: fallbackBreakdown(title, description) };
  return {
    provider: 'Mock AI',
    description: `${title.trim()} — ${description.trim() || 'Define the desired outcome, complete the key actions, and review the result.'} Plan the work, track progress, and verify completion against the expected outcome.`
  };
}
