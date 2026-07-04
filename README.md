# KickAndBoom QA Automation Proposal

## Overview

This repository contains a short QA automation proposal and sample Playwright tests for the KickAndBoom landing page and its Unity WebGL game-launch flow.

Target: https://kickandboom.com/

The objective is to verify the critical web journey:

1. Open the landing page.
2. Verify its primary content.
3. Handle cookie preferences.
4. Click the primary "Play for free" CTA.
5. Verify that the Unity WebGL canvas appears.

## 1. Automation Strategy

### What Should Be Automated

The automated suite should focus on stable, business-critical behavior that can be observed from the browser:

- Successful landing-page loading
- Visibility of the logo, heading and primary CTA
- Cookie-consent and preference flows
- Primary CTA behavior
- Unity canvas initialization
- Correct internal and external navigation
- Responsive behavior on supported desktop and mobile viewports
- Basic browser compatibility
- Detection of failed critical network requests
- Detection of unexpected JavaScript errors
- Basic accessibility checks for the HTML landing page

These checks provide fast feedback without depending on the internal graphical state of the Unity game.

### What Should Remain Manual

The following areas should initially remain manual:

- Gameplay mechanics
- Ball movement and collision behavior
- Goalkeeper and player animations
- Scoring logic observed only inside the canvas
- Sound quality and synchronization
- Visual quality of 3D assets
- Frame rate and perceived performance
- Gesture accuracy on physical mobile devices
- Browser permission and interruption behavior
- Extended exploratory gameplay
- Advertisement behavior and third-party content

These areas require human judgment or access to internal Unity state that is not available through the browser DOM.

### Recommended Tools

#### Playwright with TypeScript

Playwright is recommended for browser-level end-to-end testing because it provides:

- Chromium, Firefox and WebKit support
- Desktop and mobile viewport emulation
- Automatic waiting
- Role-based locators
- Screenshots, videos and traces
- Network and console monitoring
- Parallel execution
- CI integration

TypeScript adds static typing and improves test maintainability.

#### Additional Tools

For a larger production test suite, the following tools could also be considered:

- Axe for automated accessibility checks
- Lighthouse for basic performance monitoring
- A visual-regression service for landing-page screenshots
- Unity Test Framework for game logic tested inside the Unity project
- A monitoring service for production availability

### Test Design Approach

The automation should be divided into layers:

1. Landing-page tests for HTML content, navigation and responsive behavior.
2. Integration tests for the transition from the landing page to the game.
3. Unity-level tests for internal game logic, owned and executed within the Unity project.
4. Manual exploratory tests for visual quality, usability and gameplay experience.

Browser tests should use semantic locators such as roles, accessible names and stable test IDs. CSS selectors tied to layout or generated class names
should be avoided where possible.

The current Unity canvas has the following identifier:

```ts
#react-unity-webgl-canvas-1
```

This selector is suitable for the sample, but a stable attribute such as `data-testid="unity-game-canvas"` would communicate intent more clearly.

### CI/CD Integration

The automated tests should run at several stages:

- On every pull request: critical Chromium smoke tests
- After deployment to a test environment: the full browser suite
- Before a production release: cross-browser and responsive regression tests
- On a schedule: production smoke tests against the live site

When a test fails, CI should retain:

- Playwright HTML report
- Trace
- Screenshot or Video when necessary
- Browser console messages
- Relevant network failure details

Tests should run against a stable test environment whenever possible. Tests against production must avoid changing real user or business data.

GitHub Actions runs the cross-browser landing-page test. Unity WebGL launch tests run locally because GitHub-hosted headless Linux runners do not provide a reliable GPU/WebGL environment.

## 2. Key Test Scenarios

### Scenario 1: Landing Page Loads Successfully

**Steps:**

1. Open `https://kickandboom.com/`.
2. Wait for the document to load.

**Expected result:**

- The page loads successfully.
- The title contains "KickAndBoom."
- The primary heading is visible.
- No critical page-load error is displayed.

### Scenario 2: Primary Landing-Page Content Is Visible

**Steps:**

1. Open the landing page.
2. Inspect the main content.

**Expected result:**

- The logo is visible.
- The game title is visible.
- At least one "Play for free" CTA is visible.
- The "How to play" content is available.
- Legal links are present.

### Scenario 3: Cookie Preferences Can Be Saved

**Steps:**

1. Open the site in a new browser context.
2. Select "Customise" in the cookie banner.
3. Review the available preferences.
4. Save the preferences without explicitly accepting all cookies.

**Expected result:**

- The preference controls are accessible.
- The selection can be saved.
- The cookie modal disappears.
- The landing page remains usable.

### Scenario 4: Primary CTA Launches the Game

**Steps:**

1. Open the landing page.
2. Handle the cookie banner.
3. Click the first "Play for free" CTA.

**Expected result:**

- The action remains in the same browser tab.
- The URL remains `https://kickandboom.com/`.
- The Unity WebGL canvas becomes visible.
- No generic loading error is shown.

### Scenario 5: Responsive Layout Works on Desktop and Mobile

**Steps:**

