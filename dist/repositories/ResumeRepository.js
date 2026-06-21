"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeRepository = void 0;
const config_1 = __importDefault(require("../config"));
const mongo_1 = require("./mongo");
function getCollection() {
    return (0, mongo_1.getDb)().collection(config_1.default.mongoCollection);
}
function buildFilters(filters) {
    if (!filters || typeof filters !== 'object') {
        return {};
    }
    const match = {};
    const exprClauses = [];
    const convertToDouble = (fieldPath) => ({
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
    if (filters.minYearsExperience !== undefined && config_1.default.experienceFields.length > 0) {
        const minYears = Number(filters.minYearsExperience);
        exprClauses.push({
            $or: config_1.default.experienceFields.map((field) => ({
                $gte: [convertToDouble(`$${field}`), minYears]
            }))
        });
    }
    if (filters.minRelevantExperience !== undefined && config_1.default.relevantExperienceFields.length > 0) {
        const minRelevant = Number(filters.minRelevantExperience);
        exprClauses.push({
            $or: config_1.default.relevantExperienceFields.map((field) => ({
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
class ResumeRepository {
    static async bm25Search(query, topK, filters) {
        const collection = getCollection();
        const searchStage = {
            $search: {
                index: config_1.default.bm25IndexName,
                compound: {
                    should: [
                        {
                            text: {
                                query,
                                path: config_1.default.bm25SearchFields,
                                fuzzy: { maxEdits: 1 }
                            }
                        }
                    ]
                }
            }
        };
        const pipeline = [searchStage];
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
                email: 1,
                role: 1,
                company: 1,
                location: 1,
                skills: 1,
                text: 1,
                experienceSummary: 1
            }
        });
        return collection.aggregate(pipeline).toArray();
    }
    static async vectorSearch(queryEmbedding, topK, filters) {
        const collection = getCollection();
        const match = buildFilters(filters);
        const pipeline = [
            {
                $search: {
                    index: config_1.default.vectorIndexName,
                    knn: {
                        path: config_1.default.vectorEmbeddingField,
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
            return await collection.aggregate(pipeline).toArray();
        }
        catch (error) {
            const fallbackError = error?.message || error;
            console.warn('[ResumeRepository] vectorSearch: falling back to manual cosine similarity', fallbackError);
            // Fallback to manual cosine similarity if Atlas vector search is unavailable.
            const queryNorm = Math.sqrt(queryEmbedding.reduce((sum, value) => sum + value * value, 0));
            const queryVectorLength = queryEmbedding.length;
            const fallbackPipeline = [];
            if (Object.keys(match).length > 0) {
                fallbackPipeline.push({ $match: match });
            }
            fallbackPipeline.push({
                $addFields: {
                    similarity: {
                        $let: {
                            vars: {
                                docVector: `$${config_1.default.vectorEmbeddingField}`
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
            return collection.aggregate(fallbackPipeline).toArray();
        }
    }
}
exports.ResumeRepository = ResumeRepository;
