import { listAccounts } from "@/lib/db/controllers/accounts-controllers";
import { connection } from "next/server";

/**
 * @openapi
 * /api/accounts:
 *   get:
 *     tags: [Accounts]
 *     summary: List accounts (bishopric or admin)
 *     description: Bishopric or admin access is required.
 *     responses:
 *       '200': { description: Account list without password hashes. }
 *       '401': { description: Authentication required. }
 *       '403': { description: Bishopric or admin access required. }
 *       '500': { description: Accounts could not be retrieved. }
 */
export async function GET() {
    await connection();
    return listAccounts();
}
