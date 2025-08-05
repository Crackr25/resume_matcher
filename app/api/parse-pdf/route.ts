import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('pdf') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'No PDF file provided' },
        { status: 400 }
      )
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'File must be a PDF' },
        { status: 400 }
      )
    }

    // Check file size (limit to 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size too large. Maximum 10MB allowed.' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Try to import and use pdf-parse with better error handling
    let extractedText = ''
    
    try {
      // Use standard pdf-parse import
      const pdfParse = await import('pdf-parse')
      const pdf = pdfParse.default
      
      const data = await pdf(buffer)
      extractedText = data.text
    } catch (pdfError) {
      console.error('pdf-parse failed, trying alternative method:', pdfError)
      
      // Fallback: Try to extract basic text information
      // This is a simple fallback that looks for text patterns in PDF
      const pdfString = buffer.toString('latin1')
      const textMatches = pdfString.match(/\(([^)]+)\)/g)
      
      if (textMatches && textMatches.length > 0) {
        extractedText = textMatches
          .map(match => match.slice(1, -1)) // Remove parentheses
          .filter(text => text.length > 2 && /[a-zA-Z]/.test(text)) // Filter meaningful text
          .join(' ')
      }
      
      if (!extractedText) {
        // Last resort: provide a helpful message
        return NextResponse.json(
          { 
            error: 'Unable to extract text from this PDF. Please try converting your PDF to text format first, or use a different PDF file.',
            suggestion: 'You can manually copy and paste your resume text into the job description field as a workaround.'
          },
          { status: 400 }
        )
      }
    }
    
    // Clean up the extracted text
    let cleanText = extractedText
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/\n\s*\n/g, '\n') // Remove empty lines
      .trim()

    if (!cleanText || cleanText.length < 10) {
      return NextResponse.json(
        { 
          error: 'Could not extract meaningful text from PDF. The PDF might be image-based, corrupted, or in an unsupported format.',
          suggestion: 'Try using a text-based PDF or manually copy your resume content.'
        },
        { status: 400 }
      )
    }

    // Limit text length to prevent memory issues
    if (cleanText.length > 50000) {
      cleanText = cleanText.substring(0, 50000) + '... (truncated)'
    }

    return NextResponse.json({
      text: cleanText,
      length: cleanText.length,
      success: true
    })

  } catch (error) {
    console.error('PDF parsing error:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to process PDF file. Please try a different PDF or contact support.',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
