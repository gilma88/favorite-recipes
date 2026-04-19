# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

This repository contains a Claude Code skill for extracting recipes from YouTube videos/shorts and appending them to a shared Google Doc called "our favorite recipes".

## Skill Goal

When given a YouTube URL, the skill should:
1. Extract the recipe (title, ingredients, steps) from the video
2. Append it — with the source link — to the Google Doc "our favorite recipes"
3. Work from both desktop and mobile (via Claude.ai or Claude Code mobile)

## Google Drive Integration

The skill uses the `mcp__claude_ai_Google_Drive` MCP tools already connected to this Claude instance. The target doc is identified by name: **"our favorite recipes"** (search for it; do not hardcode an ID).

## Recipe Extraction Strategy

YouTube transcript/caption data is preferred. Fall back to video description or title parsing if transcripts are unavailable. Use the Claude model to structure the raw text into: **title**, **source link**, **ingredients list**, **preparation steps**.

## Skill File

The skill lives in `.claude/skills/` and is invoked via `/recipe <youtube-url>`.
