# Public Launch Readiness - Phase 5 Implementation Details

> **Feature:** 12. public-launch-readiness · **Phase:** 5 (About Modularization, Unified Empty States, Feedback System & Google Analytics 4)
> **Status:** COMPLETED
> **Created:** 2026-11-26 · **Last Updated:** 2026-11-27

---

## 1. Goal Description & Scope

Deliver modular Frontend empty-state onboarding and Settings About enhancements alongside the complete in-app Feedback & Bug Reporting loop backed by MongoDB persistence + maintainer email alerts, AND the privacy-first Google Analytics 4 (`GA4`) telemetry pipeline + Helmet CSP hardening:

1. **Completed UI & Onboarding Enhancements (Verified Implemented):**
   - Decomposed `Frontend/src/features/settings/pages/about/index.tsx` into modular `AboutHeader.tsx`, `AboutBody.tsx`, and `AboutFooter.tsx` under `Frontend/src/features/settings/components/about/`, powered by centralized `SETTINGS_ABOUT_LABELS` (`Frontend/src/shared/constants/messages.ts`) and `APP_VERSION` / `GITHUB_REPO_URL` (`Frontend/src/config/config.ts`).
   - Created shared `Frontend/src/shared/components/EmptyState.tsx` (`EmptyStateProps`, `AccountsHookState` in `shared/types/component.types.ts`), removing `features/analytics/components/dashboard-empty-state/index.tsx` and integrating account-empty onboarding across `features/analytics`, `features/drafts`, `features/folders`, and `features/inbox`.
2. **Backend Security, Escaping & Constants (`Backend/src/core/` & `shared/utils/`):**
   - Updated Helmet CSP directives in `Backend/src/core/security/helmet.config.ts` (`scriptSrc`, `imgSrc`, `connectSrc`) to allow `*.googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com`, and `*.sentry.io` cleanly with single-quoted CSP tokens.
   - Added `feedbackRateLimiter` (`5 submissions / 15 minutes` per client) in `rate-limit.config.ts`.
   - Extended `LOGGER_MODULE` (`observability.constants.ts`) with `FEEDBACK_SERVICE` and `FEEDBACK_CONTROLLER`, and extracted shared `escapeHtml` into `Backend/src/shared/utils/common.ts`.
3. **Backend Feedback Module (`Backend/src/modules/feedback/`):**
   - Categorized directory layout: `constants/`, `controllers/`, `database/`, `routes/`, `schemas/`, `services/`, `types/`, `__tests__/`, `index.ts`.
   - `Feedback` Mongoose model (`database/feedback.model.ts`) implementing `@mailsense/types v1.9.0` `FeedbackAttributes` + nested `FeedbackDiagnosticsSchema` (`_id: false`).
   - Pure `FeedbackRepository` (`database/feedback.repository.ts`) — **strictly zero `try/catch`** blocks.
   - `FeedbackService` (`services/feedback.service.ts`) persisting feedback first so zero user submissions are lost if email delivery fails, formatting HTML-escaped notification emails (`feedback.constants.ts`) dispatched best-effort to `ALERTING_CONFIG.supportEmail` via `MailerFactory.getMailer()`, and updating `emailDispatched`.
   - Zod-validated `POST /api/feedback` endpoint (`authMiddleware`, `feedbackRateLimiter`, `createFeedbackSchema` in `schemas/feedback.schema.ts`) returning `CreateFeedbackResponse` (`@mailsense/types v1.9.0`).
   - Full Jest unit test suite (`Backend/src/modules/feedback/__tests__/feedback.service.test.ts`).
4. **Google Analytics 4 Privacy-Safe Pipeline (`Frontend/src/shared/analytics/`):**
   - Added `GA_MEASUREMENT_ID`, `SUPPORT_EMAIL`, and `GITHUB_REPO_URL` constants (`Frontend/src/config/config.ts`).
   - Created zero-PII contracts `GaEventName`, `GaEventParams`, `GtagFunction`, and global `Window.gtag` augmentation inside `Frontend/src/shared/types/analytics.types.ts` (re-exported from `shared/types/index.ts`).
   - Implemented `trackGaEvent` / `trackGaPageView` (`Frontend/src/shared/analytics/ga.utils.ts`) and conditional `<GoogleAnalytics />` component (`GoogleAnalytics.tsx`, mounted inside `Frontend/src/app/layout.tsx`) configuring `anonymize_ip: true`, `allow_google_signals: false`, and `allow_ad_personalization_signals: false`.
   - Instrumented anonymized funnel events across `LoginCard.tsx` (`login_initiated`), `useConnectAccount.ts` (`account_connected`), `ai.queries.ts` (`ai_feature_used`), `feedback.mutations.ts` (`feedback_submitted`), and `ErrorBoundary.tsx` (`client_error_captured`).
