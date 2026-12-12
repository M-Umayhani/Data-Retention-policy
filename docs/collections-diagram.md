# Collections and Relations (the project's "ER diagram")

The Data Retention and Archival Policy Management System stores everything in **3 collections** in MongoDB Atlas. This page shows each collection's fields, why it exists, and how the collections refer to each other. It is the MongoDB version of an ER diagram.

| Collection | Created by | What it holds |
|---|---|---|
| `users` | `POST /api/auth/register` | accounts: USER and ADMIN, with a hashed password |
| `retention_policies` | `POST /api/policies` (ADMIN) | one rule per category: how many days records are kept |
| `records` | `POST /api/records` (USER) | the data being retained: status, expiry date and archive date |

No sample data files are loaded. All documents are created through the API.

## Why each collection exists

Each collection answers one question the application must answer. If you removed it, something would break or become impossible.

| Collection | Why it exists (its job) | Without it | Written when | Read when |
|---|---|---|---|---|
| `users` | Knows who can log in and with which role (`USER` or `ADMIN`). Stores the password only as a bcrypt hash. | No login, no roles, no way to say who created a record or a policy. | register | login; admin report lists (owner's name and email) |
| `retention_policies` | Stores the admin's rules (category and number of days) in the database, so no retention logic is hardcoded. | The number of days would be fixed in the code, and every change would need a developer and a redeploy. | admin creates or updates a policy | every record creation; the policy list |
| `records` | The heart of the system: the thing being retained, its status (`ACTIVE` or `ARCHIVED`) and its dates. | There is nothing to retain or archive. | user creates or edits a record; the archive job sets `ARCHIVED` | every record list; every admin report; the archive job |

**Why "archived data" is not a collection of its own:** archiving only changes `status` and sets `archivedAt` on the same document. The record stays stored, and nothing has to be copied or deleted, so there is no risk of losing a record halfway through a move.

**Why "reports" are not a collection of their own:** active, archived and nearing-expiry lists are queries on `records`. They are calculated when the admin asks, so they always match the database.

## The diagram

### How to read it

- A box is a collection (UPPER CASE). Each row is `type, field name, key, note`.
- A **dashed line** means reference: a field holds the `_id` of a document in another collection. Reading the other side needs a second query or a `$lookup`.
- The symbols at the line ends are the counts: `||` exactly one, `o{` zero or more.
- Each line's label starts with its type, such as `1:M`.
- `PK` = primary key (`_id`), `FK` = holds a reference, `UK` = unique index.

![Collections and relations of the retention system: users, retention_policies, records](collections-diagram.svg)

The picture is the file `collections-diagram.svg` next to this page. Open it on its own and zoom in to read the field names.

<details>
<summary>Edit the diagram (Mermaid source)</summary>

```mermaid
erDiagram
    USERS {
        ObjectId _id PK
        string name
        string email UK "stored lowercase"
        string passwordHash "BCrypt, never returned"
        string role "USER, ADMIN"
        date createdAt
        date updatedAt
    }
    RETENTION_POLICIES {
        ObjectId _id PK
        string category UK "one policy per category"
        int retentionDays "e.g. 7, 30"
        ObjectId createdBy FK "users._id (ADMIN)"
        date createdAt
        date updatedAt
    }
    RECORDS {
        ObjectId _id PK
        string title
        string content
        string category
        ObjectId policyId FK "retention_policies._id"
        ObjectId createdBy FK "users._id (USER)"
        string status "ACTIVE, ARCHIVED"
        int retentionDays "copied from policy"
        date createdAt "server time"
        date expiresAt "createdAt + retentionDays"
        date archivedAt "null while ACTIVE"
        date updatedAt
    }
    USERS ||..o{ RECORDS : "1:M creates"
    USERS ||..o{ RETENTION_POLICIES : "1:M defines"
    RETENTION_POLICIES ||..o{ RECORDS : "1:M applies to"
```

</details>

## Every relation, one row each

Type is the cardinality, read from left to right in the "Relation" column.

| # | Relation | Type | Field | Kind | Count | Example in the data |
|---|---|---|---|---|---|---|
| 1 | users → records (creator) | 1:M | `records.createdBy` | reference (`_id` of a user) | each record has exactly 1 creator; a user has 0..many records | Ravi created Invoice 1 and Invoice 2 |
| 2 | users → retention_policies (author) | 1:M | `retention_policies.createdBy` | reference | each policy has exactly 1 admin author; an admin has 0..many policies | the admin created the FINANCE policy |
| 3 | retention_policies → records | 1:M | `records.policyId` | reference | each record follows exactly 1 policy; a policy applies to 0..many records | both invoices follow the FINANCE policy |
| 4 | policy → record (days) | 1:M, value copied | `records.retentionDays` from `retention_policies.retentionDays` | value copied at creation, no live link | one policy sets the days of many records | changing FINANCE to 45 days does not move existing records |
| 5 | policy → record (category) | 1:M, value copied | `records.category` from `retention_policies.category` | value copied (uppercase) | a record's category always matches a policy | a record with category `FINANCE` found policy `FINANCE` |
| 6 | server clock → record (expiry) | value generated | `records.expiresAt` | calculated as creation time + `retentionDays` on the server | one expiry date per record | created today with 30 days, expires 30 days later |

## 1:1, 1:M and M:M in this project

| Type | Meaning | Example here | How MongoDB stores it | In the diagram (line ends) |
|---|---|---|---|---|
| 1:1 | one A has at most one B | not used: nothing in this project needs it | would be an embedded object | `||` on one side, `o|` on the other |
| 1:M | one A has many B; each B belongs to one A | a user and the records they created | a reference on the "many" side: each record stores `createdBy` | `||` on the "one" side, `o{` on the "many" side |
| M:M | one A has many B, and one B has many A | not used: a record has exactly one creator and one policy | would need an array of ids | not drawn |

All three relations in this project are **1:M**, and every one is stored as a reference on the "many" side.

## Embed or reference: why each choice

| Data | Choice | Why |
|---|---|---|
| the record's creator | reference (`createdBy`) | a user has many records, and "my records" is a filter on this field |
| the record's policy | reference (`policyId`) | a policy applies to many records, and it can be read on its own |
| the policy's author | reference (`createdBy`) | the same reason as for records |
| `retentionDays` and `expiresAt` | copied into the record | the record keeps its own deadline even if the policy changes later, so archiving never depends on a second collection |
| archived data | same collection, `status` field | the record stays stored and no copy can be lost |

**SQL comparison.** In SQL the same design needs 3 tables (`users`, `retention_policies`, `records`) with foreign keys, and joins to show a record with its owner's name. In MongoDB the admin reports do this with `populate`, which runs the lookup for the name and email.

## Indexes

| Collection | Index | Why |
|---|---|---|
| `users` | `email` (unique) | no two accounts share an email, and login finds a user by email |
| `retention_policies` | `category` (unique) | only one policy per category |
| `records` | `{ status: 1, expiresAt: 1 }` | the archive job and the reports find expired or expiring `ACTIVE` records quickly |

## Rules that protect the data

- `expiresAt`, `retentionDays`, `policyId` and `createdBy` are `immutable` in the model, so they can't be changed after creation.
- A record is edited only while `status = ACTIVE` **and** `expiresAt` is in the future, checked in the same update query.
- There is no API that changes a record from `ARCHIVED` back to `ACTIVE`.
- `passwordHash` is excluded from queries by default (`select: false`) and removed from every JSON response.

## Check the relations yourself

Open `mongosh` (or the MongoDB extension's playground) and select your database. With Atlas and no database name in `MONGO_URI`, the data is in `test`:

```javascript
use test
```

**Follow a reference by hand (two queries):** a record, then its creator's account.

```javascript
const r = db.records.findOne({}, { createdBy: 1 })
db.users.findOne({ _id: r.createdBy }, { _id: 0, name: 1, email: 1, role: 1 })
```

Result: the name, email and role of the user who created that record, such as `{ name: 'Ravi', email: 'ravi@test.com', role: 'USER' }`.

**Follow it with `$lookup` (one query, the "join"):** each record with its policy's days.

```javascript
db.records.aggregate([
  { $lookup: { from: "retention_policies", localField: "policyId", foreignField: "_id", as: "policy" } },
  { $project: { _id: 0, title: 1, category: 1, retentionDays: 1, policyDays: { $first: "$policy.retentionDays" } } }
])
```

Result: `retentionDays` (copied into the record) next to `policyDays` (the policy's current value). They differ after an admin changes a policy.

**One-to-many, from the "one" side:** how many records each user created (users with none show 0).

```javascript
db.users.aggregate([
  { $lookup: { from: "records", localField: "_id", foreignField: "createdBy", as: "created" } },
  { $project: { _id: 0, name: 1, role: 1, records: { $size: "$created" } } },
  { $sort: { records: -1, name: 1 } }
])
```

Result: users who create records show their count. The admin shows 0, because admins do not create records.

**How many records each policy governs:**

```javascript
db.retention_policies.aggregate([
  { $lookup: { from: "records", localField: "_id", foreignField: "policyId", as: "r" } },
  { $project: { _id: 0, category: 1, retentionDays: 1, records: { $size: "$r" } } }
])
```

**Archive check:** after the archive job has run, no expired record may still be `ACTIVE`.

```javascript
db.records.countDocuments({ status: "ACTIVE", expiresAt: { $lte: new Date() } })
```

Result: `0` (or a record that expired within the last minute and is waiting for the next run).

**Integrity checks: no broken references.** Every `createdBy` and `policyId` must exist:

```javascript
db.records.aggregate([
  { $lookup: { from: "users", localField: "createdBy", foreignField: "_id", as: "u" } },
  { $lookup: { from: "retention_policies", localField: "policyId", foreignField: "_id", as: "p" } },
  { $match: { $or: [{ u: { $size: 0 } }, { p: { $size: 0 } }] } },
  { $count: "brokenLinks" }
])
```

Result: no output means there are no broken links. MongoDB does not enforce foreign keys like SQL does, so this kind of check, and careful application code, is how references stay correct. That is also why the API has no endpoint that deletes users or policies.
