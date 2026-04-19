# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

Save recipes from YouTube videos/shorts to a shared Google Doc called "our favorite recipes".

## How to Add a Recipe

When the user shares a YouTube URL and asks to save it:

1. **Get the transcript** by running:
   ```
   node get-transcript.mjs <youtube-url>
   ```
   - Exit code 0 = transcript text on stdout
   - Exit code 2 = `TRANSCRIPT_UNAVAILABLE` — warn the user and stop

2. **Extract the recipe** from the transcript. Pull out only:
   - Dish title (preserve original language)
   - Ingredients list
   - Preparation steps

3. **Find the Google Doc** using `mcp__claude_ai_Google_Drive__search_files` with query `title = 'our favorite recipes'`.
   The doc ID is `1PqNbxXtYknWtl0qhtaxWojW0jcZ75I3NrkIcwDXqAr4` (verify it still exists first).

4. **Read current content** using `mcp__claude_ai_Google_Drive__read_file_content`.

5. **Prepend** the new recipe in this format (newest first):
   ```
   ---

   ## [Dish Title]

   **מקור / Source:** [YouTube URL]

   ### מצרכים / Ingredients
   - ...

   ### הכנה / Steps
   1. ...

   ---
   ```
   Then write back the full updated content via `mcp__claude_ai_Google_Drive__create_file` (overwrite same title — Drive MCP creates a new version).

6. Confirm to the user: "Recipe saved! '[title]' added to 'our favorite recipes'."

## Key File

- `get-transcript.mjs` — fetches YouTube captions via the InnerTube API. No external dependencies. Uses Node.js built-in `fetch`.

## Limitations

- Videos without auto-captions or manual subtitles will fail at step 1.
- The Google Drive MCP can only create files, not edit in place — updating the doc means reading → prepending → overwriting.
