# Responsibilities in This Project

## Chapter 1: Interfaces, Types, Schemas, Models, Controllers, and Actions

### Interface

An interface describes the shape of an object. It lists the property names and the value types that an object is expected to have.

Examples in this project include:

- `NewAccount`
- `ExistingAccount`
- `NewHymn`
- `ExistingHymn`
- `NewSacramentMeeting`
- `ExistingSacramentMeeting`
- `ApiResponse<TData>`

Interfaces belong in `src/lib/interfaces/`. They are exported by name so models, controllers, actions, components, utilities, and tests can import them.

An interface is needed when several parts of the application need to agree on an object shape. It is useful for documenting what fields exist, preventing missing or incorrectly typed properties, and enabling editors and TypeScript to show errors while code is being written.

Interfaces are compile-time declarations. They do not validate runtime input and they do not create database records or API responses. Their names should describe purpose and state:

- `NewX` means data being submitted to create or update X.
- `ExistingX` means data representing a persisted or already retrieved X.
- `NewXFormSubmission` means raw string data collected by an HTML form before validation.
- `XFormErrors` means validation feedback displayed by a form.
- `XProps` means configuration accepted by a React component.
- `AdminXActionResult` means the serializable success or error result returned by an admin action.

An interface differs from a type alias in purpose. For object shapes in this project, interfaces are the preferred default because they clearly describe object structure. Interfaces can also extend or reuse another interface when the new shape needs the same fields plus a few differences.

For example, `ExistingAccountWithPassword extends ExistingAccount` needs every public account field plus `passwordHash`. The extra password field is the difference.

### Type

A type defines a name for a value shape. It can represent an object shape, but it is especially useful for unions, aliases, and derived shapes.

Examples in this project include:

- `AccountRole`
- `MeetingType`

Type files belong in `src/lib/db/types/`. This folder holds database-oriented type definitions that are unions or derived names rather than main object interfaces.

A type is needed when:

- A field may only be one of a fixed set of values.
- Existing code needs a descriptive name for a simple shape.
- A shape is derived by combining or omitting properties.
- TypeScript needs to calculate a shape instead of declare a static object.

For example:

```ts
export type AccountRole = "member" | "bishopric" | "admin";
```

That type prevents an arbitrary string from being used as an account role.

By contrast:

```ts
export interface ExistingAccount {
    id: number;
    displayName: string;
    username: string;
    email: string;
    role: AccountRole;
}
```

defines the complete object shape of a stored account.

Types and interfaces do not add runtime behavior. They are checked only by TypeScript and are removed from compiled JavaScript.

### Schema

A schema is runtime validation and transformation logic. In this project, Zod schemas belong in `src/lib/db/models/schemas/`.

Schemas are needed when data enters the application from an untrusted source:

- API JSON bodies
- Server Action form data
- Database values that need parsing
- Credentials submitted to NextAuth

The schema validates required fields, types, lengths, formats, enums, and related rules. It can also transform values, such as trimming strings or converting validated string IDs into numbers.

Examples include:

- `registerAccountSchema`
- `updateProfileSchema`
- `updateAccountSchema`
- `accountSchema`
- `credentialAccountSchema`
- `HymnSchema`
- `MeetingFormSchema`

An interface and a schema describe the same data from different perspectives:

- The interface describes the TypeScript shape.
- The schema validates and transforms the runtime value.

For example, `NewAccount` describes the account fields TypeScript expects after validation. `registerAccountSchema` checks whether incoming account data actually has those fields and valid values.

Zod schemas should remain in schema files. Utility functions may call schemas, but utility files should not own the schema definitions.

Schemas are typically exported from their schema module and imported by models or controllers. Schemas are not usually placed in interface files or React components.

### Model

A model is the database access layer. Models belong in `src/lib/db/models/`.

Models are responsible for:

- Connecting to Neon or another database.
- Writing SQL queries.
- Passing data to Zod schemas.
- Hashing or preparing values before database operations.
- Returning typed database records.

