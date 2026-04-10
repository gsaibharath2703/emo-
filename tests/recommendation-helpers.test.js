const test = require("node:test");
const assert = require("node:assert/strict");

const {
  buildSearchUrl,
  buildRecommendationQuery,
  pickPlayableVideo,
  supportedLanguages
} = require("../recommendation-helpers.js");

test("buildRecommendationQuery creates a Hindi query for a sad mood", () => {
  assert.equal(buildRecommendationQuery("sad", "hi"), "sad hindi songs");
});

test("buildRecommendationQuery falls back to Hindi for unknown languages", () => {
  assert.equal(buildRecommendationQuery("happy", "xx"), "happy hindi songs");
});

test("pickPlayableVideo prefers the first YouTube video id", () => {
  const video = pickPlayableVideo([
    { id: { kind: "youtube#channel", channelId: "not-a-video" } },
    { id: { kind: "youtube#video", videoId: "abc123" }, snippet: { title: "Song A" } },
    { id: { kind: "youtube#video", videoId: "xyz999" }, snippet: { title: "Song B" } }
  ]);

  assert.deepEqual(video, {
    id: "abc123",
    title: "Song A"
  });
});

test("supportedLanguages exposes Hindi as the default option", () => {
  assert.equal(supportedLanguages[0].value, "hi");
});

test("buildSearchUrl includes India and language filters", () => {
  const url = buildSearchUrl({
    apiKey: "demo-key",
    emotion: "happy",
    language: "hi"
  });

  assert.equal(url.searchParams.get("regionCode"), "IN");
  assert.equal(url.searchParams.get("relevanceLanguage"), "hi");
  assert.equal(url.searchParams.get("videoEmbeddable"), "true");
  assert.equal(url.searchParams.get("q"), "happy hindi songs");
});