5. **In-App Feedback Modal & Multi-Entry Triggers (`Frontend/src/features/feedback/`):**
   - Added `FeedbackModalStore` & `FeedbackModalPrefill` (`Frontend/src/shared/types/store.types.ts`), backed by `Frontend/src/shared/store/feedback.store.ts`.
   - Added `FEEDBACK_API_ENDPOINTS.SUBMIT` (`'/feedback'`) to `endpoints.ts`, boundary `submitFeedbackRequest` (`feedback.api.ts`), React Query `useSubmitFeedbackMutation` (`feedback.mutations.ts`), constants (`feedback.constants.ts`), validation utilities (`feedback.utils.ts`), and `types/feedback.types.ts` (`FeedbackCategoryOption`, `FeedbackFormValues`, `FeedbackFormErrors`, `FeedbackFormProps`).
   - Implemented accessible `FeedbackModal.tsx` + `FeedbackForm.tsx` supporting category selection (`BUG_REPORT`, `FEATURE_REQUEST`, `GENERAL_FEEDBACK`, `OTHER`), auto-attached `traceId`/`pageUrl`/`appVersion`/`userAgent` diagnostics, plus direct `mailto:` and GitHub Issues fallback links.
   - Mounted `<FeedbackModal />` globally inside `Frontend/src/shared/providers/index.tsx` and wired launch triggers across `NavUser`, `AboutFooter.tsx`, and `ErrorFallback.tsx`.

---

## 2. User Review Required & Architectural Notes

> [!IMPORTANT]
> **Privacy, PII Redaction & CSP Guardrails**
>
> - **Zero PII in Google Analytics:** Custom GA4 events MUST NEVER include email addresses, account tokens, email subjects, sender names, or message bodies. Pass only structural metadata such as `{ provider: 'gmail' }`, `{ category: 'BUG_REPORT' }`, or `{ feature: 'summary' }`.
> - **MongoDB-First Feedback Durability:** `FeedbackService.submitFeedback` ALWAYS saves to MongoDB first before attempting `MailerFactory.getMailer().sendEmail(...)`. If SMTP/Resend fails or isn't configured locally, email errors are caught and logged as warnings (`forwardToMonitoring: false`) while returning HTTP `201 Created` cleanly to the user.
> - **HTML Injection Protection in Support Emails:** Both `Feedback` titles/descriptions and user contact metadata are passed through `escapeHtml` before embedding inside `FEEDBACK_EMAIL_HTML`.
> - **Strict Compliance with Project Rules:** Zero `any`/`never`/`unknown`, zero inline object types anywhere, zero `try/catch` in repositories, components, or custom hooks.

---

## 3. Component Overview & File Map

| Component                 | Target File                                                                                     |       Action       | Purpose                                                                                                  |
| :------------------------ | :---------------------------------------------------------------------------------------------- | :----------------: | :------------------------------------------------------------------------------------------------------- |
| **Security CSP/Limits**   | `Backend/src/core/security/{helmet.config.ts,rate-limit.config.ts}`                             |    **[MODIFY]**    | Allow GA4/Sentry in CSP; add `feedbackRateLimiter` (`5/15m`)                                             |
| **Logger Constants**      | `Backend/src/core/constants/observability.constants.ts`                                         |    **[MODIFY]**    | Add `FEEDBACK_SERVICE` and `FEEDBACK_CONTROLLER`                                                         |
| **Shared Escaping**       | `Backend/src/shared/utils/common.ts`                                                            |    **[MODIFY]**    | Export pure `escapeHtml` helper reusable across modules                                                  |
| **Feedback Types**        | `Backend/src/modules/feedback/types/{feedback.types.ts,index.ts}`                               |     **[NEW]**      | Named `FeedbackInput` alias (`CreateEntityInput<FeedbackAttributes>`)                                    |
| **Feedback DB**           | `Backend/src/modules/feedback/database/{feedback.model.ts,feedback.repository.ts,index.ts}`     |     **[NEW]**      | Mongoose model + pure zero-`try/catch` repository                                                        |
| **Feedback Service/Ctrl** | `Backend/src/modules/feedback/{constants,services,controllers,schemas,routes,index.ts}`         |     **[NEW]**      | Persisted reports + support email dispatch + Zod validation + `/api/feedback`                            |
| **Router & Tests**        | `Backend/src/routes.ts` & `Backend/src/modules/feedback/__tests__/feedback.service.test.ts`     | **[MODIFY / NEW]** | Mount `/feedback` router; unit tests for DB + mailer resilience                                          |
| **Frontend Config/Types** | `Frontend/src/config/config.ts`, `shared/types/{analytics.types.ts,store.types.ts}`             | **[MODIFY / NEW]** | Add `GA_MEASUREMENT_ID`, `SUPPORT_EMAIL`, `GITHUB_REPO_URL`, `GaEventParams`, `FeedbackModalStore`       |
| **GA4 Analytics**         | `Frontend/src/shared/analytics/{ga.utils.ts,GoogleAnalytics.tsx,index.ts}` & `app/layout.tsx`   | **[NEW / MODIFY]** | Privacy-safe GA4 loader + route tracking + helper                                                        |
| **Feedback Store/API**    | `Frontend/src/shared/store/feedback.store.ts`, `shared/api/endpoints.ts`, `features/feedback/*` | **[NEW / MODIFY]** | Zustand modal store, `feedback.api.ts`, `feedback.mutations.ts`, `FeedbackModal.tsx`, `FeedbackForm.tsx` |
| **UI Entry Points**       | `providers/index.tsx`, `nav-user.tsx`, `ErrorFallback.tsx`, `AboutFooter.tsx`                   |    **[MODIFY]**    | Global modal mount + sidebar, About, & ErrorFallback buttons                                             |
| **Funnel Tracking**       | `LoginCard.tsx`, `ai.queries.ts`, `useConnectAccount.ts`, `ErrorBoundary.tsx`                   |    **[MODIFY]**    | Emit non-PII `login_initiated`, `ai_feature_used`, `account_connected`, `client_error_captured`          |