Models should not decide HTTP status codes or create `Response` objects. They should focus on querying and changing database data.

Examples include:

- `getAccounts()`
- `getAccountById()`
- `createAccount()`
- `updateAccount()`
- `getAllHymns()`
- `getPaginatedMeetings()`
- `createMeeting()`
- `deleteMeeting()`

Models export functions that controllers and Server Actions import. They commonly return interfaces such as `ExistingAccount`, `ExistingHymn`, or `NewSacramentMeeting`.

Zod may be used in a model to parse or validate database input and database output, but the schema itself should stay in `src/lib/db/models/schemas/`.

### Controller

A controller contains HTTP request behavior for API routes. Controllers belong in `src/lib/db/controllers/`.

A controller is responsible for:

- Reading request JSON or route parameters.
- Returning HTTP-specific responses.
- Checking authentication or authorization.
- Calling Zod schemas for request validation.
- Calling model functions.
- Converting success and failure into a consistent API response.
- Mapping database or duplicate-key errors to status codes.

For example, an account controller validates an account request, calls `createAccount()` or `updateAccount()`, and returns an API JSON response with a status code and message.

Controllers should contain HTTP behavior, but they should not usually contain raw SQL. Raw SQL belongs in models.

Controllers export functions such as `register`, `listAccounts`, `getMeeting`, or `deleteHymnById`. Route handlers under `src/app/api/` import or delegate to those functions.

### Action

An action is a Next.js Server Action. In this project, actions belong in `src/lib/actions/` and begin with `"use server"`.

Actions are used for server-side form and UI mutations. They can:

- Read `FormData`.
- Reuse Zod schemas.
- Check authentication and authorization.
- Call database models.
- Revalidate Next.js routes.
- Redirect after a successful operation.
- Return serializable validation or result objects.

Actions should not be confused with API controllers. Controllers are HTTP request handlers for public or reusable endpoints. Server Actions are Next.js mutations called directly from components or forms.

Actions should export interfaces or action result types from `src/lib/interfaces/` when components need to understand their return shape.

Example actions include:

- `authenticate`
- `signOutAction`
- `createMeeting`
- `updateMeeting`
- `deleteMeeting`
- `updateAdminHymn`
- `deleteAdminHymn`
- `updateAdminAccount`
- `deleteAdminAccount`

### Responsibility summary

| Unit | Main responsibility | Typical location | Exported for |
|---|---|---|---|
| Interface | Compile-time object shape | `src/lib/interfaces/` | Components, models, controllers, actions, utilities, tests |
| Type | Union or derived type name | `src/lib/db/types/` | Imports that need the limited value or derived shape |
| Schema | Runtime validation and transformation | `src/lib/db/models/schemas/` | Models and request/action validation |
| Model | SQL and database operations | `src/lib/db/models/` | Controllers and Server Actions |
| Controller | HTTP and API request behavior | `src/lib/db/controllers/` | Route handlers under `src/app/api/` |
| Action | Next.js Server Action mutations | `src/lib/actions/` | Forms and client components |

## Chapter 2: The `app/api` Folder and the `lib/actions` Folder

### The `app/api` folder

The `app/api/` folder defines HTTP Route Handlers. It is the public HTTP entry point for requests made with `fetch`, REST clients, documentation tools, and browser navigation.

Route files can contain OpenAPI comments so Swagger documents the endpoint, parameters, request bodies, and responses.

Examples include:

- `src/app/api/meetings/route.ts`
- `src/app/api/meetings/[id]/route.ts`
- `src/app/api/hymns/route.ts`
- `src/app/api/hymns/[id]/route.ts`
- `src/app/api/accounts/route.ts`
- `src/app/api/accounts/[id]/route.ts`
- `src/app/api/auth/register/route.ts`

Route files should normally stay thin. Their main jobs are to export HTTP methods and delegate to controllers:

```ts
export const GET = getMeetings;
export const POST = createMeeting;
export const PUT = updateMeeting;
export const DELETE = deleteMeeting;
```

Use an API route when:

