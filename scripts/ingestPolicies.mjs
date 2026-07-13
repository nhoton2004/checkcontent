/**
 * ingestPolicies.mjs
 * Nạp các file chính sách đã cào (docs/policy-sources/**) vào bảng
 * policy_documents của SQLite, chia thành các chunk để truy xuất sau này.
 *
 * Chạy: node scripts/ingestPolicies.mjs
 */
import db from '../db/database.js';
import { ingestPolicyFiles } from '../services/policyStore.js';

const { scanned, ingested } = ingestPolicyFiles();
console.log(`Đã quét ${scanned} file, nạp ${ingested} chunk chính sách vào DB.`);