1. Open the landing page using supported desktop and mobile viewports.
2. Inspect the primary content.
3. Open and close the cookie controls.
4. Start the game.

**Expected result:**

- Content does not overlap unexpectedly.
- Text remains readable.
- CTAs remain visible and usable.
- The cookie modal fits within the viewport.
- The game fits its intended display area.

Real mobile devices should supplement emulation for gesture and performance testing.

### Scenario 6: Critical Error Handling Works

**Steps:**

1. Simulate a failure of a critical game resource in a controlled test environment.
2. Click "Play for free."

**Expected result:**

- The page does not remain in an endless loading state.
- A useful error or retry option is shown.
- The landing page does not become permanently unusable.
- The technical failure is logged for investigation.

This scenario should not intentionally disrupt the production service.

### Scenario 7: Links and Language Selection Work

**Steps:**

1. Select another supported language.
2. Verify that relevant landing-page content changes language.
3. Open the Terms of Use, Privacy Policy and Cookie Policy links.

**Expected result:**

- The selected language is applied consistently.
- The layout remains usable with translated text.
- Legal links open valid destinations.
- Navigation behavior matches the product requirements.

## 3. Sample Automated Tests

The automated test scenarios are located at:

```text
tests/landing-page.spec.ts
```

The shared page locators and browser actions are located in:

```text
pages/landing-page.page.ts
```

The test suite uses the Page Object Model to keep page-specific locators and
reusable actions separate from test assertions. It contains three tests:

1. Verification of the page title, main heading, primary CTA, cookie popup and
   default English language.
2. Verification that a user can accept all cookies, launch the game and see
   the Unity WebGL canvas.
3. Verification that optional cookie categories are disabled by default and a
   user can reject them, launch the game and see the Unity WebGL canvas.

Run the sample in Chromium:

```bash
npx playwright test tests/landing-page.spec.ts --project=chromium
```

Run it with a visible browser:

```bash
npx playwright test tests/landing-page.spec.ts --project=chromium --headed
```

## 4. WebGL Risks and Limitations

### Canvas Content Is Not Available Through the DOM

The Unity game is rendered inside one HTML canvas:

```ts
page.locator('#react-unity-webgl-canvas-1')
```

Playwright can verify that the canvas exists and is visible, but it cannot directly locate internal objects such as:

- The ball
- Players
- Reward cards
- Score labels
- The "CLAIM" control

These objects are pixels rendered inside the canvas rather than independent HTML elements.

### Coordinate-Based Interaction Is Fragile

Playwright can click a canvas at specific coordinates, but those coordinates may change with:

- Viewport size
- Device pixel ratio
- Game scaling
- UI layout changes
- Localization
- Animation timing

Coordinate-based tests should therefore be limited to a small number of controlled cases.

### Canvas Visibility Does Not Prove Game Readiness

A visible canvas confirms that the game container was initialized. It does not prove that:

- All game assets loaded
- The main menu is ready
- The game is interactive
- Internal services connected successfully

For stronger synchronization, the Unity application should expose browser-observable events or state, for example:

```js
window.dispatchEvent(new CustomEvent('unity-game-ready'));
```

Playwright could then wait for that event instead of relying only on the canvas:

```ts
await page.waitForFunction(() => {
return document.body.dataset.gameState === 'ready';
});
```

The exact contract should be agreed with the developers.

### Performance and Compatibility

WebGL behavior can vary depending on:

- Browser and operating system
- GPU and graphics drivers
- Hardware acceleration
- Available memory
- Network speed
- Browser privacy or content-blocking settings

Automated browser tests should be supplemented by a documented manual compatibility matrix using representative physical devices.

### Third-Party Dependencies

Analytics, advertisements, monitoring and external APIs may be blocked by privacy-focused browsers or extensions. For example, `ERR_BLOCKED_BY_CLIENT` can be caused by a browser blocker rather than an application defect.

Unexpected failures should be reproduced in a clean supported browser before being reported as product defects.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── playwright.yml
├── pages/
│   └── landing-page.page.ts
├── tests/
│   └── landing-page.spec.ts
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── README.md
```

## Prerequisites

- Node.js 24 or another version supported by the installed Playwright release
- npm
- Git, if the project will be submitted through a repository

## Installation

Install the exact dependency versions from `package-lock.json`:

```bash
npm ci
```

Install Playwright browser binaries:

```bash
npx playwright install
```

## Running the Tests

Run all configured browser projects:

```bash
npx playwright test
```

Run only Chromium:

```bash
npx playwright test --project=chromium
```

Run Chromium with a visible browser:

```bash
npx playwright test --project=chromium --headed
```

Run only the landing-page test file:

```bash
npx playwright test tests/landing-page.spec.ts --project=chromium
```

Open Playwright's interactive UI:

```bash
npx playwright test --ui
```

Open the last HTML report:

```bash
npx playwright show-report
```

## Current Limitations

- The sample verifies that the Unity canvas becomes visible, not that the game is fully ready.
- Internal gameplay is not automated because the required Unity test hooks are not exposed.
- Mobile projects are available in the configuration template but are not currently enabled.
- Tests run against the live production website, so behavior may change independently of this repository.