- External applications or JavaScript need an HTTP endpoint.
- The operation should work independently of a particular React component.
- Swagger or another API consumer must document the operation.
- A public or reusable JSON contract is needed.
- The browser should call `fetch()` to inspect status codes or JSON errors.

API routes require HTTP-oriented design:

- Use `Request`, route context, and `Response`.
- Validate content types and JSON bodies.
- Use status codes such as `200`, `201`, `400`, `401`, `403`, `404`, `409`, and `500`.
- Return a common envelope where the project uses `ApiResponse<TData>`.
- Return field-level errors when validation affects named inputs.
- Reuse the matching controller instead of duplicating SQL or validation.

The API folder is not the place for React hooks, HTML dialogs, form state, or page navigation. Those belong in components or pages.

### The `lib/actions` folder

The `lib/actions/` folder defines Next.js Server Actions. These functions execute on the server but can be invoked directly by forms or client components.

Server Actions belong behind `src/lib/actions/` because they can:

- Accept `FormData`.
- Use server-only authentication.
- Call database models.
- Revalidate data after mutations.
- Redirect users.
- Return serializable result objects.

Use a Server Action when:

- A Next.js form submits to a server mutation.
- The mutation is tied to a Next.js route or page.
- The component should receive typed form state or an action result.
- `useActionState` is needed for pending or field-error state.
- The operation should revalidate and refresh Next.js routes.
- A browser fetch to an API route would duplicate an already-defined server mutation.

For example, `createMeeting` and `updateMeeting` read form data, call `readMeetingForm()`, validate through Zod, call meeting models, revalidate meeting pages, and redirect. `signOutAction()` invokes NextAuth sign-out and redirects to the home page.

Admin components can call account, hymn, or meeting actions directly when they already run inside this Next.js application. The component controls the dialog and user feedback; the action controls validation, authorization, database mutation, and route revalidation.

### Main differences

| API Route | Server Action |
|---|---|
| Exposes an HTTP endpoint such as `/api/hymns/1` | Calls a server function directly from Next.js |
| Uses `Request` and `Response` | Often uses `FormData` or plain serializable arguments |
| Returns JSON and HTTP status codes | Returns action state or serializable result objects |
| Can be used by external clients | Primarily used inside the Next.js app |
| Documented with Swagger and OpenAPI comments | Not normally exposed as a public REST contract |
| Reached through `fetch()` or an HTTP client | Used through forms, `useActionState`, or bound client calls |
| Controller contains HTTP behavior | Action contains form/server mutation behavior |

Both approaches can call the same model functions. They should not duplicate database SQL or Zod schema definitions.

### How they work together

A typical API request in this project follows this path:

```text
src/app/api/... route handler
    -> src/lib/db/controllers/...
    -> Zod schema in src/lib/db/models/schemas/...
    -> SQL model in src/lib/db/models/...
    -> API response helpers
```

A typical Server Action follows this path:

```text
Next.js form or client component
    -> src/lib/actions/...
    -> Zod schema in src/lib/db/models/schemas/...
    -> SQL model in src/lib/db/models/...
    -> revalidatePath or redirect
```

Choose an API route when the operation is a reusable HTTP contract. Choose a Server Action when the operation is a Next.js form or server mutation. Keep both thin by reusing schemas and models.

## Chapter 3: Implementing a Feature from Types to an API Route or Server Action

A feature should be designed from the data outward. Start by defining the shape of the data, then decide how it enters and leaves the application, then add runtime validation, database access, HTTP or action behavior, and finally UI components.

The exact order below should be treated as a design checklist. Files should not be created just because they exist in the folder structure. Create only the shape, schema, model, controller, action, route, or component that the feature actually needs.

### 1. Define the interfaces

Start with `src/lib/interfaces/`.

Identify the interfaces needed for the feature:

- `NewX` for data submitted to create or update X.
- `ExistingX` for a persisted record or data returned to the UI.
- `NewXFormSubmission` for raw HTML form strings before validation.
- `XFormErrors` for form validation feedback.
- `XProps` for reusable React component configuration.
- `XActionResult` for the result returned by a Server Action.