---

## 4. Main Section 1: Backend Layer Implementation

### 4.1 Security Config, Escaping & Constants (`Backend/src/core/` & `shared/utils/`)

#### 1. `Backend/src/core/security/helmet.config.ts` [MODIFY]

Update CSP directives (`scriptSrc`, `connectSrc`) to allow Google Tag Manager, Google Analytics 4, and Sentry ingestion:

```typescript
            directives: {
                defaultSrc: ['\'self\''],
                scriptSrc: ['\'self\'', 'https://*.googletagmanager.com', 'https://*.google-analytics.com'],
                styleSrc: ['\'self\'', '\'unsafe-inline\''],
                imgSrc: ['\'self\'', 'data:', 'https:', 'https://*.google-analytics.com', 'https://*.googletagmanager.com'],
                connectSrc: ['\'self\'', 'https:', 'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com', 'https://*.sentry.io'],
                fontSrc: ['\'self\'', 'https:', 'data:'],
                objectSrc: ['\'none\''],
                mediaSrc: ['\'self\''],
                frameAncestors: ['\'none\''],
                upgradeInsecureRequests: [],
            },
```

#### 2. `Backend/src/core/security/rate-limit.config.ts` [MODIFY]

Add `feedbackRateLimiter` limiting authenticated users/IPs to **5 submissions per 15 minutes**:

```typescript
/**
 * In-App Feedback Limiter: 5 submissions per 15 minutes per client
 */
export const feedbackRateLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: resolveClientKey,
  handler: createRateLimitHandler("Feedback", 900),
});
```

#### 3. `Backend/src/core/constants/observability.constants.ts` & `Backend/src/shared/utils/common.ts` [MODIFY]

Add to `LOGGER_MODULE`:

```typescript
    // In-App User Feedback
    FEEDBACK_SERVICE = 'FeedbackService',
    FEEDBACK_CONTROLLER = 'FeedbackController',
```

Ensure `escapeHtml` is exported cleanly from `Backend/src/shared/utils/common.ts` (re-exported via `@utils`) so both `observability` and `feedback` share one helper cleanly without duplicating escaping logic:

```typescript
export const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};
```

---

### 4.2 Feedback Module (`Backend/src/modules/feedback/`)

#### 1. `Backend/src/modules/feedback/types/feedback.types.ts` & `index.ts` [NEW]

```typescript
import { CreateEntityInput, FeedbackAttributes } from "@mailsense/types";

export type FeedbackInput = CreateEntityInput<FeedbackAttributes>;
```

```typescript
// Backend/src/modules/feedback/types/index.ts
export * from "./feedback.types.js";
```

#### 2. `Backend/src/modules/feedback/database/feedback.model.ts` [NEW]

