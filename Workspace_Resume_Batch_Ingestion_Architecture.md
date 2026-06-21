
# Resume Batch Ingestion Architecture - Existing Workspace Resume Folder

# Overview

This architecture extends the existing ingestion pipeline into a batch-oriented resume ingestion workflow.

Requirements:

- Resumes already exist inside an existing workspace folder
- No upload APIs required
- Read resumes directly from local resume folder
- Process resumes in batches of 5 files per execution
- Store structured resumes + embeddings into MongoDB
- Validate ingestion by executing multiple batches and verifying counts

Technology:

- Node.js
- TypeScript
- Express
- MongoDB
- Mistral Embeddings

---

# EXISTING ARCHITECTURE

```text
Existing Backend

↓

npm run dev

↓

Retrieval APIs Running

↓

PORT 3000
```

---

# TARGET ARCHITECTURE

```text
Retrieval Module

+

Resume Batch Ingestion Module

↓

Single Backend Server

↓

npm run dev

↓

PORT 3000
```

---

# PHASE 1 — Project Structure

```text
src/

├── controllers/
│   └── BatchIngestionController.ts
│
├── routes/
│   └── batchRoutes.ts
│
├── services/
│   ├── BatchResumeService.ts
│   ├── BatchManagerService.ts
│   ├── ResumeParserService.ts
│   ├── EmbeddingService.ts
│   └── ValidationService.ts
│
├── repositories/
│   └── ResumeRepository.ts
│
├── config/
│   └── batchConfig.ts
│
├── utils/
│   └── fileHelper.ts
```

---

# PHASE 2 — Resume Folder Configuration

Goal:

Read resumes directly from workspace.

Folder:

```text
workspace/

└── Resumes/

    ├── resume1.pdf

    ├── resume2.pdf

    ├── resume3.pdf
```

Environment Variables:

```env
RESUME_FOLDER=./Resumes

BATCH_SIZE=5
```

---

# PHASE 3 — Batch File Discovery

Goal:

Read all files.

Flow:

```text
Resume Folder

↓

Read Files

↓

Split Files

↓

Create Batches
```

Pseudo:

```ts
const files =
 await fs.readdir(
   process.env.RESUME_FOLDER
 )
```

---

# PHASE 4 — Batch Split Logic

Batch Size:

```text
5 resumes
```

Example:

```text
22 resumes

↓

Batch 1 → 5

Batch 2 → 5

Batch 3 → 5

Batch 4 → 5

Batch 5 → 2
```

Code:

```ts
const batches =
 chunk(files,5)
```

---

# PHASE 5 — Batch Execution Workflow

```text
Resume Folder

↓

Create Batch

↓

Take 5 Files

↓

Extract Text

↓

Clean Text

↓

Parse Resume

↓

Generate Embeddings

↓

Mongo Insert

↓

Next Batch
```

---

# PHASE 6 — Batch Processing Service

File:

```text
BatchResumeService.ts
```

Method:

```ts
processBatch(
 batchFiles
)
```

Pseudo:

```ts
for(
 batch of batches
){

 await processBatch(
   batch
 )

}
```

---

# PHASE 7 — MongoDB Storage Model

Collection:

```text
resumes
```

Document:

```json
{
 "fileName":"resume1.pdf",

 "batchId":"batch-001",

 "batchSequence":1,

 "status":"SUCCESS",

 "embedding":[],

 "processedAt":"timestamp"
}
```

---

# PHASE 8 — Batch Trigger API

Endpoint:

```http
POST /v1/resume/start-batch-ingestion
```

Purpose:

```text
Trigger Folder Scan

↓

Create Batches

↓

Execute Ingestion
```

---

# PHASE 9 — Validation Strategy

Goal:

Validate all resumes successfully ingested.

Validation:

```text
Count Files In Folder

=

Count Records In Mongo
```

Example:

```text
Folder:

20 resumes

Mongo:

20 records

PASS
```

---

# PHASE 10 — Multi Batch Testing

## Scenario 1

Input:

```text
5 resumes
```

Expected:

```text
1 batch

5 records inserted
```

---

## Scenario 2

Input:

```text
12 resumes
```

Expected:

```text
3 batches

5 + 5 + 2
```

Validation:

```text
Mongo Count = 12
```

---

## Scenario 3

Input:

```text
25 resumes
```

Expected:

```text
5 batches

25 inserts
```

---

# PHASE 11 — Validation Queries

Count:

```js
db.resumes.countDocuments(
{
 batchId:"batch001"
}
)
```

Duplicate Check:

```js
db.resumes.aggregate([
{
$group:{
_id:"$fileName",
count:{
$sum:1
}
}
}
])
```

Missing Resume Validation:

```text
Folder Files

-

Mongo Files

=

Missing Files
```

---

# PHASE 12 — Logging

Example:

```json
{
 "batchId":"batch001",

 "batchSize":5,

 "processed":5,

 "failed":0,

 "durationMs":5300
}
```

---

# PHASE 13 — Error Handling

| Error | Action |
|---|---|
| Invalid PDF | Skip |
| Parsing Failure | Retry |
| Embedding Failure | Retry |
| Mongo Failure | Retry Batch |

---

# FINAL PIPELINE

```text
Resume Folder

↓

Read Files

↓

Create Batch (5)

↓

Process Batch

↓

Parse Resume

↓

Generate Embeddings

↓

MongoDB

↓

Validate Counts

↓

Batch Report
```

---

# Success Criteria

✓ Reads resumes from existing workspace folder

✓ Processes exactly 5 resumes per batch

✓ Supports multiple batches

✓ Validates complete ingestion

✓ Detects missing records

✓ Provides batch level observability
