import { type NextRequest, NextResponse } from "next/server"

// Rate limiting (simple in-memory store)
const requestTimestamps = new Map<string, number[]>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const timestamps = requestTimestamps.get(ip) || []

  // Remove timestamps outside the window
  const validTimestamps = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW)

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return false
  }

  validTimestamps.push(now)
  requestTimestamps.set(ip, validTimestamps)
  return true
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const ip = request.headers.get("x-forwarded-for") || "unknown"

    // Check rate limit
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 })
    }

    // Validate API key
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      console.error("GEMINI_API_KEY not configured")
      return NextResponse.json({ error: "API configuration error" }, { status: 500 })
    }

    // Parse request body
    const body = await request.json()
    const { image } = body

    if (!image || typeof image !== "string") {
      return NextResponse.json({ error: "Invalid request: image data required" }, { status: 400 })
    }

    // Validate image is base64
    if (!image.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image format" }, { status: 400 })
    }

    // Extract base64 data
    const base64Data = image.split(",")[1]
    const mimeType = image.split(";")[0].split(":")[1]

    // Create prompt for Gemini
    const prompt = `You are a medical information assistant. Analyze this image of a medicine (strip, bottle, or tablet) and provide detailed information.

IMPORTANT INSTRUCTIONS:
1. Carefully examine all visible text on the packaging
2. Identify the medicine name accurately
3. If you cannot identify the medicine with confidence, be honest about it
4. Do NOT hallucinate or make up information
5. Provide general medical information, not specific prescriptions
6. Return ONLY valid JSON, no additional text

Return your response in this exact JSON format:
{
  "medicine_name": "Name of the medicine",
  "composition": "Active ingredients and their quantities",
  "uses": ["Primary use 1", "Primary use 2", "Primary use 3"],
  "dosage": "General dosage information (not a prescription)",
  "side_effects": ["Common side effect 1", "Common side effect 2", "Common side effect 3"],
  "warnings": ["Warning 1", "Warning 2", "Warning 3"],
  "drug_interactions": ["Interaction 1", "Interaction 2"],
  "alternatives": ["Generic/branded alternative 1", "Generic/branded alternative 2"],
  "manufacturer": "Manufacturer name if visible",
  "confidence": "high/medium/low"
}

If you cannot identify the medicine, return:
{
  "error": "Unable to identify medicine from the image. Please ensure the image is clear and shows the medicine packaging or labeling.",
  "confidence": "none"
}`

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`

    const requestBody = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        topK: 32,
        topP: 1,
        maxOutputTokens: 2048,
      },
    }

    const apiResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json()
      console.error("Gemini API error:", errorData)

      if (apiResponse.status === 429) {
        return NextResponse.json(
          {
            error: "API quota exceeded. Please check your Gemini API billing details or try again later.",
          },
          { status: 429 },
        )
      }

      return NextResponse.json(
        {
          error: "Failed to analyze the image. Please try again.",
        },
        { status: 500 },
      )
    }

    const result = await apiResponse.json()

    console.log("[v0] Gemini API response:", JSON.stringify(result, null, 2))

    const text = result.candidates?.[0]?.content?.parts?.[0]?.text

    if (!text) {
      console.log("[v0] No text in response:", result)
      return NextResponse.json(
        {
          error: "No response from the API. Please try again.",
        },
        { status: 500 },
      )
    }

    console.log("[v0] Raw text response:", text)

    // Parse JSON response
    let medicineData
    try {
      // Remove markdown code blocks if present
      const cleanedText = text.replace(/```json\n?/g, "").replace(/```\n?/g, "")
      medicineData = JSON.parse(cleanedText)

      console.log("[v0] Parsed medicine data:", medicineData)
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", text)
      return NextResponse.json(
        {
          error: "Failed to analyze the image. Please try again with a clearer image.",
        },
        { status: 500 },
      )
    }

    // Check if there was an error in identification
    if (medicineData.error) {
      return NextResponse.json({ error: medicineData.error }, { status: 400 })
    }

    // Return the medicine data
    return NextResponse.json(medicineData)
  } catch (error) {
    console.error("Error analyzing medicine:", error)

    if (error && typeof error === "object" && "status" in error) {
      const statusError = error as { status?: number }
      if (statusError.status === 429) {
        return NextResponse.json(
          {
            error: "API quota exceeded. Please check your Gemini API billing details or try again later.",
          },
          { status: 429 },
        )
      }
    }

    return NextResponse.json(
      {
        error: "An error occurred while analyzing the medicine. Please try again.",
      },
      { status: 500 },
    )
  }
}
