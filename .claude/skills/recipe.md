# Recipe Extractor Skill

Extract a recipe from a YouTube video and save it to the "our favorite recipes" Google Doc.

## Usage

```
/recipe <youtube-url>
```

## Instructions

You are helping the user save a recipe from YouTube to their shared Google Doc.

### Step 1 — Fetch video content

Use `WebFetch` on the YouTube URL provided. Try to extract:
- Video title
- Video description
- Any transcript or caption text visible in the page

Also try fetching `https://www.youtube.com/watch?v=<VIDEO_ID>` with a desktop user-agent to maximize transcript availability.

If the URL is a Shorts URL (`/shorts/`), treat it the same as a regular watch URL.

### Step 2 — Extract the recipe

Using the fetched content, identify whether a recipe is present.

**If no clear recipe is found:** Stop and warn the user:
> "I couldn't find a clear recipe in this video. The video may not contain one, or the transcript may be unavailable. Here's what I found: [brief summary]. Would you like me to save it anyway?"

**If a recipe is found**, extract ONLY:
- **Title** — the dish name (preserve original language)
- **Ingredients** — list of what's needed (preserve original language)
- **Steps** — numbered preparation steps (preserve original language)
- **Source** — the original YouTube URL

Do NOT include serving size, calories, tips, or extra commentary unless they are inseparable from a step.

### Step 3 — Find the Google Doc

Use `mcp__claude_ai_Google_Drive__search_files` with query `"our favorite recipes"` to find the target document.

If multiple results appear, pick the one whose name matches exactly or most closely.

If no doc is found, tell the user:
> "I couldn't find a Google Doc named 'our favorite recipes'. Please make sure it exists in your Google Drive and try again."

### Step 4 — Read current doc content

Use `mcp__claude_ai_Google_Drive__read_file_content` to read the existing content of the doc.

### Step 5 — Prepend the new recipe

Format the new recipe entry as:

```
---

## [Dish Title]

**Source:** [YouTube URL]

### Ingredients
- ingredient 1
- ingredient 2
...

### Steps
1. Step one
2. Step two
...

---
```

Prepend this block **before** all existing content (newest recipes appear first).

### Step 6 — Save the updated doc

Use `mcp__claude_ai_Google_Drive__create_file` or the appropriate update tool to write the new content back.

If the Drive MCP does not support in-place editing, create a new version of the file with the same name and notify the user to replace the old one.

### Step 7 — Confirm

Tell the user:
> "Recipe saved! '[Dish Title]' has been added to 'our favorite recipes'."
