import test from 'node:test';
import assert from 'node:assert/strict';
import { getChatReply, SAMPLE_QUERIES, DEFAULT_CHAT_RESPONSE } from '../lib/chat-replies.js';

const EXPECTED_SAMPLE_QUERIES = [
    "How do I prevent duplicate leads in an n8n workflow?",
    "What is the cost difference between Zapier and self-hosted n8n?",
    "How can I optimize Next.js Core Web Vitals for maximum SEO performance?",
    "What are the prerequisites for building an enterprise RevOps engine?"
];

test('SAMPLE_QUERIES matches the 4 advertised /labs/chat prompts', () => {
    assert.deepEqual(SAMPLE_QUERIES, EXPECTED_SAMPLE_QUERIES);
});

test('Sample query 1: preventing duplicate leads in n8n returns deduplication guidance', () => {
    const reply = getChatReply(EXPECTED_SAMPLE_QUERIES[0]);
    assert.match(reply, /idempotency/i);
    assert.match(reply, /Redis|Postgres|Remove Duplicates/i);
    assert.match(reply, /upsert/i);
    assert.doesNotMatch(reply, /three core services/i);
    assert.doesNotMatch(reply, /Strategy & Consulting is \$200\/hr/i);
});

test('Sample query 2: Zapier vs self-hosted n8n cost returns infrastructure comparison & ROI link', () => {
    const reply = getChatReply(EXPECTED_SAMPLE_QUERIES[1]);
    assert.match(reply, /Zapier/i);
    assert.match(reply, /self-hosted n8n/i);
    assert.match(reply, /VPS|Docker/i);
    assert.match(reply, /\/labs\/roi\//);
    assert.doesNotMatch(reply, /Automation Workflows start at \$750/i);
    assert.doesNotMatch(reply, /Strategy & Consulting is \$200\/hr/i);
});

test('Sample query 3: Next.js Core Web Vitals & SEO returns concrete performance guidance', () => {
    const reply = getChatReply(EXPECTED_SAMPLE_QUERIES[2]);
    assert.match(reply, /ISR|edge caching/i);
    assert.match(reply, /next\/image/i);
    assert.match(reply, /next\/font/i);
    assert.match(reply, /JSON-LD/i);
    assert.doesNotMatch(reply, /three core services/i);
});

test('Sample query 4: enterprise RevOps engine prerequisites returns RevOps architecture guidance', () => {
    const reply = getChatReply(EXPECTED_SAMPLE_QUERIES[3]);
    assert.match(reply, /CRM source of truth/i);
    assert.match(reply, /schema|hygiene/i);
    assert.match(reply, /lifecycle/i);
    assert.match(reply, /enrichment|routing/i);
    assert.doesNotMatch(reply, /core tech stack/i);
    assert.doesNotMatch(reply, /three core services/i);
});

test('General widget intent: agency pricing returns Alfaz service rates', () => {
    const reply = getChatReply('What is your pricing for automation workflows?');
    assert.match(reply, /\$750/);
    assert.match(reply, /\$1,500/);
    assert.match(reply, /\$200\/hr/);
});

test('General widget intent: contact and booking returns email & discovery call info', () => {
    const reply = getChatReply('How can I contact Alfaz to book a discovery call?');
    assert.match(reply, /contact@whoisalfaz\.me/);
    assert.match(reply, /30-minute discovery call/i);
});

test('General widget intent: tech stack returns core technologies', () => {
    const reply = getChatReply('What tech stack does Alfaz use?');
    assert.match(reply, /Next\.js & React/);
    assert.match(reply, /n8n & Python/);
    assert.match(reply, /Prisma/);
});

test('General widget intent: about Alfaz returns background info', () => {
    const reply = getChatReply('Who is Alfaz Mahmud Rizve?');
    assert.match(reply, /Full-Stack Automation Architect/);
    assert.match(reply, /Business Growth Consultant/);
});

test('General widget intent: services returns core offerings', () => {
    const reply = getChatReply('What services do you offer?');
    assert.match(reply, /Custom Automation Workflows/);
    assert.match(reply, /Headless Web Apps/);
    assert.match(reply, /RevOps Strategy & Consulting/);
});

test('Unknown and empty inputs return fallback without false-positive substring matches', () => {
    assert.equal(getChatReply(''), DEFAULT_CHAT_RESPONSE);
    assert.equal(getChatReply(null), DEFAULT_CHAT_RESPONSE);
    assert.equal(getChatReply('How do I bake sourdough bread?'), DEFAULT_CHAT_RESPONSE);
    assert.equal(getChatReply('What is the weather in Tokyo today?'), DEFAULT_CHAT_RESPONSE);
});

test('Self-hosted n8n retry logic routes to self-healing guidance (not cost comparison)', () => {
    const reply = getChatReply('How do I add retry logic to a self-hosted n8n workflow?');
    assert.match(reply, /Retry On Fail/i);
    assert.match(reply, /Wait Between Tries/i);
    assert.match(reply, /Error Trigger/i);
    assert.doesNotMatch(reply, /per-task billing/i);
});

test('Commercial pricing question for an enterprise RevOps engine routes to pricing', () => {
    const reply = getChatReply('What is your pricing for an enterprise RevOps engine?');
    assert.match(reply, /\$750/);
    assert.match(reply, /\$200\/hr/);
    assert.doesNotMatch(reply, /four foundational prerequisites/i);
});
