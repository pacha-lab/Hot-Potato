# PROJECT BLUEPRINT: HOT POTATO (Culinary Word Game)

## 1. Project Overview
- **Project Name:** Hot Potato — Potato Culinary Vocabulary Challenge
- **Target Audience:** Thai University Students (2nd–3rd Year Hospitality, Culinary Arts, Tourism, and English for Communication)
- **Core Objective:** A fast-paced, mobile-first web game where students type as many unique English names of potato-based dishes as possible before the countdown timer runs out, compete on a real-time class leaderboard, and allow instructors to export complete score reports to Excel (`.xlsx`).
- **UI & Visual Theme:** Warm golden-yellow, cream, sky-blue, and meadow-green palette featuring a cheerful young farmer boy with a giant potato mascot (`download.jpg` / custom SVG fallback). All in-game vocabulary, hints, explanations, and UI labels are in **100% English**.

---

## 2. Tech Stack & Architecture
- **Frontend:** React (Single-File Component Architecture) + Tailwind CSS + Lucide React Icons
- **Backend / Database:** Firebase Authentication (Anonymous / Custom Token) + Cloud Firestore (Real-time `onSnapshot` Leaderboard)
- **Export Engine:** SheetJS (`xlsx`) via CDN with CSV fallback
- **Security Level:** **Level 3 — Public Classroom App**
  - No student login required (Frictionless entry via URL).
  - Strict client-side input validation (English letters for names, 6–15 digits for Student ID).
  - PDPA Privacy Protection: Student IDs are masked on public leaderboards (e.g., `6612345678` $\rightarrow$ `66XXXX5678`).
  - Instructor PIN Gate (`1234`) required before exporting unmasked student records to Excel.

---

## 3. Game Mechanics & Rules (Current Specification)
1. **Player Registration (Screen 1):**
   - Inputs: `First Name (English)`, `Last Name (English)`, and `Student ID`.
   - Includes quick access to **How to Play & Scoring** modal and **Top 10 Leaderboard**.
2. **Active Gameplay (Screen 2 — Open-Ended Rapid Naming):**
   - **Duration:** `60 seconds` countdown timer (`+3 seconds` time bonus awarded for each valid unique dish, capped at 60s).
   - **Input & Live Word Wall:** Students freely type potato dishes. **Every single word typed by the player appears immediately on screen** in a live badge wall (`+pts` green badge for valid dishes, `DUP` amber badge for duplicates, `✗` red strikethrough badge for unrecognized entries).
   - **No-Duplicate Enforcement:** Duplicate submissions (both exact text matches and canonical dish aliases like `"Fries"` after `"French Fries"`) are blocked and award `0` points.
   - **Clue Helper (`Need a Clue?`):** Reveals the culinary category, first-letter word mask (e.g., `F_____ F____`), and short description of a random unguessed dish from the 30+ dish database.
3. **Scoring System:**
   - **Easy Dish:** `100 pts` (e.g., *French Fries, Mashed Potatoes, Hash Browns, Baked Potato*)
   - **Medium Dish:** `120 pts` (e.g., *Croquette, Shepherd's Pie, Gnocchi, Poutine, Spanish Omelette*)
   - **Challenge Dish:** `150 pts` (e.g., *Aloo Gobi, Patatas Bravas, Rösti, Vichyssoise, Hasselback Potatoes*)
   - **Duplicate / Unrecognized:** `0 pts`
4. **Summary, Leaderboard & Export (Screen 3 & 4):**
   - Displays final round score, count of unique valid dishes, and full review of all typed words.
   - Upserts **Personal Best Score** keyed by `studentId` so repeated plays update the student's high score without creating duplicate rows on the Top 10 Leaderboard.
   - Instructor PIN-protected **Export Excel (`.xlsx`)** downloads full unmasked Student IDs, Names, Best Scores, Unique Dish Counts, Attempts, and Timestamps.

---

## 4. Firestore Database Schema

### Collection Path
`artifacts/{appId}/public/data/hot_potato_players/{studentId}`

| Field Name | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `studentId` | `string` (Doc ID) | Unique numeric student ID (6–15 digits) | `"6612345678"` |
| `firstName` | `string` | Student's first name in English | `"Somchai"` |
| `lastName` | `string` | Student's last name in English | `"Jaidee"` |
| `bestScore` | `number` | Highest score achieved across all attempts | `840` |
| `correctCount` | `number` | Number of valid unique dishes in the best run | `7` |
| `attempts` | `number` | Total rounds played by this Student ID | `3` |
| `lastScore` | `number` | Most recent round score | `720` |
| `updatedAt` | `timestamp` | Firestore `serverTimestamp()` of last play | `Dec 15, 2026, 12:00 PM` |

### Recommended Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/hot_potato_players/{studentId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null
        && studentId.matches('^[0-9]{6,15}$')
        && request.resource.data.firstName is string
        && request.resource.data.lastName is string
        && request.resource.data.bestScore is number
        && request.resource.data.bestScore >= 0
        && request.resource.data.bestScore <= 5000;
    }
  }
}
```

---

## 5. Module Breakdown Plan
- **Module 1:** Welcome Screen, Mascot Hero Banner, Player Input Validation & Rules Modal
- **Module 2:** Potato Dish Database (30+ Dishes), Fuzzy/Alias Matcher & Duplicate Prevention Engine
- **Module 3:** Gameplay Arena (Countdown Timer, Live Word Board, Clue Helper & Scoring)
- **Module 4:** Round Summary, Real-Time Top 10 Leaderboard (PDPA Masked) & PIN-Protected Excel Export

---

## 6. Prompt for Module 1 (Copy & Use)

> **Prompt — Module 1: Welcome Screen, Player Validation & Rules Modal**
>
> "Build **Module 1** of the mobile-first web game **'Hot Potato'** using React, Tailwind CSS, and Lucide React icons. All UI text, labels, placeholders, error messages, and instructions must be **100% in English**.
>
> **Requirements for Module 1:**
> 1. **Visual Theme & Hero Banner:**
>    - Use a cheerful, warm golden-yellow, cream, sky-blue, and meadow-green color palette.
>    - Display a rounded hero card at the top featuring `download.jpg` (a young farmer boy in a straw hat, plaid shirt, and blue overalls standing behind a giant potato in a sunny field), with a clean custom SVG vector fallback of the same farmer boy and giant potato mascot if the image is unavailable.
>    - Overlay the bold title **'HOT POTATO'** and subtitle **'Potato Culinary Vocabulary Challenge'**.
> 2. **Quick Action Buttons:**
>    - Two side-by-side pill buttons below the hero: **'How to Play'** (opens a modal explaining the 60-second timer, unique potato dish naming rule, no-duplicate rule, 100/120/150 pt scoring, and Best Score leaderboard logic) and **'Top 10 Board'** (navigates to the leaderboard view).
> 3. **Player Registration Form (3 Separate Inputs):**
>    - **First Name** (English letters only, regex `/^[A-Za-z\s\-'.]+$/`)
>    - **Last Name** (English letters only, regex `/^[A-Za-z\s\-'.]+$/`)
>    - **Student ID** (numeric only, 6–15 digits, regex `/^[0-9]{6,15}$/`, `inputMode="numeric"`)
>    - Show clear inline validation error alerts if any field is empty or formatted incorrectly.
> 4. **Primary CTA & Footer:**
>    - Large thumb-friendly **'PLAY GAME'** button that validates inputs and transitions to the gameplay screen.
>    - Subtle footer link for **'Instructor Excel'** to trigger the instructor PIN export modal."