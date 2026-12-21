/**
 * scripts/pod-env.mjs
 *
 * Runs a command with Pod's settings in its environment, read from Azure with the Azure CLI you are
 * logged in to. Keys stay in memory: never printed, never written to a file.
 *   node scripts/pod-env.mjs npm run dev          the site with the real Pod
 *   node scripts/pod-env.mjs npm run pod:index    rebuild the archive
 * POD_GROUP picks the resource group (default rg-pod-dev): the first OpenAI account and the first
 * storage account in it are used.
 */
import { execSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const group = process.env.POD_GROUP ?? 'rg-pod-dev';
if (!/^[\w.()-]+$/.test(group)) throw new Error('POD_GROUP is not a resource group name');
const az = (args) => execSync(`az ${args} -o tsv`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

const account = az(`cognitiveservices account list -g ${group} --query "[0].name"`);
const storage = az(`storage account list -g ${group} --query "[0].name"`);
const storageKey = az(`storage account keys list -g ${group} -n ${storage} --query "[0].value"`);
const expiry = new Date(Date.now() + 24 * 3600_000).toISOString().slice(0, 16) + 'Z';
const login = `--account-name ${storage} --account-key "${storageKey}"`;
az(`storage table create -n pod ${login}`);
const token = az(`storage table generate-sas -n pod --permissions rau --expiry ${expiry} --https-only ${login}`);

const env = {
  ...process.env,
  AZURE_OPENAI_ENDPOINT: `https://${account}.openai.azure.com`,
  AZURE_OPENAI_KEY: az(`cognitiveservices account keys list -g ${group} -n ${account} --query key1`),
  POD_CHAT_DEPLOYMENT: 'pod-chat-mini',
  POD_EMBED_DEPLOYMENT: 'pod-embed',
  POD_TABLE_URL: `https://${storage}.table.core.windows.net/pod?${token}`,
  POD_SECRET: process.env.POD_SECRET ?? randomBytes(32).toString('hex'),
};
const [command, ...args] = process.argv.slice(2);
spawn(command, args, { stdio: 'inherit', env, shell: true }).on('exit', (code) => process.exit(code ?? 1));