```typescript
import {
  FEEDBACK_CATEGORY,
  FEEDBACK_STATUS,
  FeedbackAttributes,
  FeedbackDiagnostics,
} from "@mailsense/types";
import { Document, model, Schema } from "mongoose";

export type FeedbackDocument = Document & FeedbackAttributes;

const FeedbackDiagnosticsSchema = new Schema<FeedbackDiagnostics>(
  {
    pageUrl: { type: String, required: true },
    appVersion: { type: String, required: true },
    userAgent: { type: String, required: false },
    traceId: { type: String, required: false },
  },
  { _id: false },
);

const FeedbackSchema = new Schema<FeedbackDocument>(
  {
    userId: { type: String, ref: "User", required: true, index: true },
    userEmail: { type: String, required: true },
    category: {
      type: String,
      enum: Object.values(FEEDBACK_CATEGORY),
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    diagnostics: { type: FeedbackDiagnosticsSchema, required: false },
    status: {
      type: String,
      enum: Object.values(FEEDBACK_STATUS),
      default: FEEDBACK_STATUS.NEW,
      index: true,
    },
    emailDispatched: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

export const Feedback = model<FeedbackDocument>("Feedback", FeedbackSchema);
```

#### 3. `Backend/src/modules/feedback/database/feedback.repository.ts` & `index.ts` [NEW]

Strictly **zero `try/catch`** blocks:

```typescript
import { FeedbackInput } from "../types/index.js";
import { Feedback, FeedbackDocument } from "./feedback.model.js";

export class FeedbackRepository {
  public static async createFeedback(
    data: FeedbackInput,
  ): Promise<FeedbackDocument> {
    return Feedback.create(data);
  }

  public static async markEmailDispatched(
    feedbackId: string,
  ): Promise<FeedbackDocument | null> {
    return Feedback.findByIdAndUpdate(
      feedbackId,
      { $set: { emailDispatched: true } },
      { new: true },
    );
  }

  public static async getFeedbackByUserId(
    userId: string,
  ): Promise<FeedbackDocument[]> {
    return Feedback.find({ userId }).sort({ createdAt: -1 });
  }
}
```

```typescript
// Backend/src/modules/feedback/database/index.ts
export * from "./feedback.model.js";
export * from "./feedback.repository.js";
```

#### 4. `Backend/src/modules/feedback/constants/feedback.constants.ts` & `index.ts` [NEW]

```typescript
import { escapeHtml } from "@utils";
import { FeedbackDocument } from "../database/index.js";

export const FEEDBACK_EMAIL_TEXT = (doc: FeedbackDocument): string => {
  return [
    `MailSense User Feedback [${doc.category}]`,
    `From: ${doc.userEmail} (User ID: ${doc.userId})`,
    `Title: ${doc.title}`,
    doc.diagnostics?.traceId ? `Trace ID: ${doc.diagnostics.traceId}` : "",
    doc.diagnostics?.pageUrl
      ? `Page URL: ${doc.diagnostics.pageUrl} (v${doc.diagnostics.appVersion})`
      : "",
    "",
    doc.description,
  ]
    .filter(Boolean)
    .join("\n");
};

export const FEEDBACK_EMAIL_HTML = (doc: FeedbackDocument): string => {
  const safeCategory = escapeHtml(doc.category);
  const safeEmail = escapeHtml(doc.userEmail);
  const safeTitle = escapeHtml(doc.title);
  const safeDesc = escapeHtml(doc.description).replace(/\n/g, "<br />");
  const safeTrace = doc.diagnostics?.traceId
    ? escapeHtml(doc.diagnostics.traceId)
    : "N/A";
  const safeUrl = doc.diagnostics?.pageUrl
    ? escapeHtml(doc.diagnostics.pageUrl)
    : "N/A";

  return `
        <div style="font-family: sans-serif; line-height: 1.5; color: #111827;">
            <h2>New MailSense Feedback [${safeCategory}]</h2>
            <p><strong>From:</strong> ${safeEmail}</p>
            <p><strong>Title:</strong> ${safeTitle}</p>
            <p><strong>Page:</strong> ${safeUrl} &bull; <strong>Trace ID:</strong> <code>${safeTrace}</code></p>
            <hr />
            <p>${safeDesc}</p>
        </div>
    `;
};
```

```typescript
// Backend/src/modules/feedback/constants/index.ts
export * from "./feedback.constants.js";
```

#### 5. `Backend/src/modules/feedback/services/feedback.service.ts` & `index.ts` [NEW]

