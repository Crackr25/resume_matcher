# Resume Builder - AI-Powered Resume Analysis

A modern Next.js application that analyzes resumes against job descriptions using AI to provide match scores, improvement suggestions, and personalized cover letters.

## Features

- 📄 **PDF Resume Upload**: Drag & drop or click to upload PDF resumes
- 🤖 **AI Analysis**: Powered by OpenRouter API for intelligent resume analysis
- 📊 **Match Score**: Get a 0-100 compatibility score between your resume and job description
- 💡 **Improvement Suggestions**: Receive actionable recommendations to enhance your resume
- 📝 **Cover Letter Generation**: Get personalized cover letters tailored to specific job postings
- 🎨 **Modern UI**: Beautiful, responsive design with dark mode support

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **PDF Processing**: pdf-parse for server-side text extraction
- **AI Integration**: OpenRouter API (Claude 3.5 Sonnet)
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenRouter API key ([Get one here](https://openrouter.ai/keys))

### Installation

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your OpenRouter API key:
   ```
   OPENROUTER_API_KEY=your_actual_api_key_here
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Upload Resume**: Drag and drop or click to upload a PDF resume
2. **Enter Job Description**: Paste the job posting details in the text area
3. **Analyze**: Click "Analyze Resume" to get AI-powered insights
4. **Review Results**: 
   - View your match score (0-100%)
   - Read personalized improvement suggestions
   - Copy the generated cover letter

## Project Structure

```
resume-builder/
├── app/
│   ├── api/
│   │   ├── analyze/          # AI analysis endpoint
│   │   └── parse-pdf/        # PDF text extraction endpoint
│   ├── components/
│   │   ├── PDFUpload.tsx     # File upload component
│   │   ├── JobDescriptionInput.tsx
│   │   └── AnalysisResults.tsx
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page
├── .env.local.example        # Environment variables template
├── package.json
├── tailwind.config.js
└── README.md
```

## API Endpoints

### POST `/api/parse-pdf`
Extracts text from uploaded PDF files.

**Request**: FormData with PDF file
**Response**: 
```json
{
  "text": "extracted text content",
  "pages": 2,
  "info": { /* PDF metadata */ }
}
```

### POST `/api/analyze`
Analyzes resume against job description using AI.

**Request**:
```json
{
  "resumeText": "resume content",
  "jobDescription": "job posting details"
}
```

**Response**:
```json
{
  "matchScore": 85,
  "suggestions": ["suggestion 1", "suggestion 2"],
  "coverLetter": "personalized cover letter content"
}
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENROUTER_API_KEY` | Your OpenRouter API key for AI analysis | Yes |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
