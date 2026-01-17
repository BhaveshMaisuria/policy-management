import "dotenv/config";
import { workerData, parentPort } from "node:worker_threads";
import fs from "node:fs";
import csv from "csv-parser";

import userModel from "../models/user.model";
import policyModel from "../models/policy.model";
import lobModel from "../models/lob.model";
import carrierModel from "../models/carrier.model";
import accountModel from "../models/account.model";
import agentModel from "../models/agent.model";
import { connectWorkerDB } from "../config/mongo.worker";

const BATCH_SIZE = Number(process.env.BATCH_SIZE) || 1000;

(async () => {
  await connectWorkerDB();

  const usersMap = new Map<string, any>();
  const accountsMap = new Map<string, any>();
  const lobsSet = new Set<string>();
  const carriersSet = new Set<string>();
  const agentsSet = new Set<string>();

  const policyBuffer: any[] = [];

  const stream = fs.createReadStream(workerData.filePath).pipe(csv());

  stream.on("data", async (row) => {
    usersMap.set(row.email, {
      email: row.email,
      firstName: row.firstname,
      dob: row.dob ? new Date(row.dob) : null,
      address: row.address,
      phone: row.phone,
      state: row.state,
      zip: row.zip,
      gender: row.gender,
      userType: row.userType,
    });

    if (row.account_name) {
      accountsMap.set(`${row.account_name}_${row.email}`, {
        accountName: row.account_name,
        email: row.email,
      });
    }

    if (row.category_name) lobsSet.add(row.category_name);
    if (row.company_name) carriersSet.add(row.company_name);
    if (row.agent) agentsSet.add(row.agent);
    policyBuffer.push(row);

    if (policyBuffer.length >= BATCH_SIZE) {
      stream.pause();

      await processPolicyChunk(policyBuffer);
      policyBuffer.length = 0;

      stream.resume();
    }
  });

  stream.on("end", async () => {
    if (policyBuffer.length) {
      await processPolicyChunk(policyBuffer);
    }

    parentPort?.postMessage({ success: true });
    process.exit(0);
  });

  async function processPolicyChunk(rows: any[]) {
    const userOps = [...usersMap.values()].map((user) => ({
      updateOne: {
        filter: { email: user.email },
        update: { $set: user },
        upsert: true,
      },
    }));

    const lobOps = [...lobsSet].map((name) => ({
      updateOne: {
        filter: { category_name: name },
        update: { $set: { category_name: name } },
        upsert: true,
      },
    }));

    const carrierOps = [...carriersSet].map((name) => ({
      updateOne: {
        filter: { company_name: name },
        update: { $set: { company_name: name } },
        upsert: true,
      },
    }));

    const agentOps = [...agentsSet].map((name) => ({
      updateOne: {
        filter: { agentName: name },
        update: { $set: { agentName: name } },
        upsert: true,
      },
    }));

    await Promise.all([
      userModel.bulkWrite(userOps),
      lobModel.bulkWrite(lobOps),
      carrierModel.bulkWrite(carrierOps),
      agentModel.bulkWrite(agentOps),
    ]);

    const [users, lobs, carriers, agents] = await Promise.all([
      userModel.find({}, { email: 1 }),
      lobModel.find({}, { category_name: 1 }),
      carrierModel.find({}, { company_name: 1 }),
      agentModel.find({}, { agentName: 1 }),
    ]);

    const userIdMap = new Map(users.map((u) => [u.email, u._id]));
    const lobMap = new Map(lobs.map((l) => [l.category_name, l._id]));
    const carrierMap = new Map(carriers.map((c) => [c.company_name, c._id]));
    const agentMap = new Map(agents.map((a) => [a.agentName, a._id]));

    const accountOps = [...accountsMap.values()].map((acc) => ({
      updateOne: {
        filter: {
          accountName: acc.accountName,
          userId: userIdMap.get(acc.email),
        },
        update: {
          $set: {
            accountName: acc.accountName,
            userId: userIdMap.get(acc.email),
          },
        },
        upsert: true,
      },
    }));

    if (accountOps.length) {
      await accountModel.bulkWrite(accountOps);
    }

    const policyOps = rows.map((row) => ({
      updateOne: {
        filter: { policy_number: row.policy_number },
        update: {
          $set: {
            policy_number: row.policy_number,
            policy_start_date: new Date(row.policy_start_date),
            policy_end_date: new Date(row.policy_end_date),
            categoryId: lobMap.get(row.category_name),
            companyId: carrierMap.get(row.company_name),
            userId: userIdMap.get(row.email),
            agentId: agentMap.get(row.agent),
          },
        },
        upsert: true,
      },
    }));

    await policyModel.bulkWrite(policyOps);
  }
})();
