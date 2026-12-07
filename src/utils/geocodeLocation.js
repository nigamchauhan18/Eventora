const geocodeLocation = async (location) => {
  try {
    const query = `${location}, India`;

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
    );

    if (!response.ok) {
      throw new Error("Unable to find location.");
    }

    const data = await response.json();

    if (!data.length) {
      throw new Error("Location not found.");
    }

    return {
      latitude: Number(data[0].lat),
      longitude: Number(data[0].lon),
    };
  } catch (error) {
    console.error("Geocoding Error:", error);
    throw error;
  }
};

export default geocodeLocation;
