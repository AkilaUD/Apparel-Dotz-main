# Database scripts

EF Core migrations under `../Data/Migrations/` are the **source of truth** for the schema. The SQL
files in this folder are generated, reviewable equivalents for environments where running
`dotnet ef` is not practical (managed SQL, DBA-led change control, audit).

## Files

| File | Migration | Notes |
| --- | --- | --- |
| `0001_InitialCreate.sql` | `20260930040639_InitialCreate` | Full baseline schema, idempotent. |

## Applying

Scripts are idempotent, so re-running one is safe. Apply them in filename order:

```bash
sqlcmd -S <server> -d <database> -i 0001_InitialCreate.sql
```

Each script guards its own objects and honours `__EFMigrationsHistory`, so applying it through the
script leaves the database in the same state `dotnet ef database update` would produce.

## Regenerating after a schema change

```bash
cd ../backend
dotnet ef migrations add <Name>
dotnet ef migrations script --idempotent --output "Database\00NN_<Name>.sql"
dotnet ef database update
```

Always regenerate and commit the SQL alongside the migration. Never hand-edit either.

## Notes on this schema

- Money columns are `decimal(18,2)`.
- `Products.RowVersion` is a `rowversion` concurrency token; admin updates take an
  `If-Match`-style guard through EF's optimistic concurrency.
- `Orders.OrderNumber` is unique and is what customers quote in support requests.
- `OrderItems` snapshot `ProductName`, `VariantName`, `Sku` and `UnitPrice` so history survives
  catalog edits and deletions.
- `RefreshTokens` stores only a SHA-256 hash (`TokenHash`); the raw token is never persisted.
- Catalog rows are soft-deleted via `DeletedAt` and hidden by global query filters.