```typescript
import { ALERTING_CONFIG } from "@config";
import { LOGGER_MODULE } from "@constants";
import { MailerFactory } from "@integrations/mailer/mailer.factory.js";
import {
  CreateFeedbackPayload,
  CreateFeedbackResponse,
  FEEDBACK_STATUS,
} from "@mailsense/types";
import { createLogger } from "@observability";
import {
  FEEDBACK_EMAIL_HTML,
  FEEDBACK_EMAIL_TEXT,
} from "../constants/feedback.constants.js";
import { FeedbackDocument } from "../database/feedback.model.js";
import { FeedbackRepository } from "../database/feedback.repository.js";
import { FeedbackInput } from "../types/feedback.types.js";

const logger = createLogger(LOGGER_MODULE.FEEDBACK_SERVICE);

export class FeedbackService {
  public async submitFeedback(
    userId: string,
    fallbackEmail: string,
    payload: CreateFeedbackPayload,
  ): Promise<CreateFeedbackResponse> {
    try {
      const reporterEmail =
        payload.contactEmail?.trim() ||
        fallbackEmail ||
        "anonymous@mailsense.app";

      const data = this.createFeedbackBody(userId, reporterEmail, payload);
      const saved = await FeedbackRepository.createFeedback(data);

      await this.dispatchSupportEmailSafely(saved);

      return {
        status: true,
        message: "Thank you! Your feedback has been submitted successfully.",
        feedbackId: String(saved._id),
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      logger.error(
        `Failed to submit feedback in FeedbackService: ${errorMessage}`,
        { userId, error: err },
      );
      throw err;
    }
  }

  private createFeedbackBody(
    userId: string,
    userEmail: string,
    payload: CreateFeedbackPayload,
  ): FeedbackInput {
    return {
      userId,
      userEmail,
      category: payload.category,
      title: payload.title.trim(),
      description: payload.description.trim(),
      diagnostics: payload.diagnostics,
      status: FEEDBACK_STATUS.NEW,
      emailDispatched: false,
    };
  }

  private async dispatchSupportEmailSafely(
    doc: FeedbackDocument,
  ): Promise<void> {
    const supportEmail =
      ALERTING_CONFIG.supportEmail || ALERTING_CONFIG.adminAlertEmail;
    if (!supportEmail) {
      return;
    }

    try {
      const mailer = MailerFactory.getMailer();
      const sent = await mailer.sendEmail({
        to: supportEmail,
        subject: `[MailSense Feedback] [${doc.category}] ${doc.title}`,
        text: FEEDBACK_EMAIL_TEXT(doc),
        html: FEEDBACK_EMAIL_HTML(doc),
        replyTo: doc.userEmail,
      });

      if (sent) {
        await FeedbackRepository.markEmailDispatched(String(doc._id));
      }
    } catch (emailError) {
      const msg =
        emailError instanceof Error ? emailError.message : String(emailError);
      logger.warn(`Feedback persisted, but email dispatch failed: ${msg}`, {
        feedbackId: String(doc._id),
      });
    }
  }
}
```

```typescript
// Backend/src/modules/feedback/services/index.ts
export * from "./feedback.service.js";
```

#### 6. `Backend/src/modules/feedback/schemas/`, `controllers/`, `routes/`, and `index.ts` [NEW]

```typescript
// Backend/src/modules/feedback/schemas/feedback.schema.ts
import { FEEDBACK_CATEGORY } from "@mailsense/types";
import { z } from "zod";

export const createFeedbackSchema = z.object({
  category: z.enum(FEEDBACK_CATEGORY),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(150),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000),
  contactEmail: z.string().trim().email().optional(),
  diagnostics: z
    .object({
      pageUrl: z.string().trim().max(500),
      appVersion: z.string().trim().max(32),
      userAgent: z.string().max(500).optional(),
      traceId: z.string().max(128).optional(),
    })
    .optional(),
});
```

```typescript
// Backend/src/modules/feedback/controllers/feedback.controller.ts
import { UnauthorizedError } from "@errors";
import { CreateFeedbackPayload } from "@mailsense/types";
import { NextFunction, Request, Response } from "express";
import { FeedbackService } from "../services/index.js";

export class FeedbackController {
  constructor(
    private readonly feedbackService: FeedbackService = new FeedbackService(),
  ) {}

  public submitFeedback = async (
    req: Request<object, object, CreateFeedbackPayload>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new UnauthorizedError(
          "Authentication required to submit feedback",
        );
      }
      const userEmail = req.user?.email ?? "";
      const response = await this.feedbackService.submitFeedback(
        userId,
        userEmail,
        req.body,
      );
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };
}
```

```typescript
// Backend/src/modules/feedback/controllers/index.ts
import { FeedbackController } from "./feedback.controller.js";

export const feedbackController = new FeedbackController();
```

