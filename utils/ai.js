import OpenAI from 'openai'

let client = null

function getClient() {
  if (!client && process.env.OPENROUTER_API_KEY) {
    client = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': process.env.SITE_URL || 'http://localhost:5000',
        'X-Title': process.env.SITE_NAME || 'AcademIQ',
      },
    })
  }
  return client
}

function getModel() {
  return process.env.OPENROUTER_MODEL || 'openrouter/free'
}

// --- Fallback responses when no API key ---
const fallbackChat = (msg) => `**Response to:** "${msg.slice(0, 50)}..."

**Core Concept**: This is a great question that touches on fundamental principles.

**Key Points**:
• Understanding the basics is essential before advancing
• Practice with real examples to solidify your knowledge
• Connect new concepts to what you already know

**Remember**: Consistent study with spaced repetition leads to long-term retention.

*Note: Set OPENROUTER_API_KEY in .env for real AI responses.*`

const fallbackSummary = (text) => ({
  title: 'Study Material Summary',
  summary: `This content covers important academic concepts. The material discusses various topics that are relevant to your studies. Key themes include theoretical foundations and practical applications.`,
  keyPoints: [
    'Understanding fundamental concepts is the foundation of learning',
    'Practice and repetition strengthen knowledge retention',
    'Connecting ideas across topics improves comprehension',
    'Regular review sessions improve long-term memory'
  ],
  concepts: ['Learning', 'Comprehension', 'Retention', 'Practice'],
  difficulty: 'Intermediate'
})

const fallbackFlashcards = (text) => [
  { question: 'What is the main topic of this material?', answer: 'The material covers key academic concepts and their applications in the field of study.' },
  { question: 'Why is understanding fundamentals important?', answer: 'Fundamentals provide the foundation for advanced learning and problem-solving.' },
  { question: 'What study technique improves retention?', answer: 'Spaced repetition, active recall, and connecting new knowledge to existing knowledge.' },
  { question: 'How should you approach complex topics?', answer: 'Break them into smaller parts, understand each component, then combine them for full comprehension.' },
]

const fallbackQuiz = (text, count) => [
  { question: 'What is the primary purpose of studying this material?', options: ['To memorize facts', 'To understand and apply concepts', 'To pass exams only', 'To impress others'], answer: 1, type: 'MCQ', explanation: 'Deep understanding allows you to apply knowledge in new situations.' },
  { question: 'Active recall is more effective than passive re-reading.', options: ['True', 'False'], answer: 0, type: 'T/F', explanation: 'Active recall forces your brain to retrieve information, strengthening memory.' },
  { question: 'Spaced repetition helps with long-term retention.', options: ['True', 'False'], answer: 0, type: 'T/F', explanation: 'Reviewing material at increasing intervals prevents forgetting.' },
  { question: 'Which method is most effective for learning?', options: ['Highlighting text', 'Re-reading notes', 'Practice testing', 'Listening to lectures'], answer: 2, type: 'MCQ', explanation: 'Practice testing (retrieval practice) is one of the most effective learning strategies.' },
].slice(0, count || 4)

function cleanJson(raw) {
  return raw.replace(/```json|```/g, '').trim()
}

// --- Real AI calls (via OpenRouter, OpenAI-compatible) ---
export async function aiChat(messages, systemPrompt) {
  const ai = getClient()
  if (!ai) return fallbackChat(messages[messages.length - 1]?.content || '')

  const response = await ai.chat.completions.create({
    model: getModel(),
    messages: [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      ...messages,
    ],
  })

  return response.choices[0].message.content
}

export async function aiSummarize(text) {
  const ai = getClient()
  if (!ai) return fallbackSummary(text)

  const response = await ai.chat.completions.create({
    model: getModel(),
    messages: [
      {
        role: 'user',
        content: `Summarize this educational content. Return ONLY valid JSON with this exact structure:

{
  "title": "topic title",
  "summary": "2-3 sentence overview",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "concepts": ["concept1", "concept2", "concept3", "concept4"],
  "difficulty": "Beginner|Intermediate|Advanced"
}

Content:
${text.slice(0, 3000)}`,
      },
    ],
  })

  try {
    const raw = cleanJson(response.choices[0].message.content)
    return JSON.parse(raw)
  } catch {
    return fallbackSummary(text)
  }
}

export async function aiGenerateFlashcards(text, count = 8) {
  const ai = getClient()
  if (!ai) return fallbackFlashcards(text)

  const response = await ai.chat.completions.create({
    model: getModel(),
    messages: [
      {
        role: 'user',
        content: `Generate ${count} flashcards from this content.

Return ONLY valid JSON array:
[
  {
    "question": "...",
    "answer": "..."
  }
]

Content:
${text.slice(0, 3000)}`,
      },
    ],
  })

  try {
    const raw = cleanJson(response.choices[0].message.content)
    return JSON.parse(raw)
  } catch {
    return fallbackFlashcards(text)
  }
}

export async function aiGenerateQuiz(text, count = 5, type = 'mixed') {
  const ai = getClient()
  if (!ai) return fallbackQuiz(text, count)

  const typeInstruction = type === 'mcq' ? 'multiple choice only' :
    type === 'tf' ? 'true/false only' : 'mix of MCQ and True/False'

  const response = await ai.chat.completions.create({
    model: getModel(),
    messages: [
      {
        role: 'user',
        content: `Generate ${count} quiz questions (${typeInstruction}) from this content.

Return ONLY valid JSON array:
[
  {
    "question": "...",
    "options": ["...", "...", "...", "..."],
    "answer": 0,
    "type": "MCQ",
    "explanation": "..."
  }
]

For True/False questions, options should be ["True", "False"] and type should be "T/F".

Content:
${text.slice(0, 3000)}`,
      },
    ],
  })

  try {
    const raw = cleanJson(response.choices[0].message.content)
    return JSON.parse(raw)
  } catch {
    return fallbackQuiz(text, count)
  }
}

export async function aiStudyPlan(topic, days, hoursPerDay) {
  return {
    plan: Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      focus: `Day ${i + 1}: ${topic}`,
      tasks: ['Study theory', 'Practice exercises', 'Review notes'],
      hours: hoursPerDay
    })),
    tips: [
      'Study consistently',
      'Take regular breaks',
      'Review previous topics daily'
    ]
  }
}

export async function aiMentorAnalysis(userData) {
  const ai = getClient()
  const prompt = `Analyze this student's performance and give personalized advice:
- XP: ${userData.xp}, Level: ${Math.floor(userData.xp / 100)}
- Quiz avg: ${userData.quizAvg}%
- Study hours this week: ${userData.studyHours}
- Files uploaded: ${userData.filesCount}
Provide encouragement and 3 specific improvement tips. Be concise and motivating.`

  if (!ai) return `Great progress! You've earned ${userData.xp} XP so far. Keep studying consistently and you'll reach the next level soon. Focus on reviewing your weak areas with flashcards, take more quizzes to test your knowledge, and try to study at least 1 hour daily for best results.`

  const response = await ai.chat.completions.create({
    model: getModel(),
    messages: [{ role: 'user', content: prompt }],
  })

  return response.choices[0].message.content
}