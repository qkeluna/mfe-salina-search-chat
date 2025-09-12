# Project Documentation: MFE - Chat

**Version**: 1.0.0  
**Date**: March 03, 2025

This document provides technical documentation for the **Salina Project**, specifically covering the **microfrontend components for chat**. It outlines the following key areas:

- **Architecture**
- **Integration Guidelines**
- **API Specifications**
- **Onboarding Instructions**
- **Troubleshooting Tips**
- **Deployment Procedures**

This documentation is intended to serve as a comprehensive guide for developers and maintainers of the chat module.

## Table of Contents

### [Section 1: Architecture Overview](#section-1-architecture-overview)

- [1.1 System Architecture](#11-system-architecture)

### [Section 2: Integration Guidelines](#section-2-integration-guidelines)

- [2.1 Integrating New Components](#21-integrating-new-components)
- [2.2 Adding New APIs](#22-adding-new-apis)
- [2.3 Theme Configuration](#23-theme-configuration)

### [Section 3: Onboarding Documentation](#section-3-onboarding-documentation)

- [3.1 Project Overview](#31-project-overview)
- [3.2 Setup Checklist](#32-setup-checklist)
- [3.3 Code Structure Overview](#33-code-structure-overview)

### [Section 4: Development Guidelines](#section-4-development-guidelines)

- [4.1 Git Hooks with Husky](#41-git-hooks-with-husky)
- [4.2 ESLint Configuration & Warnings](#42-eslint-configuration--warnings)
- [4.3 Commit Message Guidelines](#43-commit-message-guidelines)

### [Section 5: Deployment Procedures](#section-5-deployment-procedures)

- [5.1 Pre Deployment Checklist](#51-pre-deployment-checklist)
- [5.2 Deployment Steps](#52-deployment-steps)
- [5.3 Examples Based on Deployment](#53-examples-based-on-deployment)

---

## Section 1: Architecture Overview <a name="section-1-architecture-overview" id="section-1-architecture-overview"></a>

The purpose of the **System Requirements** document is to specify the overall system requirements that will govern the development and implementation of the system. The document will also establish initial security, training, capacity, and system architecture requirements, as well as system acceptance criteria agreed upon by the project sponsor and key stakeholders.

### 1.1 System Architecture <a name="11-system-architecture" id="11-system-architecture"></a>

- **Overview Diagram**
  ![System Architecture Diagram](/architecture-diagram.png)

### Component Description

| **Component** | **Description**         | **Technology Used**         |
| ------------- | ----------------------- | --------------------------- |
| Frontend      | Handles user interface  | React, Typescript, ShadcnUI |
| Backend       | Manage logic and APIs   | Laravel                     |
| Database      | Stores application data | MongoDB                     |

---

## Section 2: Integration Guidelines <a name="#section-2-integration-guidelines" id="#section-2-integration-guidelines"></a>

### 2.1 Integrating New Components <a name="21-integrating-new-components" id="21-integrating-new-components"></a>

#### Creating New Components

- **For custom & reusable components**, store them in `src/components/custom`.
- **For generated components** (from **SHADCN**), store them in `src/components/ui`.

#### Using Zustand

- Use **Zustand** for state management, ensuring to separate store and action files, e.g., `HomeStore/HomeActions`.

#### Making page static text to dynamic

- Make language files (`./lib/lang`) with the page name, e.g., `homeLang.tsx`.

#### Store reusable interfaces/typings

- Always name interfaces/typings starting with `I`, e.g., `IHome`.

### 2.2 Adding New APIs <a name="22-adding-new-apis" id="22-adding-new-apis"></a>

- Define the API endpoints in the `src/shared/endpoints/endpoints.ts` file.

### 2.3 Theme Configuration <a name="23-theme-configuration" id="23-theme-configuration"></a>

The application supports both light and dark themes using Tailwind CSS and CSS variables. When creating new components, ensure they respect the theming system:

**CSS Variables**

   - Theme colors are defined in `src/index.css` under `:root` and `html.dark`.
   - Example usage:
   ````css
   .my-component {
     background: rgb(var(--color-background-main));
     color: rgb(var(--color-text-main));
   }
   ````

**Tailwind Classes**

   - Use the predefined color tokens from `tailwind.config.js`.
   - Example usage:
   ````tsx
   <div className="bg-background-main text-text-main">
     {/* Your component content */}
   </div>
   ````

**Available Color Tokens**

   - **Background Colors:**
   
      - `background-main` - Main background
      - `background-home` - Home page background
      - `card-main` - Card backgrounds
      - `input-and-foreground-main` - Input fields
      - `nav-main` - Navigation background

   - **Text Colors:**
   
      - `text-main` - Primary text
      - `text-paragraph` - Paragraph text
      - `placeholder-main` - Placeholder text

   - **Interactive Elements:**
   
      - `hover-main` - Hover states
      - `stroke-main` - Borders and strokes
      - `accent-main` - Main accent colors

   - Other color tokens can be found in `src/index.css`.

**Theme Provider Usage**
   
   - Use the `useTheme` hook to programmatically access or change the theme:
   ````tsx
   import { useTheme } from '@/components/ui/theme-provider';

   function MyComponent() {
     const { theme, setTheme } = useTheme();

     return (
       <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
         Toggle Theme
       </button>
     );
   }
   ````

**Testing Themes**

   - Test your components in both light and dark modes.
   - Toggle theme using the theme switcher in the application.
   - Check for proper color contrast in both themes.

**Note:** When adding new colors, add them to both the `:root` and `html.dark` sections in `src/index.css`, and include them in the `tailwind.config.js` color definitions.

---

## Section 3: Onboarding Documentation <a name="section-3-onboarding-documentation" id="section-3-onboarding-documentation"></a>

### 3.1 Project Overview <a name="31-project-overview" id="31-project-overview"></a>

The project, **Salina**, is designed to assist users with video transcription and translation. It aims to provide a seamless experience for users to transcribe, translate, and manage their video content efficiently. The main objectives include offering customizable onboarding experiences, supporting multiple content types, and integrating advanced transcription and translation features.

### 3.2 Setup Checklist <a name="32-setup-checklist" id="32-setup-checklist"></a>

1. **Clone the repository**

   - Run:
     ```bash
     git clone https://yourusername@bitbucket.org/metawhale/mfe_home_search_chat_ui.git
     ```

2. **Install dependencies with Yarn**

   - Run:
     ```bash
     yarn install
     ```

3. **Set up environment variables**

   - Create a `.env` file in the root directory.
   - Add necessary environment variables as required by the application.

4. **Set up Git hooks (automatic)**

   - Husky hooks are automatically installed during `yarn install`
   - If needed, manually run:
     ```bash
     yarn prepare
     ```

5. **Run the application locally**

   - Run:
     ```bash
     yarn dev
     ```

### 3.3 Code Structure Overview <a name="33-code-structure-overview" id="33-code-structure-overview"></a>

| **Directory/Path**           | **Description**                                                          |
| ---------------------------- | ------------------------------------------------------------------------ |
| `/src`                       | Main source code directory containing all the application logic.         |
| `/src/assets`                | Contains static assets like icons and images.                            |
| `/src/components/custom`     | Custom and reusable components specific to the application.              |
| `/src/components/ui`         | UI components generated from external libraries like **SHADCN**.         |
| `/src/config`                | Configuration files for the application.                                 |
| `/src/dataServices`          | Services for handling data operations and API interactions.              |
| `/src/hooks`                 | Custom React hooks used throughout the application.                      |
| `/src/layouts`               | Layout components that define the structure of different pages.          |
| `/src/lib`                   | Library files including helpers, utilities, and language configurations. |
| `/src/lib/lang`              | Language files for dynamic text and localization.                        |
| `/src/lib/typings`           | TypeScript interfaces and types, prefixed with 'I' (e.g., `IHome`).      |
| `/src/pages`                 | Page components representing different views in the application.         |
| `/src/pages/mainpages`       | Main pages of the application, such as the home page.                    |
| `/src/schema`                | Schema definitions for data validation using libraries like **Zod**.     |
| `/src/shared/endpoints`      | API endpoint configurations and constants.                               |
| `/src/zustand/stores`        | Zustand store files for state management.                                |
| `/public`                    | Static files served directly, such as HTML and favicon.                  |
| `/public/pdfjs-3.7.107-dist` | PDF.js library files for handling PDF rendering and manipulation.        |
| `README.md`                  | Project documentation and setup instructions.                            |

---

## Section 4: Development Guidelines <a name="section-4-development-guidelines" id="section-4-development-guidelines"></a>

### 4.1 Git Hooks with Husky <a name="41-git-hooks-with-husky" id="41-git-hooks-with-husky"></a>

This project uses **Husky** to enforce code quality and consistency through Git hooks. The following hooks are configured:

#### Pre-commit Hook

- **File**: `.husky/pre-commit`
- **Purpose**: Runs `lint-staged` to check and format staged files before commit
- **Actions**:
  - Runs Prettier to format TypeScript/TSX files
  - Runs ESLint with `--max-warnings=0` to ensure no warnings exist
  - Only processes staged files for optimal performance

#### Pre-push Hook

- **File**: `.husky/pre-push`
- **Purpose**: Runs the test suite before pushing to remote repository
- **Actions**:
  - Executes `yarn test` to ensure all tests pass
  - Prevents pushing code that breaks existing functionality

#### Commit Message Hook

- **File**: `.husky/commit-msg`
- **Purpose**: Validates commit messages against conventional commit format
- **Actions**:
  - Uses `commitlint` to enforce proper commit message structure
  - Ensures consistency in commit history

#### Setup Instructions

1. Husky is automatically installed when running `yarn install`
2. If hooks aren't working, manually run:
   ```bash
   yarn prepare
   ```
3. To bypass hooks during development (not recommended):
   ```bash
   git commit --no-verify -m "your message"
   ```

### 4.2 ESLint Configuration & Warnings <a name="42-eslint-configuration--warnings" id="42-eslint-configuration--warnings"></a>

The project uses a strict ESLint configuration to maintain code quality and consistency.

#### Configuration Overview

- **Base Configuration**: Airbnb TypeScript rules with Prettier integration
- **Parser**: `@typescript-eslint/parser`
- **Plugins**: React, TypeScript ESLint, Prettier
- **Max Warnings**: **0** (no warnings allowed in CI/CD)

#### Important ESLint Rules

**Code Quality Rules:**

- `no-console`: Only `console.warn` and `console.error` are allowed
- `@typescript-eslint/no-unused-vars`: Unused variables trigger warnings
- `react/jsx-props-no-spreading`: Props spreading is allowed for flexibility

**Import Rules:**

- `import/prefer-default-export`: Disabled to allow named exports
- `import/no-extraneous-dependencies`: Relaxed for config files

**React-Specific Rules:**

- `react/react-in-jsx-scope`: Disabled (not needed in React 17+)
- `react/function-component-definition`: Enforces arrow function components
- `react/require-default-props`: Disabled for TypeScript projects

#### Running ESLint

```bash
# Check for linting errors
yarn lint

# Format code with Prettier
yarn format
```

#### Common ESLint Warnings to Watch For:

1. **Unused Variables**: Remove or prefix with underscore (`_unusedVar`)
2. **Console Statements**: Use `console.warn` or `console.error` instead of `console.log`
3. **Import Order**: Follow the established import order pattern
4. **TypeScript Types**: Ensure proper typing for all variables and functions

### 4.3 Commit Message Guidelines <a name="43-commit-message-guidelines" id="43-commit-message-guidelines"></a>

This project follows the **Conventional Commits** specification for consistent and meaningful commit messages.

#### Commit Message Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

#### Commit Types

- **feat**: New feature for the user
- **fix**: Bug fix for the user
- **docs**: Documentation changes
- **style**: Code style changes (formatting, missing semicolons, etc.)
- **refactor**: Code refactoring without changing functionality
- **test**: Adding or updating tests
- **chore**: Maintenance tasks, dependency updates
- **ci**: Changes to CI/CD configuration
- **perf**: Performance improvements
- **build**: Changes to build system or external dependencies

#### Examples of Good Commit Messages

```bash
feat(chat): add real-time message notifications
fix(auth): resolve token refresh issue on login
docs(readme): update setup instructions for husky
style(components): format code according to prettier rules
refactor(api): extract common request logic into utility
test(hooks): add unit tests for useWebSocket hook
chore(deps): update react to version 18.2.0
```

#### Examples of Bad Commit Messages

```bash
# Too vague
git commit -m "fix bug"

# Not following convention
git commit -m "Fixed the authentication problem"

# Missing type
git commit -m "update readme file"
```

#### Scope Guidelines

- Use lowercase and be specific to the area of change
- Common scopes: `auth`, `chat`, `ui`, `api`, `hooks`, `components`
- Omit scope if change affects multiple areas

#### Breaking Changes

For breaking changes, add `BREAKING CHANGE:` in the footer or use `!` after the type:

```bash
feat!: remove deprecated authentication method

BREAKING CHANGE: The old token-based auth is no longer supported.
Use OAuth2 flow instead.
```

#### Validation

- Commit messages are automatically validated by `commitlint`
- Invalid messages will prevent commits from being created
- Use `yarn commitlint` to test commit message format

---

## Section 5: Deployment Procedures <a name="section-5-deployment-procedures" id="section-5-deployment-procedures"></a>

### 5.1 Pre Deployment Checklist <a name="51-pre-deployment-checklist" id="51-pre-deployment-checklist"></a>

- Confirm all tests pass by running `yarn test`.
- Ensure no ESLint warnings exist by running `yarn lint`.
- Verify commit messages follow conventional format.
- Check that all Husky hooks are passing.

### 5.2 Deployment Steps <a name="52-deployment-steps" id="52-deployment-steps"></a>

- Merge pull request branches into the **staging**, **beta**, or **production** environments.
- Run `yarn build` for code quality checks and to generate production files.
- In the command line, use the following tags for each environment:
  - `git tag v1.0.0-alpha` for staging
  - `git tag v1.0.0-beta` for beta
  - `git tag v1.0.0` for production

### 5.3 Examples Based on Deployment <a name="53-examples-based-on-deployment" id="53-examples-based-on-deployment"></a>

- **New Major Release**: From v1.0.0 to v2.0.0 – introducing a substantial feature overhaul or system redesign.
- **Feature Update**: From v1.0.0 to v1.1.0 – adding a new component or significant feature enhancement.
- **Bug Fix**: From v1.0.0 to v1.0.1 – fixing a small bug or tweaking an existing feature without adding new functionality.

- Deploy by running `git push --tags` in the command line.