```typescript
// Backend/src/modules/feedback/routes/feedback.routes.ts
import { authMiddleware, validate } from "@middlewares";
import { feedbackRateLimiter } from "@security";
import { handleRequest } from "@utils";
import { Router } from "express";
import { feedbackController } from "../controllers/index.js";
import { createFeedbackSchema } from "../schemas/index.js";

const router = Router();

router.use(authMiddleware);

router.post(
  "/",
  feedbackRateLimiter,
  validate({ body: createFeedbackSchema }),
  handleRequest(feedbackController.submitFeedback),
);

export default router;
```

Mount inside `Backend/src/routes.ts`:

```typescript
import feedbackRoutes from "@modules/feedback/routes/index.js";

router.use("/feedback", feedbackRoutes);
```

---

### 4.3 Unit Tests (`Backend/src/modules/feedback/__tests__/feedback.service.test.ts`) [NEW]

Verify `FeedbackService.submitFeedback` persists report documents in MongoDB, triggers support notification email via `MailerFactory`, marks `emailDispatched: true`, and still succeeds cleanly if mail delivery rejects.

---

## 5. Main Section 2: Frontend Layer Implementation

### 5.1 Config, Types & Google Analytics 4 (`Frontend/src/shared/analytics/`)

#### 1. `Frontend/src/config/config.ts` [MODIFY]

```typescript
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@mailsense.app";
export const GITHUB_REPO_URL =
  process.env.NEXT_PUBLIC_GITHUB_REPO_URL ||
  "https://github.com/vishaljagamani/mailsense";
```

#### 2. `Frontend/src/shared/types/analytics.types.ts` [NEW] & `Frontend/src/shared/types/index.ts` [MODIFY]

Zero `any`, zero `unknown`, zero inline object types:

```typescript
export type GaEventName =
  | "login_initiated"
  | "account_connected"
  | "ai_feature_used"
  | "feedback_submitted"
  | "client_error_captured";

export interface GaEventParams {
  category?: string;
  provider?: string;
  feature?: string;
  method?: string;
  page_path?: string;
}

export interface GtagFunction {
  (command: "config", targetId: string, config?: GaEventParams): void;
  (command: "event", eventName: GaEventName, params?: GaEventParams): void;
}

declare global {
  interface Window {
    gtag?: GtagFunction;
  }
}
```

Re-export from `Frontend/src/shared/types/index.ts`.

#### 3. `Frontend/src/shared/analytics/ga.utils.ts`, `GoogleAnalytics.tsx`, `index.ts` [NEW]

```typescript
// Frontend/src/shared/analytics/ga.utils.ts
import { GA_MEASUREMENT_ID } from "@config/config";
import { GaEventName, GaEventParams } from "@shared/types";

export const trackGaEvent = (
  eventName: GaEventName,
  params?: GaEventParams,
): void => {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined" || !window.gtag) {
    return;
  }
  window.gtag("event", eventName, params);
};

export const trackGaPageView = (pagePath: string): void => {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined" || !window.gtag) {
    return;
  }
  window.gtag("config", GA_MEASUREMENT_ID, { page_path: pagePath });
};
```

```tsx
// Frontend/src/shared/analytics/GoogleAnalytics.tsx
"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import React, { useEffect, useRef } from "react";

import { GA_MEASUREMENT_ID } from "@config/config";
import { trackGaPageView } from "./ga.utils";

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

const GoogleAnalytics: React.FC = () => {
  const pathname = usePathname();
  const hasMountedRef = useRef<boolean>(false);
  const isValidGaId = GA_ID_PATTERN.test(GA_MEASUREMENT_ID);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (isValidGaId && pathname) {
      trackGaPageView(pathname);
    }
  }, [isValidGaId, pathname]);

  if (!isValidGaId) {
    return null;
  }

  const serializedMeasurementId = JSON.stringify(GA_MEASUREMENT_ID);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', ${serializedMeasurementId}, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
                `}
      </Script>
    </>
  );
};

export default GoogleAnalytics;
```

```typescript
// Frontend/src/shared/analytics/index.ts
export * from "./ga.utils";
export { default as GoogleAnalytics } from "./GoogleAnalytics";
```

Mount `<GoogleAnalytics />` cleanly inside `Frontend/src/app/layout.tsx` `<body ...>`!

---

### 5.2 Feedback Zustand Store, API Client & React Query Hook

#### 1. `Frontend/src/shared/types/store.types.ts` & `Frontend/src/shared/store/feedback.store.ts` [MODIFY / NEW]

Add `FeedbackModalPrefill` and `FeedbackModalStore` to `store.types.ts`:

```typescript
import { FEEDBACK_CATEGORY } from "@mailsense/types";

export interface FeedbackModalPrefill {
  category?: FEEDBACK_CATEGORY;
  title?: string;
  traceId?: string;
}

