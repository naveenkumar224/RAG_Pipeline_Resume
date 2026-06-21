import { Router, Request, Response } from 'express';
import { ResumeRepository } from '../repositories/ResumeRepository';

const router = Router();

router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({
      ok: false,
      error: 'invalid_id',
      message: 'Candidate id is required.',
      meta: { requestId: req.requestId }
    });
  }

  try {
    const candidate = await ResumeRepository.findById(id);

    if (!candidate) {
      return res.status(404).json({
        ok: false,
        error: 'candidate_not_found',
        message: `Candidate with id ${id} was not found.`,
        meta: { requestId: req.requestId }
      });
    }

    return res.json({
      ok: true,
      candidate: {
        id: String(candidate._id ?? id),
        name: candidate.name ?? '',
        title: candidate.role ?? '',
        company: candidate.company ?? '',
        email: candidate.email ?? '',
        phoneNumber: candidate.email ?? '',
        location: candidate.location ?? '',
        skills: candidate.skills ?? [],
        experienceSummary: candidate.experienceSummary ?? '',
        totalExperience: typeof candidate.total_Experience === 'number' ? candidate.total_Experience : undefined,
        relevantExperience: typeof candidate.relevant_Experience === 'number' ? candidate.relevant_Experience : undefined,
        text: candidate.text ?? ''
      },
      meta: { requestId: req.requestId }
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: 'candidate_fetch_failed',
      message: error?.message || 'Failed to fetch candidate profile.',
      meta: { requestId: req.requestId }
    });
  }
});

export default router;
