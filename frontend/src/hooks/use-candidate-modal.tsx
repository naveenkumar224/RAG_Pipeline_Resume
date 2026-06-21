import { useCallback, useState } from 'react';
import { fetchCandidateProfile } from '../features/search/services/candidateApi';
import type { CandidateProfile } from '../features/search/types';

export function useCandidateModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCandidateModal = useCallback(async (id: string) => {
    setIsOpen(true);
    setLoading(true);
    setError(null);
    setCandidate(null);

    try {
      const profile = await fetchCandidateProfile(id);
      setCandidate(profile);
    } catch (err: any) {
      setError(err?.message || 'Failed to load candidate profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setCandidate(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    isOpen,
    candidate,
    loading,
    error,
    openCandidateModal,
    closeModal
  };
}
