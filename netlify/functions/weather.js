const json = (statusCode, body, maxAge = 0) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": maxAge ? `public, max-age=${maxAge}` : "no-store",
  },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  const key = process.env.OPENWEATHER_KEY;
  if (!key) {
    return json(500, { message: "The server is missing OPENWEATHER_KEY." });
  }

  const city = ((event.queryStringParameters || {}).city || "").trim();
  if (!city || city.length > 80) {
    return json(400, { message: "Enter a city name." });
  }

  try {
    const url =
      "https://api.openweathermap.org/data/2.5/weather" +
      `?q=${encodeURIComponent(city)}` +
      `&appid=${encodeURIComponent(key)}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();

    if (res.ok) return json(200, data, 600);
    if (res.status === 404) return json(404, { message: "City not found." });
    if (res.status === 429) return json(429, { message: "Too many requests." });
    return json(502, { message: "Weather service error." });
  } catch (err) {
    return json(502, { message: "Could not reach the weather service." });
  }
};