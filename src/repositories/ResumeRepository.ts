import { Collection, Document, ObjectId } from 'mongodb';
import config from '../config';
import { getDb } from './mongo';

export interface ResumeDocument extends Document {
  name?: string;
  email?: string;
  role?: string;
  company?: string;
  location?: string;
  skills?: string | string[];
  text?: string;
  experienceSummary?: string;
  total_Experience?: number;
  relevant_Experience?: number;
}

export interface BM25SearchResult {
  _id: unknown;
  score: number;
  name?: string;
  email?: string;
  role?: string;
  company?: string;
  location?: string;
  skills?: string | string[];
  text?: string;
  experienceSummary?: string;
}

function getCollection(): Collection<ResumeDocument> {
  return getDb().collection<ResumeDocument>(config.mongoCollection);
}

function buildFilters(filters?: Record<string, unknown>) {
  if (!filters || typeof filters !== 'object') {
    return {};
  }

  const match: Record<string, unknown> = {};
  const exprClauses: Record<string, unknown>[] = [];

  const convertToDouble = (fieldPath: string) => ({
    $convert: {
      input: fieldPath,
      to: 'double',
      onError: 0,
      onNull: 0
    }
  });

  // Only apply experience filters when there are configured experience fields
  // available in the dataset. If the current collection does not contain any
  // experience-related metadata, these filters are intentionally skipped so
  // they do not falsely exclude all results.
  if (filters.minYearsExperience !== undefined && config.experienceFields.length > 0) {
    const minYears = Number(filters.minYearsExperience);
    exprClauses.push({
      $or: config.experienceFields.map((field) => ({
        $gte: [convertToDouble(`$${field}`), minYears]
      }))
    });
  }

  if (filters.minRelevantExperience !== undefined && config.relevantExperienceFields.length > 0) {
    const minRelevant = Number(filters.minRelevantExperience);
    exprClauses.push({
      $or: config.relevantExperienceFields.map((field) => ({
        $gte: [convertToDouble(`$${field}`), minRelevant]
      }))
    });
  }

  for (const [key, value] of Object.entries(filters)) {
    if (['minYearsExperience', 'minRelevantExperience'].includes(key)) {
      continue;
    }

    if (value === undefined || value === null) {
      continue;
    }

    match[key] = value;
  }

  if (exprClauses.length > 0) {
    match.$expr = exprClauses.length === 1 ? exprClauses[0] : { $and: exprClauses };
  }

  return match;
}

export class ResumeRepository {
  public static async bm25Search(query: string, topK: number, filters?: Record<string, unknown>): Promise<BM25SearchResult[]> {
    const collection = getCollection();
    const searchStage: Record<string, unknown> = {
      $search: {
        index: config.bm25IndexName,
        compound: {
          should: [
            {
              text: {
                query,
                path: config.bm25SearchFields,
                fuzzy: { maxEdits: 1 }
              }
            }
          ]
        }
      }
    };

    const pipeline: Record<string, unknown>[] = [searchStage];
    const match = buildFilters(filters);

    if (Object.keys(match).length > 0) {
      pipeline.push({ $match: match });
    }

    pipeline.push({
      $addFields: {
        score: { $meta: 'searchScore' }
      }
    });

    pipeline.push({ $limit: topK });
    pipeline.push({
      $project: {
        score: 1,
        name: 1,
        email:1,
        role:1,
        company:1,
        location:1,
        skills:1,
        text:1,
        experienceSummary:1
      }
    });

    return collection.aggregate<BM25SearchResult>(pipeline).toArray();
  }

  public static async vectorSearch(queryEmbedding: number[], topK: number, filters?: Record<string, unknown>): Promise<BM25SearchResult[]> {
    const collection = getCollection();
    const match = buildFilters(filters);
    const pipeline: Record<string, unknown>[] = [
      {
        $search: {
          index: config.vectorIndexName,
          knn: {
            path: config.vectorEmbeddingField,
            queryVector: queryEmbedding,
            k: topK
          }
        }
      }
    ];

    if (Object.keys(match).length > 0) {
      pipeline.push({ $match: match });
    }

    pipeline.push({
      $addFields: {
        score: { $meta: 'searchScore' }
      }
    });

    pipeline.push({ $limit: topK });
    pipeline.push({
      $project: {
        score: 1,
        name: 1,
        email: 1,
        role: 1,
        company: 1,
        location: 1,
        skills: 1,
        text: 1,
        experienceSummary: 1
      }
    });

    try {
      console.log('[ResumeRepository] vectorSearch: using Atlas vector search');
      return await collection.aggregate<BM25SearchResult>(pipeline).toArray();
    } catch (error) {
      const fallbackError = (error as Error)?.message || error;
      console.warn('[ResumeRepository] vectorSearch: falling back to manual cosine similarity', fallbackError);
      // Fallback to manual cosine similarity if Atlas vector search is unavailable.
      const queryNorm = Math.sqrt(queryEmbedding.reduce((sum, value) => sum + value * value, 0));
      const queryVectorLength = queryEmbedding.length;
      const fallbackPipeline: Record<string, unknown>[] = [];

      if (Object.keys(match).length > 0) {
        fallbackPipeline.push({ $match: match });
      }

      fallbackPipeline.push({
        $addFields: {
          similarity: {
            $let: {
              vars: {
                docVector: `$${config.vectorEmbeddingField}`
              },
              in: {
                $cond: [
                  { $or: [{ $eq: ['$$docVector', null] }, { $eq: ['$$docVector', []] }] },
                  0,
                  {
                    $let: {
                      vars: {
                        indices: { $range: [0, { $min: [{ $size: '$$docVector' }, queryVectorLength] }] },
                        docNorm: {
                          $sqrt: {
                            $reduce: {
                              input: '$$docVector',
                              initialValue: 0,
                              in: {
                                $add: ['$$value', { $multiply: ['$$this', '$$this'] }]
                              }
                            }
                          }
                        }
                      },
                      in: {
                        $cond: [
                          { $eq: ['$$docNorm', 0] },
                          0,
                          {
                            $let: {
                              vars: {
                                dotProduct: {
                                  $reduce: {
                                    input: '$$indices',
                                    initialValue: 0,
                                    in: {
                                      $add: [
                                        '$$value',
                                        {
                                          $multiply: [
                                            { $arrayElemAt: ['$$docVector', '$$this'] },
                                            { $arrayElemAt: [queryEmbedding, '$$this'] }
                                          ]
                                        }
                                      ]
                                    }
                                  }
                                }
                              },
                              in: {
                                $divide: ['$$dotProduct', { $multiply: ['$$docNorm', queryNorm] }]
                              }
                            }
                          }
                        ]
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      });

      fallbackPipeline.push({ $sort: { similarity: -1 } });
      fallbackPipeline.push({ $limit: topK });
      fallbackPipeline.push({
        $project: {
          score: '$similarity',
          name: 1,
          email: 1,
          role: 1,
          company: 1,
          location: 1,
          skills: 1,
          text: 1,
          experienceSummary: 1
        }
      });

      return collection.aggregate<BM25SearchResult>(fallbackPipeline).toArray();
    }
  }

  public static async findById(id: string): Promise<ResumeDocument | null> {
    const collection = getCollection();
    const candidateQueries: Array<Record<string, unknown>> = [{ _id: id }];

    if (ObjectId.isValid(id)) {
      candidateQueries.unshift({ _id: new ObjectId(id) });
    }

    for (const query of candidateQueries) {
      const candidate = await collection.findOne(query as any);
      if (candidate) {
        return candidate;
      }
    }

    return null;
  }
}