Example: a meeting feature needs a complete meeting shape, a database record shape, a form submission shape, and validation feedback:

```text
NewSacramentMeeting
ExistingSacramentMeeting
NewMeetingFormSubmission
MeetingFormErrors
```

Interfaces belong here because every later layer uses the same names and properties.

Do not put Zod schemas or SQL in interface files. Interfaces define compile-time object shapes only.

### 2. Define limited types

Next, use `src/lib/db/types/` for unions or derived database-oriented type names.

Create a type when a field can only contain a known set of values or needs a shared derived name. Examples include:

- `AccountRole`
- `MeetingType`
- A union used by a database record or API response

If the value is a complete object shape, use an interface instead.

The interface should import the type when it needs that limited field:

```ts
meeting_type: MeetingType;
role: AccountRole;
```

### 3. Define API response interfaces

If the feature exposes JSON responses, add or update the response interfaces in `src/lib/interfaces/api-responses.ts`.

Define the common data envelope and endpoint-specific payloads:

- `ApiFieldError`
- `ApiResponseError`
- `ApiResponse<TData>`
- `PaginatedXData`
- `XResponse`
- `PaginatedXResponse`

These interfaces make it clear what `data`, `message`, `statusCode`, and `errors` contain when a component reads `response.json()`.

Do not create an endpoint-specific interface if `ApiResponse<TData>` and the existing data interface fully describe the response.

### 4. Define Zod schemas

Create or update runtime schemas in `src/lib/db/models/schemas/`.

The schema should reflect the external data shape entering the application:

- Account registration, profile, and admin update schemas
- Hymn create or update schema
- Meeting form schema
- Credential login schema

Each schema should validate:

- Required fields
- Field types
- String lengths
- Number ranges
- Allowed enum values
- Formats such as email or ISO date
- Strictness and unexpected fields

The schema may transform values. For example, a meeting form string ID can become a number, or hymn text can be normalized.

The schema does not belong in an interface file, utility file, component, controller, or model. Controllers and actions call the exported schema.

### 5. Implement database models

Create or update SQL functions in `src/lib/db/models/`.

A model function should:

- Receive a validated or typed input.
- Run only the SQL needed for one database operation.
- Parse database output when the project uses Zod schemas.
- Return `null` when a record cannot be found.
- Return a typed interface for successful reads or writes.

Typical model functions include:

- `getXById`
- `getXs`
- `getPaginatedXs`
- `createX`
- `updateX`
- `deleteX`

The model should not return an HTTP `Response`, decide HTTP status codes, redirect, or manipulate React form state.

One model function should generally represent one database operation rather than contain the complete HTTP or UI workflow.

### 6. Decide whether the feature uses an API route, a Server Action, or both

Before writing handlers, decide how the feature will be invoked.

Use an API route when:

- External code or a REST client needs the operation.
- Swagger should document it.
- The response needs JSON and HTTP status codes.
- The operation should remain independent of a specific React form.

Use a Server Action when:

- A Next.js form or button invokes the mutation.
- `FormData`, `useActionState`, redirect, or route revalidation is needed.
- The operation is internal to the Next.js application.

The API and action can share the same schema and model functions. They should not duplicate SQL or schema definitions.

### 7A. Add the API controller

For an API route, create or update `src/lib/db/controllers/`.

The controller should:

- Check authentication or authorization.
- Parse the request body or route parameters.
- Call `readJsonBody()` or route parsing helpers.
- Run the Zod schema.
- Call the model.
- Handle duplicate-key or database errors.
- Return `getApiResponse()` or `getErrorResponse()`.
- Map validation and database conditions to HTTP status codes.

An account controller might:

1. Read the JSON request.
2. Validate it with `updateAccountSchema`.
3. Verify the current account is an admin.
4. Call `updateAccount()`.
5. Return `200` on success or `400`, `403`, `404`, or `409` on failure.