export interface FeedbackModalStore {
  isOpen: boolean;
  prefill: FeedbackModalPrefill | null;
  openFeedbackModal: (prefill?: FeedbackModalPrefill) => void;
  closeFeedbackModal: () => void;
}
```

Implement `Frontend/src/shared/store/feedback.store.ts` and export it in `Frontend/src/shared/store/index.ts`:

```typescript
import { FeedbackModalPrefill, FeedbackModalStore } from "@shared/types";
import { create } from "zustand";

export const useFeedbackStore = create<FeedbackModalStore>((set) => ({
  isOpen: false,
  prefill: null,
  openFeedbackModal: (prefill?: FeedbackModalPrefill) =>
    set({ isOpen: true, prefill: prefill ?? null }),
  closeFeedbackModal: () => set({ isOpen: false, prefill: null }),
}));
```

#### 2. `Frontend/src/shared/api/endpoints.ts` & `Frontend/src/features/feedback/` [MODIFY / NEW]

Add `FEEDBACK_API_ENDPOINTS`:

```typescript
export const FEEDBACK_API_ENDPOINTS = {
  SUBMIT: "/feedback",
} as const;
```

Implement API wrapper, React Query hook, and feature types under `Frontend/src/features/feedback/`:

```typescript
// Frontend/src/features/feedback/types/feedback.types.ts
import { FEEDBACK_CATEGORY } from "@mailsense/types";

export interface FeedbackCategoryOption {
  value: FEEDBACK_CATEGORY;
  label: string;
}
```

```typescript
// Frontend/src/features/feedback/api/feedback.api.ts
import {
  CreateFeedbackPayload,
  CreateFeedbackResponse,
} from "@mailsense/types";
import { axiosClient, FEEDBACK_API_ENDPOINTS } from "@shared/api";

export const submitFeedbackRequest = async (
  payload: CreateFeedbackPayload,
): Promise<CreateFeedbackResponse> => {
  const response = await axiosClient.post<CreateFeedbackResponse>(
    FEEDBACK_API_ENDPOINTS.SUBMIT,
    payload,
  );
  return response.data;
};
```

```typescript
// Frontend/src/features/feedback/api/feedback.mutations.ts
import {
  CreateFeedbackPayload,
  CreateFeedbackResponse,
} from "@mailsense/types";
import { trackGaEvent } from "@shared/analytics";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { submitFeedbackRequest } from "./feedback.api";

export const useSubmitFeedbackMutation = () => {
  return useMutation<CreateFeedbackResponse, Error, CreateFeedbackPayload>({
    mutationFn: (payload) => submitFeedbackRequest(payload),
    onSuccess: (response, variables) => {
      toast.success(response.message || "Feedback submitted successfully");
      trackGaEvent("feedback_submitted", { category: variables.category });
    },
    onError: (error: Error) => {
      toast.error(
        error.message ||
          "Unable to submit feedback right now. Please try email or GitHub Issues.",
      );
    },
  });
};
```

---

### 5.3 FeedbackModal Component & Global Entry Points

#### 1. `Frontend/src/features/feedback/components/FeedbackModal.tsx` & `FeedbackForm.tsx` [NEW]

Implemented as cleanly separated components (<150 lines each, zero `try/catch`, zero inline object types) reading `isOpen`, `prefill`, `closeFeedbackModal` from `useFeedbackStore`, constants from `feedback.constants.ts`, validation from `validateFeedbackForm` (`feedback.utils.ts`), and dedicated types from `feedback.types.ts`:

- Category selector (`BUG_REPORT`, `FEATURE_REQUEST`, `GENERAL_FEEDBACK`, `OTHER`)
- Title (`Input`) + Details (`textarea`) + Optional Contact Email (`Input`, prefilled from `useAuthStore`)
- Auto-detected diagnostics strip when `prefill?.traceId` is present (`pageUrl`, `APP_VERSION`, `userAgent`, `traceId`)
- Direct `mailto:${SUPPORT_EMAIL}` and `${GITHUB_REPO_URL}/issues/new` fallback links
- Mounted `<FeedbackModal />` inside `Frontend/src/shared/providers/index.tsx` and exported via `Frontend/src/features/feedback/index.ts`.

#### 2. Wire Entry Triggers & Safe GA4 Funnel Events [MODIFY]

- `Frontend/src/shared/components/sidebar/nav-user.tsx`: added `"Feedback & Support"` (`openFeedbackModal()`) and `"About & Privacy"` (`router.push(ROUTES.SETTINGS_ABOUT)`) items in the user dropdown menu.
- `Frontend/src/shared/components/ErrorFallback.tsx`: added `"Report Issue"` button calling `openFeedbackModal({ category: FEEDBACK_CATEGORY.BUG_REPORT, traceId })`.
- `Frontend/src/features/settings/components/about/AboutFooter.tsx`: added `"Send Feedback / Report Bug"` button calling `openFeedbackModal()`.
- `Frontend/src/features/auth/components/LoginCard.tsx`: fires `trackGaEvent('login_initiated', { method: 'auth0' })` cleanly on Login button click.
- `Frontend/src/features/accounts/hooks/useConnectAccount.ts`: fires `trackGaEvent('account_connected', { provider })` cleanly when initiating OAuth connection.
- `Frontend/src/features/emails/api/ai.queries.ts`: fires `trackGaEvent('ai_feature_used', { feature: 'summary' | 'replies' })` cleanly inside `queryFn` once resolved.
- `Frontend/src/shared/components/ErrorBoundary.tsx`: fires `trackGaEvent('client_error_captured', { page_path: pageUrl })` cleanly inside `dispatchClientErrorReport`.

---

## 6. Low-Level Design & Sequence Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Trigger as NavUser / AboutFooter / ErrorFallback
    participant Store as useFeedbackStore
    participant Modal as FeedbackModal
    participant API as POST /api/feedback
    participant Service as FeedbackService
    participant Repo as FeedbackRepository (Zero try/catch)
    participant Mailer as MailerFactory

    Trigger->>Store: openFeedbackModal({ category, traceId })
    Store-->>Modal: Render Dialog with prefill diagnostics
    User->>Modal: Submit category, title, description
    Modal->>API: POST /api/feedback (with Zod validation & rate limit)
    API->>Service: submitFeedback(userId, email, payload)
    Service->>Repo: createFeedback(...)
    Repo-->>Service: Saved FeedbackDocument
    Service->>Mailer: sendEmail(SUPPORT_EMAIL, html) (best-effort)
    API-->>Modal: 201 Created ({ feedbackId })
    Modal->>Modal: Show toast, trackGaEvent('feedback_submitted'), close modal
```

