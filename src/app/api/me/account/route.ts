import { getMe, updateMe } from "@/lib/db/controllers/accounts-controllers";
import { connection } from "next/server";

/**
 * @openapi
 * /api/me/account:
 *   get:
 *     tags: [Accounts]
 *     summary: View the signed-in account
 *     description: Requires a signed-in member, bishopric, or admin account.
 *     responses:
 *       '200': { description: Account without password hash. }
 *       '401': { description: Authentication required. }
 *       '500': { description: Account could not be retrieved. }
 *   put:
 *     tags: [Accounts]
 *     summary: Update the signed-in account without changing its role
 *     description: Requires a signed-in member, bishopric, or admin account.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AccountUpdate'
 *     responses:
 *       '200': { description: Account updated. }
 *       '400': { description: Invalid JSON or account data. }
 *       '401': { description: Authentication required. }
 *       '403': { description: Role changes are not allowed here. }
 *       '404': { description: Account no longer exists. }
 *       '409': { description: Email or username already exists. }
 *       '415': { description: Expected application/json. }
 *       '500': { description: Account could not be updated. }
 */
export async function GET() {
    await connection();
    return getMe();
}
export const PUT = updateMe;
