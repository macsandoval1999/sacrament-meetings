import {
    getAccount,
    removeAccount,
    replaceAccount,
} from "@/lib/db/controllers/accounts-controllers";

/**
 * @openapi
 * /api/accounts/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema: { type: integer, minimum: 1 }
 *   get:
 *     tags: [Accounts]
 *     summary: View own account, or any account as bishopric or admin
 *     description: Members can view only their own account. Bishopric and admin users can view other accounts.
 *     responses:
 *       '200': { description: Account without password hash. }
 *       '400': { description: Invalid account ID. }
 *       '401': { description: Authentication required. }
 *       '403': { description: Access denied. }
 *       '404': { description: Account not found. }
 *       '500': { description: Account could not be retrieved. }
 *   put:
 *     tags: [Accounts]
 *     summary: Replace an account and its role (admin only)
 *     description: Admin access is required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AccountAdminUpdate'
 *     responses:
 *       '200': { description: Account updated. }
 *       '400': { description: Invalid account ID, JSON, or account data. }
 *       '401': { description: Authentication required. }
 *       '403': { description: Admin access required. }
 *       '404': { description: Account not found. }
 *       '409': { description: Email or username already exists. }
 *       '415': { description: Expected application/json. }
 *       '500': { description: Account could not be updated. }
 *   delete:
 *     tags: [Accounts]
 *     summary: Delete an account (admin only)
 *     description: Admin access is required.
 *     responses:
 *       '200': { description: Account deleted. }
 *       '400': { description: Invalid account ID. }
 *       '401': { description: Authentication required. }
 *       '403': { description: Admin access required. }
 *       '404': { description: Account not found. }
 *       '500': { description: Account could not be deleted. }
 */
export const GET = getAccount;
export const PUT = replaceAccount;
export const DELETE = removeAccount;
