import { useEffect, useRef } from 'react';
import type { CandidateProfile } from '../features/search/types';

interface CandidateModalProps {
  isOpen: boolean;
  candidate: CandidateProfile | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

function normalizeSkills(skills: string | string[] | undefined): string[] {
  if (!skills) return [];
  if (Array.isArray(skills)) return skills.filter(Boolean).map(String);
  return skills
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function CandidateModal({ isOpen, candidate, loading, error, onClose }: CandidateModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousActive = document.activeElement as HTMLElement | null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousActive?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const skills = normalizeSkills(candidate?.skills);
  const profileTitle = [candidate?.title, candidate?.company].filter(Boolean).join(' • ');

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="candidate-modal"
        onClick={(event) => event.stopPropagation()}
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="candidate-modal-header">
          <div>
            <div className="candidate-modal-label">Candidate profile</div>
            <h2 className="candidate-modal-title">{candidate?.name ?? 'Candidate details'}</h2>
            {profileTitle ? <p className="candidate-modal-subtitle">{profileTitle}</p> : null}
          </div>
          <button type="button" className="button secondary" onClick={onClose}>
            Close
          </button>
        </div>

        {loading ? (
          <div className="candidate-modal-loading">Loading candidate details…</div>
        ) : error ? (
          <div className="candidate-modal-error">{error}</div>
        ) : candidate ? (
          <div className="candidate-modal-body">
            {(candidate.email || candidate.phoneNumber || candidate.location) && (
              <section className="candidate-section">
                <div className="candidate-section-title">Contact</div>
                <div className="candidate-section-row">
                  {candidate.email && <div>Email: {candidate.email}</div>}
                  {candidate.phoneNumber && <div>Phone: {candidate.phoneNumber}</div>}
                  {candidate.location && <div>Location: {candidate.location}</div>}
                </div>
              </section>
            )}

            {skills.length > 0 && (
              <section className="candidate-section">
                <div className="candidate-section-title">Skills</div>
                <div className="candidate-skills-grid">
                  {skills.map((skill) => (
                    <span key={skill} className="candidate-skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {(candidate.experienceSummary || typeof candidate.totalExperience === 'number' || typeof candidate.relevantExperience === 'number') && (
              <section className="candidate-section">
                <div className="candidate-section-title">Experience</div>
                {candidate.experienceSummary && <p>{candidate.experienceSummary}</p>}
                {typeof candidate.totalExperience === 'number' && (
                  <p className="candidate-section-note">Total experience: {candidate.totalExperience} years</p>
                )}
                {typeof candidate.relevantExperience === 'number' && (
                  <p className="candidate-section-note">Relevant experience: {candidate.relevantExperience} years</p>
                )}
              </section>
            )}

            {candidate.text && (
              <section className="candidate-section">
                <div className="candidate-section-title">Resume text</div>
                <pre className="candidate-preformatted">{candidate.text}</pre>
              </section>
            )}
          </div>
        ) : (
          <div className="candidate-modal-empty">No candidate details are available.</div>
        )}
      </div>
    </div>
  );
}
