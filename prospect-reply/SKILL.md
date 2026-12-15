---
name: prospect-reply
description: Draft Dave's reply to a prospect message (LinkedIn, email, text) from the Notion Messaging Library, then log the version he actually sends. Use when Dave shares a new LinkedIn/email response from a prospect, says "new LI response", "help me reply", "draft a response", or invokes /prospect-reply. When he then pastes back his final wording, log it.
---

# /prospect-reply: draft a prospect reply, then log what Dave sent

Two moments, one skill:
1. **Draft:** Dave shows a prospect's message (often a screenshot of the LinkedIn chat + profile).
2. **Log:** Dave pastes back his final wording, usually with no other words. That paste means "this is what I sent": log it without asking.

## Sources

- Notion page "Messaging / Comms Library": https://app.notion.com/p/42dd29c34d6480a4b6aeca206aec8bb1. The top section, "How Dave writes to prospects", is the style guide.
- Database "Prospect Replies": `collection://42dd29c3-4d64-8178-8984-000b9b42864f`. The rows are real sent replies only.
- Product claims: `/Users/davidsonders/ro-bot/shared/product-facts.md` (also see the brand rules in `shared/brand.md`).

## 1. Draft

1. Fetch the library page (style guide) and query the database in rows mode (limit 100). The result is large, so grep the saved file with python for rows whose Channel, Category, "Used with" or "They said" match this situation (role, channel, what they said). Read 2 or 3 of the closest rows in full.
2. Read the prospect from the screenshot: current role, whether he can buy today (between jobs → no demo offer; ask "What's next for you?"), and whether he is a consultant or partner (pitch him as a channel: what he's seeing, whether his stores could be a fit).
3. Write the draft in Dave's LinkedIn shape: agree and add an observation, one sentence on how it works (reuse wording from his sent rows over inventing new wording), then the ask ("15 min next week?"). Short. No em or en dashes. Facts only from product-facts.md or his sent rows.
4. Reply in chat: name the closest library rows in one line each, give the draft in a blockquote, then list the calls you made (one line each). Drafts never go into the database.

## 2. Log (when Dave pastes his final text)

Create one row in the database, with his text verbatim (typos included):

| Property | Value |
|---|---|
| Situation (title) | One line: who they are + what they said |
| They said | Their message, verbatim |
| Our reply | Dave's pasted text, verbatim, with paragraphs kept |
| Channel | `["LinkedIn"]` / Email / Text |
| Status | Sent |
| Outcome | Pending |
| Category | One of the 12 existing options (opener replies → "Answered our opener question") |
| Themes | Existing options only |
| Used with | Name, title, company, plus one line of context |
| Last used | Today |
| Notes | Which opener it answers, the angle, and what Dave changed from Claude's draft |

If Dave used an existing row's reply again, update that row's "Used with" and "Last used" instead of adding a new row. Confirm in one line with the row link.
