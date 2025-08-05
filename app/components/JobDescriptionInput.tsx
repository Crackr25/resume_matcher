'use client'

interface JobDescriptionInputProps {
  value: string
  onChange: (value: string) => void
}

export default function JobDescriptionInput({ value, onChange }: JobDescriptionInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  return (
    <div className="w-full">
      <textarea
        value={value}
        onChange={handleChange}
        placeholder="Paste the job description here...

Example:
We are looking for a Senior Software Engineer with 5+ years of experience in React, Node.js, and TypeScript. The ideal candidate should have experience with cloud platforms (AWS/Azure), database design, and agile methodologies. Strong communication skills and leadership experience are preferred."
        className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-lg
                   bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                   placeholder-gray-500 dark:placeholder-gray-400
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   resize-vertical min-h-[200px] max-h-[400px]"
        rows={10}
      />
      
      {/* Character count */}
      <div className="flex justify-between items-center mt-2 text-sm text-gray-500 dark:text-gray-400">
        <span>
          {value.length > 0 && `${value.length} characters`}
        </span>
        <span>
          {value.length === 0 ? 'Enter job description to get started' : 
           value.length < 100 ? 'Add more details for better analysis' :
           'Good! Detailed job description provided'}
        </span>
      </div>
      
      {/* Tips */}
      {value.length === 0 && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
          <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
            💡 Tips for better analysis:
          </h4>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Include required skills and technologies</li>
            <li>• Mention years of experience needed</li>
            <li>• Add information about company culture</li>
            <li>• Include any specific qualifications or certifications</li>
          </ul>
        </div>
      )}
    </div>
  )
}
