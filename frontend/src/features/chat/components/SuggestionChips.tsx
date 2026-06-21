import React from 'react';

type Suggestion = {
  label: string;
  text: string;
};

const SUGGESTIONS: Suggestion[] = [
  { label: '🔍 Selenium QA 3 yrs', text: 'Selenium automation engineer 3 years' },
  { label: '🐍 Python ML dev', text: 'Python developer with machine learning' },
  { label: '☁️ Java AWS backend', text: 'Java backend developer AWS cloud' },
  { label: '⚡ Lead QA Cypress', text: 'Lead QA engineer with Cypress and CI/CD' },
];

type Props = {
  onSelect: (query: string) => void;
};

export default function SuggestionChips({ onSelect }: Props) {
  return (
    <div className="suggestion-chip-group">
      <div className="suggestion-label">Try a query</div>
      <div className="suggestion-chip-list">
        {SUGGESTIONS.map((suggestion) => (
          <button
            type="button"
            key={suggestion.text}
            className="suggestion-chip"
            onClick={() => onSelect(suggestion.text)}
          >
            {suggestion.label}
          </button>
        ))}
      </div>
    </div>
  );
}
