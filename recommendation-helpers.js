(function (globalScope) {
  const supportedLanguages = [
    { value: "hi", label: "Hindi", queryLabel: "hindi" },
    { value: "pa", label: "Punjabi", queryLabel: "punjabi" },
    { value: "ta", label: "Tamil", queryLabel: "tamil" },
    { value: "te", label: "Telugu", queryLabel: "telugu" },
    { value: "bn", label: "Bengali", queryLabel: "bengali" },
    { value: "ml", label: "Malayalam", queryLabel: "malayalam" },
    { value: "kn", label: "Kannada", queryLabel: "kannada" }
  ];

  const languageMap = Object.fromEntries(
    supportedLanguages.map((language) => [language.value, language])
  );

  function getLanguage(language) {
    return languageMap[language] ?? languageMap.hi;
  }

  function buildRecommendationQuery(emotion, language) {
    const normalizedEmotion = emotion || "happy";
    const languageOption = getLanguage(language);

    return `${normalizedEmotion} ${languageOption.queryLabel} songs`;
  }

  function buildSearchUrl({ apiKey, emotion, language, maxResults = 5 }) {
    const url = new URL("https://www.googleapis.com/youtube/v3/search");

    url.searchParams.set("part", "snippet");
    url.searchParams.set("type", "video");
    url.searchParams.set("videoEmbeddable", "true");
    url.searchParams.set("maxResults", String(maxResults));
    url.searchParams.set("regionCode", "IN");
    url.searchParams.set("relevanceLanguage", getLanguage(language).value);
    url.searchParams.set("q", buildRecommendationQuery(emotion, language));
    url.searchParams.set("key", apiKey);

    return url;
  }

  function pickPlayableVideo(items) {
    if (!Array.isArray(items)) {
      return null;
    }

    const match = items.find((item) => item?.id?.kind === "youtube#video" && item?.id?.videoId);

    if (!match) {
      return null;
    }

    return {
      id: match.id.videoId,
      title: match.snippet?.title ?? "Recommended song"
    };
  }

  const exported = {
    buildRecommendationQuery,
    buildSearchUrl,
    pickPlayableVideo,
    supportedLanguages
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  }

  globalScope.EmoMusic = exported;
})(typeof window !== "undefined" ? window : globalThis);
