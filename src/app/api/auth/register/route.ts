import { register } from "@/lib/db/controllers/accounts-controllers";

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Accounts]
 *     summary: Register a member account
 *     description: Public. No existing account role is required. All registrations receive the member role; passwords are never returned.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AccountRegistration'
 *     responses:
 *       '201': { description: Account created. }
 *       '400': { description: Invalid JSON or account data. }
 *       '409': { description: Email or username already exists. }
 *       '415': { description: Expected application/json. }
 *       '500': { description: The account could not be created. }
 */
export const POST = register;
