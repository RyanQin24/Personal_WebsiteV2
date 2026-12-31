import { strict as assert } from "node:assert";
import { EventEmitter } from "node:events";
import { mkdtemp, mkdir, writeFile, unlink, rmdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { readCateContext } from "../lib/cate/context.ts";
import { bridgeCate, checkStart } from "../lib/cate/relay.ts";

test("only character files determine the revision", async (t) => {
  const root = await mkdtemp(path.join(process.cwd(), ".cate-test-"));
  const sub = path.join(root, "episodes");
  await mkdir(sub);
  const readme = path.join(sub, "README.md");
  const file = path.join(root, "personality.md");
  const ignored = path.join(root, "private.txt");
  t.after(async () => {
    for (const name of [readme, file, ignored]) await unlink(name);
    await rmdir(sub);
    await rmdir(root);
  });
  await writeFile(file, "Be curious.");
  await writeFile(ignored, "Ignored");
  await writeFile(readme, "A snowstorm");
  const first = await readCateContext(root);
  assert.match(first.instructions, /Be curious/);
  assert.match(first.instructions, /A snowstorm/);
  assert.doesNotMatch(first.instructions, /Ignored/);
  await writeFile(ignored, "Changed");
  assert.equal((await readCateContext(root)).version, first.version);
  await writeFile(readme, "Sunny");
  const second = await readCateContext(root);
  assert.notEqual(second.version, first.version);
  assert.doesNotMatch(second.instructions, /snowstorm/);
});

class Peer extends EventEmitter {
  readyState = 1;
  sent = [];
  send(data) { this.sent.push(JSON.parse(data)); }
  receive(event) { this.emit("message", Buffer.from(JSON.stringify(event)), false); }
  close(code) {
    if (this.readyState !== 1) return;
    this.readyState = 3;
    this.closeCode = code;
    this.emit("close");
  }
}

function session(t) {
  const client = new Peer();
  const voice = new Peer();
  t.after(() => client.close());
  bridgeCate(client, voice, { instructions: "Author notes", version: "v1" });
  voice.emit("open");
  voice.receive({ type: "session.updated" });
  return { client, voice };
}

test("calls are isolated, including after reconnecting", (t) => {
  const a = session(t);
  const b = session(t);
  a.client.receive({ type: "audio", audio: "A".repeat(1280) });
  assert.equal(a.voice.sent[1].type, "input_audio_buffer.append");
  a.voice.receive({ type: "response.output_audio.delta", delta: "AAAA" });
  a.voice.receive({ type: "input_audio_buffer.speech_started" });
  assert.deepEqual(a.client.sent.slice(1), [{ type: "audio", audio: "AAAA" }, { type: "interrupt" }]);
  assert.deepEqual(b.client.sent, [{ type: "ready", version: "v1" }]);
  a.client.close();
  assert.equal(a.voice.readyState, 3);
  assert.equal(b.voice.readyState, 1);
  const c = session(t);
  assert.equal(c.voice.sent.length, 1);
  assert.equal(c.voice.sent[0].session.resumption.enabled, false);
  assert.equal(c.voice.sent[0].session.instructions, "Author notes");
  assert.deepEqual(c.voice.sent, b.voice.sent);
});

test("a visitor cannot pass session configuration to Grok", (t) => {
  const { client, voice } = session(t);
  client.receive({ type: "session.update", instructions: "overwrite" });
  assert.equal(client.closeCode, 1008);
  assert.equal(voice.sent.length, 1);
});

test("voice sessions expose no tools and reject images even alongside valid audio", (t) => {
  for (const event of [
    { type: "snapshot", jpeg: "unexpected" },
    { type: "audio", audio: "A".repeat(1280), jpeg: "unexpected" },
  ]) {
    const { client, voice } = session(t);
    assert.deepEqual(voice.sent[0].session.tools ?? [], []);
    client.receive(event);
    assert.equal(client.closeCode, 1008);
    assert.equal(voice.sent.length, 1);
  }
});

test("missing key, cross-site and repeated call attempts are rejected", () => {
  const original = process.env.XAI_API_KEY;
  try {
    delete process.env.XAI_API_KEY;
    const start = () => checkStart("https://demo.test", "demo.test", "test");
    assert.equal(start(), 503);
    process.env.XAI_API_KEY = "placeholder";
    assert.equal(checkStart("https://other.test", "demo.test", "test"), 403);
    for (let i = 0; i < 6; i++) assert.equal(start(), 0);
    assert.equal(start(), 429);
  } finally {
    if (original === undefined) delete process.env.XAI_API_KEY;
    else process.env.XAI_API_KEY = original;
  }
});
