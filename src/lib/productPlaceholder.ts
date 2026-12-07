const accents = [
  "#FCD3D9",
  "#F9E8EC",
  "#E9A0AD",
  "#FDE0E2",
  "#F4C0C9",
  "#F7D8DE",
]

export function productImage(
  imageUrl: string | null | undefined,
  name: string,
  category = "",
  placeholder?: string,
  backgroundColor = "#FDF4F6",
  darkMode = false,
) {
  const normalizedUrl = imageUrl?.trim()

  const isLegacyDemoImage = normalizedUrl?.includes(
    "images.unsplash.com/photo-1485955900006-10f4d324d411",
  )

  return normalizedUrl && !isLegacyDemoImage
    ? normalizeDemoPlaceholderBackground(
        normalizedUrl,
        backgroundColor,
        darkMode,
      )
    : darkMode
      ? botanicalPlaceholder(backgroundColor, true)
      : (placeholder ?? productPlaceholder(name, category, backgroundColor))
}

function normalizeDemoPlaceholderBackground(
  imageUrl: string,
  backgroundColor: string,
  darkMode: boolean,
) {
  const isDemoIllustration =
    imageUrl.startsWith("data:image/svg+xml,") &&
    imageUrl.includes("M320%20340c-8-82")

  if (!isDemoIllustration) return imageUrl
  if (darkMode) return botanicalPlaceholder(backgroundColor, true)

  return imageUrl.replace(
    /%23(?:FEF7F1|FEF8F4|FEF8F6|FFF9F6|FDF1EE|FDF4F6)/gi,
    `%23${backgroundColor.replace("#", "")}`,
  )
}

export function productPlaceholder(
  name: string,
  category = "",
  backgroundColor = "#FDF4F6",
  darkMode = false,
) {
  if (darkMode) return botanicalPlaceholder(backgroundColor, true)

  const seed = `${name}${category}`
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0)

  const accent = accents[seed % accents.length]

  return `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
      <rect width="640" height="440" fill="${backgroundColor}"/>
      <circle cx="320" cy="224" r="116" fill="${accent}" opacity=".72"/>
      <path d="M320 340c-8-82 10-154 62-226-7 80-23 148-62 226Z" fill="#D66D81"/>
      <path d="M315 338c-8-70-43-126-101-168 19 70 55 126 101 168Z" fill="#E28B9B"/>
      <path d="M326 309c29-53 73-87 136-101-38 55-83 91-136 101Z" fill="#F1A9B5"/>
      <path d="M302 296c-35-46-80-72-137-73 40 46 85 71 137 73Z" fill="#D66D81" opacity=".78"/>
    </svg>
  `)}`
}

export function botanicalPlaceholder(
  backgroundColor: string,
  darkMode = false,
) {
  const leafColors = darkMode
    ? ["#B94965", "#E06C88", "#F29BB0", "#B94965"]
    : ["#D66D81", "#E28B9B", "#F1A9B5", "#D66D81"]

  return `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
      <rect width="640" height="440" fill="${backgroundColor}"/>
      <circle cx="320" cy="224" r="116" fill="${backgroundColor}"/>
      <path d="M320 340c-8-82 10-154 62-226-7 80-23 148-62 226Z" fill="${leafColors[0]}"/>
      <path d="M315 338c-8-70-43-126-101-168 19 70 55 126 101 168Z" fill="${leafColors[1]}"/>
      <path d="M326 309c29-53 73-87 136-101-38 55-83 91-136 101Z" fill="${leafColors[2]}"/>
      <path d="M302 296c-35-46-80-72-137-73 40 46 85 71 137 73Z" fill="${leafColors[3]}" opacity=".78"/>
    </svg>
  `)}`
}
