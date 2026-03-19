export const fetchSolPrice = async (): Promise<number> => {
  try {
    const response = await fetch(
      "https://api-v3.raydium.io/mint/price?mints=So11111111111111111111111111111111111111112",
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        mode: "cors",
      },
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (data.success && data.data) {
      const price = Number.parseFloat(data.data["So11111111111111111111111111111111111111112"])
      return price
    }
    throw new Error("Invalid response format")
  } catch (error) {
    console.error("Error fetching SOL price:", error)
    return 200 // Fallback SOL price
  }
}

export const fetchLxrPrice = async (): Promise<number> => {
  try {
    const response = await fetch(
      "https://api-v3.raydium.io/mint/price?mints=EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE",
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        mode: "cors",
      },
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (data.success && data.data) {
      const price = Number.parseFloat(data.data["EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE"])
      return price
    }
    throw new Error("Invalid response format")
  } catch (error) {
    console.error("Error fetching LXR price:", error)
    return 0.032 // Fallback LXR price
  }
}
