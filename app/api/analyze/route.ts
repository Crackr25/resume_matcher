import { NextRequest, NextResponse } from 'next/server'

// Helper function to extract data from AI response when JSON parsing fails
function extractDataFromText(text: string): { matchScore: number; suggestions: string[]; coverLetter: string } | null {
  try {
    // Try to extract match score
    const scoreMatch = text.match(/(?:match\s*score|score)[:\s]*([0-9]+)/i)
    const matchScore = scoreMatch ? parseInt(scoreMatch[1]) : 50

    // Try to extract suggestions
    const suggestionsSection = text.match(/suggestions?[:\s]*([\s\S]*?)(?:cover\s*letter|$)/i)
    let suggestions: string[] = []
    if (suggestionsSection) {
      suggestions = suggestionsSection[1]
        .split(/\n|\d+\.|[-•]/) // Split by newlines, numbers, or bullet points
        .map(s => s.trim())
        .filter(s => s.length > 10) // Filter out short/empty strings
        .slice(0, 5) // Limit to 5 suggestions
    }
    
    if (suggestions.length === 0) {
      suggestions = [
        'Consider adding more relevant keywords from the job description',
        'Highlight specific achievements with quantifiable results',
        'Tailor your experience section to match job requirements'
      ]
    }

    // Try to extract cover letter
    const coverLetterMatch = text.match(/cover\s*letter[:\s]*([\s\S]*?)$/i)
    let coverLetter = coverLetterMatch ? coverLetterMatch[1].trim() : ''
    
    if (!coverLetter || coverLetter.length < 50) {
      coverLetter = `Dear Hiring Manager,\n\nI am writing to express my interest in this position. Based on my background and experience, I believe I would be a valuable addition to your team.\n\nThank you for your consideration.\n\nBest regards`
    }

    return {
      matchScore: Math.max(0, Math.min(100, matchScore)),
      suggestions,
      coverLetter
    }
  } catch (error) {
    console.error('Error extracting data from text:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { resumeText, jobDescription } = await request.json()

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: 'Resume text and job description are required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key not configured' },
        { status: 500 }
      )
    }

    // Prepare the prompt for OpenRouter API
    const prompt = `You are an expert resume analyst and career coach. Analyze the following resume against the job description and provide:

1. A match score (0-100) based on how well the resume fits the job requirements
2. Specific resume improvement suggestions (3-5 actionable items)
3. A personalized cover letter tailored to this specific job

Resume:
${resumeText}

Job Description:
${jobDescription}

Please respond in the following JSON format:
{
  "matchScore": <number between 0-100>,
  "suggestions": [
    "<specific improvement suggestion 1>",
    "<specific improvement suggestion 2>",
    "<specific improvement suggestion 3>"
  ],
  "coverLetter": "<personalized cover letter as a single string with proper paragraph breaks using \\n>"
}

Focus on:
- Skills alignment
- Experience relevance
- Keywords matching
- Missing qualifications
- Strengths to highlight
- Areas for improvement

Make the cover letter professional, engaging, and specifically tailored to both the resume content and job requirements.`

    // Call OpenRouter API
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'Resume Builder App'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('OpenRouter API error:', errorData)
      return NextResponse.json(
        { error: 'Failed to analyze resume with AI service' },
        { status: 500 }
      )
    }

    const data = await response.json()
    const aiResponse = data.choices[0]?.message?.content

    if (!aiResponse) {
      return NextResponse.json(
        { error: 'No response from AI service' },
        { status: 500 }
      )
    }

    // Parse the AI response as JSON with improved error handling
    let analysisResult
    try {
      // Clean the AI response to handle common JSON formatting issues
      let cleanResponse = aiResponse.trim()
      
      // Remove any markdown code block formatting if present
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/```json\s*/, '').replace(/```\s*$/, '')
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/```\s*/, '').replace(/```\s*$/, '')
      }
      
      // Try to find JSON content if it's wrapped in other text
      const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleanResponse = jsonMatch[0]
      }
      
      analysisResult = JSON.parse(cleanResponse)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      console.error('AI Response was:', aiResponse)
      
      // Fallback: try to extract information manually if JSON parsing fails
      try {
        const fallbackResult = extractDataFromText(aiResponse)
        if (fallbackResult) {
          analysisResult = fallbackResult
        } else {
          return NextResponse.json(
            { 
              error: 'Unable to parse AI response. Please try again.',
              details: 'The AI service returned an unexpected format'
            },
            { status: 500 }
          )
        }
      } catch (fallbackError) {
        return NextResponse.json(
          { 
            error: 'Invalid response format from AI service',
            details: 'Could not extract meaningful data from AI response'
          },
          { status: 500 }
        )
      }
    }

    // Validate the response structure
    if (typeof analysisResult.matchScore !== 'number' || 
        !Array.isArray(analysisResult.suggestions) || 
        typeof analysisResult.coverLetter !== 'string') {
      return NextResponse.json(
        { error: 'Invalid analysis result format' },
        { status: 500 }
      )
    }

    // Ensure match score is within valid range
    analysisResult.matchScore = Math.max(0, Math.min(100, analysisResult.matchScore))

    return NextResponse.json(analysisResult)

  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Internal server error during analysis' },
      { status: 500 }
    )
  }
}