A controller should remain focused on HTTP and authorization behavior. Raw SQL stays in models.

### 8A. Add the API route handler

For an API route, add or update `src/app/api/<feature>/route.ts` or `src/app/api/<feature>/[id]/route.ts`.

The route file should usually stay thin:

```ts
export const GET = getMeetings;
export const POST = createMeeting;
export const PUT = updateMeeting;
export const DELETE = deleteMeeting;
```

Add OpenAPI comments above exported methods so Swagger can describe:

- HTTP method
- Route parameters
- Search or filter parameters
- Request body
- Success response
- Authentication and authorization errors
- Validation, duplicate, missing-record, and server errors

The route handler delegates to the controller. It should not contain SQL or duplicated Zod validation.

### 7B. Add the Server Action

For a Next.js form or mutation, create or update `src/lib/actions/`.

The action should:

- Begin with `"use server"` in action modules.
- Check authentication or authorization.
- Read `FormData` or plain serializable arguments.
- Call a Zod schema.
- Call the model.
- Return a serializable success or error shape.
- Call `revalidatePath()` after a successful mutation.
- Call `redirect()` only when the operation intentionally moves the user to another route.

An action should not add an HTTP status code or create a `Response`. Its return shape is application state, not an API response.

For admin edit or delete controls, use interfaces such as `AdminAccountActionResult`, `AdminHymnActionResult`, or an equivalent meeting action result. The component uses `success` and `message` to display feedback.

### 8B. Add the UI component

Add or update components after the action or API contract exists.

A component should:

- Receive props typed with interfaces.
- Render the form or table.
- Read form values.
- Call a Server Action or API endpoint.
- Track pending, success, or error state when necessary.
- Use the existing loading and dialog components.
- Revalidate or refresh after a successful mutation.

Put shared object and component prop interfaces in `src/lib/interfaces/`, not inside individual component files.

For a data list:

1. A list component receives typed items.
2. A row component renders one item.
3. An options or controls component renders view, edit, and delete actions.
4. A shared table component renders repeated table structure.
5. A shared delete dialog handles confirmation and mutation feedback.

This keeps row markup out of pages and keeps mutation logic in Server Actions or API controllers.

### 9. Add loading, empty, and error states

After the main feature works, add:

- Loading skeletons with `SectionLoading`.
- Empty-record messages.
- Validation and server error messages.
- Disabled or pending states for repeated submissions.
- Accessible labels and modal dialog descriptions.
- Hover and focus styles consistent with the rest of the application.

These states are part of the feature, not optional cleanup.

### 10. Add tests

Tests should verify behavior at the layer being implemented:

- Interface and type changes should compile in `tsc`.
- Zod schemas should test invalid, valid, and transformed input.
- Models should test database query behavior or mock Neon correctly.
- Controllers should test JSON, authorization, status codes, and duplicate errors.
- Server Actions should test authentication, authorization, validation, model calls, revalidation, and redirect behavior.
- Components should test relevant user interactions and loading or error states.

Keep isolated tests mocked unless the project intentionally uses database integration tests.

### 11. Verify the complete flow

The final implementation should be checked in this order:

1. TypeScript interfaces and type unions compile.
2. Zod accepts valid input and rejects invalid input.
3. Models return the expected typed records.
4. API controllers or Server Actions enforce authorization.
5. API status codes or action result objects behave correctly.
6. Components render loading, empty, success, and error states.
7. Revalidation or refresh updates the displayed data.
8. Swagger documentation matches the API route.
9. Tests pass.
10. Lint and production build pass.

### Feature flow reference

For an API feature:

```text
Interface
  -> DB union type
  -> API response interface
  -> Zod schema
  -> Database model
  -> HTTP controller
  -> API route handler
  -> React component or external client
  -> Loading and error state
  -> Tests
```

For a Server Action feature:

```text
Interface
  -> DB union type
  -> Zod schema
  -> Database model
  -> Server Action
  -> Form or client component
  -> Loading and error state
  -> revalidatePath or redirect
  -> Tests
```