---

## 7. Step-by-Step Task Checklist

- [x] **Task 0 (About Modularization & Shared Empty States):** Decompose `AboutSettings` (`AboutHeader.tsx`, `AboutBody.tsx`, `AboutFooter.tsx`), centralize `SETTINGS_ABOUT_LABELS`, and deploy `shared/components/EmptyState.tsx` across Analytics, Drafts, Folders, and Inbox.
- [x] **Task 1 (Helmet CSP, Rate Limit & Constants):** Allow GA4 & Sentry domains in `helmet.config.ts`, add `feedbackRateLimiter` (`5/15m`) in `rate-limit.config.ts`, add `FEEDBACK_*` entries in `observability.constants.ts`, and share `escapeHtml` in `common.ts`.
- [x] **Task 2 (Feedback Backend Module):** Implement `Backend/src/modules/feedback/` (`types/`, `database/`, `constants/`, `services/`, `schemas/`, `controllers/`, `routes/`, `index.ts`), mount in `routes.ts`, and verify unit tests in `feedback.service.test.ts`.
- [x] **Task 3 (Google Analytics 4 & Funnel Tracking):** Add `GA_MEASUREMENT_ID`, `analytics.types.ts` (including `Window.gtag`), `ga.utils.ts`, `<GoogleAnalytics />` in `app/layout.tsx`, and wire non-PII `trackGaEvent` calls in `LoginCard.tsx`, `useConnectAccount.ts`, `ai.queries.ts`, `feedback.mutations.ts`, and `ErrorBoundary.tsx`.
- [x] **Task 4 (Feedback Store, API & Modal):** Create `feedback.store.ts`, `feedback.api.ts`, `feedback.mutations.ts`, `feedback.constants.ts`, `feedback.utils.ts`, `FeedbackForm.tsx`, `FeedbackModal.tsx`, and mount globally in `providers/index.tsx`.
- [x] **Task 5 (Entry Point Triggers & Verification):** Wire Feedback buttons into `NavUser`, `ErrorFallback`, and `AboutFooter`; verified Backend (`29/29` Jest suites, `104` tests, `pnpm lint --max-warnings 0`, `pnpm build`) and Frontend (`pnpm lint`, `tsc --noEmit`, `pnpm build` 15/15 static routes) pass cleanly.

---

## 8. Verification & Build Commands

```bash
# Backend Tests, Lint & Build
cd /Users/vishaljagamani/Projects/Projects/mailsense/Backend
npx jest
pnpm lint
pnpm build

# Frontend Lint, Type-check & Production Build
cd /Users/vishaljagamani/Projects/Projects/mailsense/Frontend
pnpm lint
npx tsc --noEmit
pnpm build
```
