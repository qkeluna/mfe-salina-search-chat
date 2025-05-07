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

### [Section 4: Deployment Procedures](#section-4-deployment-procedures)

- [4.1 Pre Deployment Checklist](#41-pre-deployment-checklist)
- [4.2 Deployment Steps](#42-deployment-steps)
- [4.3 Examples Based on Deployment](#43-examples-based-on-deployment)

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

4. **Run the application locally**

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

## Section 4: Deployment Procedures <a name="section-4-deployment-procedures" id="section-4-deployment-procedures"></a>

### 4.1 Pre Deployment Checklist <a name="41-pre-deployment-checklist" id="41-pre-deployment-checklist"></a>

- Confirm all tests pass by running `yarn test`.

### 4.2 Deployment Steps <a name="42-deployment-steps" id="42-deployment-steps"></a>

- Merge pull request branches into the **staging**, **beta**, or **production** environments.
- Run `yarn build` for code quality checks and to generate production files.
- In the command line, use the following tags for each environment:
     - `git tag v1.0.0-alpha` for staging
     - `git tag v1.0.0-beta` for beta
     - `git tag v1.0.0` for production

### 4.3 Examples Based on Deployment <a name="43-examples-based-on-deployment" id="43-examples-based-on-deployment"></a>

- **New Major Release**: From v1.0.0 to v2.0.0 – introducing a substantial feature overhaul or system redesign.
- **Feature Update**: From v1.0.0 to v1.1.0 – adding a new component or significant feature enhancement.
- **Bug Fix**: From v1.0.0 to v1.0.1 – fixing a small bug or tweaking an existing feature without adding new functionality.


- Deploy by running `git push --tags` in the command line.
